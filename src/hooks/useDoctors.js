import { useState, useEffect } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc, serverTimestamp, runTransaction } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { DoctorModel } from '../models/DoctorModel';
import { deleteFromImageKit } from '../services/imagekit';

export function useDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch real doctors directly from Firestore on mount
  useEffect(() => {
    let isMounted = true;

    async function loadFirestoreDoctors() {
      try {
        setLoading(true);
        const snapshot = await getDocs(collection(db, 'doctors'));
        const firestoreList = [];
        snapshot.forEach((docSnap) => {
          const docModel = DoctorModel.fromFirestore(docSnap);
          if (docModel) {
            firestoreList.push(docModel);
          }
        });

        if (isMounted) {
          setDoctors(firestoreList);
        }
      } catch (err) {
        console.warn('Could not fetch doctors from Firestore:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadFirestoreDoctors();

    return () => {
      isMounted = false;
    };
  }, []);

  const registerDoctor = async (rawForm) => {
    setLoading(true);
    try {
      const email = String(rawForm.email || '').trim();
      const password = String(rawForm.password || '');

      if (!email) {
        throw new Error('Email address is required for registration.');
      }
      if (!password || password.length < 6) {
        throw new Error('Password must be at least 6 characters long.');
      }

      // 2. Validate doctor profile before creating Auth account or incrementing ID counter
      const doctor = new DoctorModel({
        id: null,
        membershipId: '',
        fullName: rawForm.fullName,
        phone: rawForm.phone,
        email,
        gender: rawForm.gender || 'Male',
        dob: rawForm.dob || '',
        bloodGroup: rawForm.bloodGroup || '',
        lastQualification: rawForm.lastQualification || '',
        experienceYears: Number(rawForm.experienceYears) || 0,
        avatarUrl: rawForm.avatarUrl || '',
        permanentAddress: rawForm.permanentAddress || {},
        chamberAddress: rawForm.chamberAddress || {},
        paymentDetails: {
          utrNo: rawForm.paymentUtrNo || '',
          status: 'SUBMITTED',
          amount: 500,
          paidAt: new Date().toISOString(),
        },
        verificationStatus: 'PENDING',
        createdAtDate: new Date(),
      });

      const validationErrors = doctor.validate();
      if (validationErrors.length > 0) {
        throw new Error(validationErrors.join(', '));
      }

      // 3. Create Firebase Auth User Account
      let uid = null;
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        uid = userCredential.user.uid;
      } catch (authErr) {
        if (authErr.code === 'auth/email-already-in-use') {
          throw new Error('This email address is already registered. Please log in or use another email.');
        } else if (authErr.code === 'auth/weak-password') {
          throw new Error('Password is too weak. Please use at least 6 characters.');
        } else if (authErr.code === 'auth/invalid-email') {
          throw new Error('Invalid email format. Please enter a valid email address.');
        } else if (authErr.code === 'auth/configuration-not-found') {
          throw new Error(
            'Firebase Email/Password Authentication is not enabled yet in your Firebase console. Please visit the Firebase console, go to Authentication > Sign-in method, and enable Email/Password.'
          );
        }
        throw new Error(authErr.message || 'Authentication failed.');
      }

      doctor.id = uid;

      // 4. Atomically generate sequential Membership ID (AB - 0000001, ...) and save to 'doctors/{uid}'
      const counterRef = doc(db, 'counters', 'doctors');
      const doctorRef = doc(db, 'doctors', uid);
      const baseFirestoreData = doctor.toFirestore({ isNew: true });

      const assignedMembershipId = await runTransaction(db, async (transaction) => {
        const counterSnap = await transaction.get(counterRef);
        const currentNumber = counterSnap.exists() ? Number(counterSnap.data().lastNumber) || 0 : 0;
        const nextNumber = currentNumber + 1;
        const formattedId = `AB - ${String(nextNumber).padStart(7, '0')}`;

        transaction.set(
          counterRef,
          {
            lastNumber: nextNumber,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );

        transaction.set(doctorRef, {
          ...baseFirestoreData,
          membershipId: formattedId,
        });

        return formattedId;
      });

      doctor.membershipId = assignedMembershipId;

      // 5. Update local state
      setDoctors((prev) => [doctor, ...prev.filter((d) => d.id !== uid)]);

      return doctor;
    } finally {
      setLoading(false);
    }
  };

  const verifyDoctor = async (doctorId, adminEmail = 'arogyabhartiindia@gmail.com') => {
    try {
      const now = new Date().toISOString();
      const docRef = doc(db, 'doctors', doctorId);
      await updateDoc(docRef, {
        verificationStatus: 'VERIFIED',
        verifiedBy: adminEmail,
        verifiedAt: serverTimestamp(),
        'paymentDetails.status': 'VERIFIED',
        updatedAt: serverTimestamp(),
      });

      setDoctors((prev) =>
        prev.map((d) => {
          if (d.id === doctorId) {
            return new DoctorModel({
              ...d,
              verificationStatus: 'VERIFIED',
              verifiedBy: adminEmail,
              verifiedAt: now,
              paymentDetails: {
                ...d.paymentDetails,
                status: 'VERIFIED',
              },
            });
          }
          return d;
        })
      );
    } catch (err) {
      console.error('Error verifying doctor:', err);
      throw err;
    }
  };

  const rejectDoctor = async (doctorId, reason = '', adminEmail = 'arogyabhartiindia@gmail.com') => {
    try {
      const now = new Date().toISOString();
      const docRef = doc(db, 'doctors', doctorId);
      await updateDoc(docRef, {
        verificationStatus: 'REJECTED',
        rejectionReason: reason,
        verifiedBy: adminEmail,
        verifiedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setDoctors((prev) =>
        prev.map((d) => {
          if (d.id === doctorId) {
            return new DoctorModel({
              ...d,
              verificationStatus: 'REJECTED',
              rejectionReason: reason,
              verifiedBy: adminEmail,
              verifiedAt: now,
            });
          }
          return d;
        })
      );
    } catch (err) {
      console.error('Error rejecting doctor:', err);
      throw err;
    }
  };

  const deleteDoctor = async (doctorId) => {
    try {
      const docToDelete = doctors.find((d) => d.id === doctorId);
      if (docToDelete?.avatarUrl) {
        deleteFromImageKit(docToDelete.avatarUrl).catch(() => {});
      }
      await deleteDoc(doc(db, 'doctors', doctorId));
      setDoctors((prev) => prev.filter((d) => d.id !== doctorId));
    } catch (err) {
      console.error('Error deleting doctor:', err);
      throw err;
    }
  };

  const setBlockMemberStatus = async (
    doctorId,
    isMember,
    blockName = '',
    adminEmail = 'arogyabhartiindia@gmail.com'
  ) => {
    try {
      const now = new Date().toISOString();
      const targetDoc = doctors.find((d) => d.id === doctorId);
      if (isMember && targetDoc && !targetDoc.isVerified) {
        throw new Error('Only verified doctors can become block members.');
      }
      const resolvedBlock = isMember
        ? String(blockName || targetDoc?.memberBlock || targetDoc?.block || '').trim()
        : '';

      const docRef = doc(db, 'doctors', doctorId);
      await updateDoc(docRef, {
        isBlockMember: Boolean(isMember),
        memberBlock: resolvedBlock,
        memberAssignedBy: isMember ? adminEmail : '',
        memberAssignedAt: isMember ? serverTimestamp() : null,
        updatedAt: serverTimestamp(),
      });

      setDoctors((prev) =>
        prev.map((d) => {
          if (d.id === doctorId) {
            return new DoctorModel({
              ...d,
              isBlockMember: Boolean(isMember),
              memberBlock: resolvedBlock,
              memberAssignedBy: isMember ? adminEmail : '',
              memberAssignedAt: isMember ? now : null,
            });
          }
          return d;
        })
      );
    } catch (err) {
      console.error('Error updating block member status:', err);
      throw err;
    }
  };

  const getDoctorById = (id) => {
    if (!id) return null;
    return doctors.find((doc) => doc.id === id || doc.membershipId === id) || null;
  };

  const getCurrentDoctor = (optionalId) => {
    if (optionalId) return getDoctorById(optionalId);
    return null;
  };

  return {
    doctors,
    loading,
    registerDoctor,
    verifyDoctor,
    rejectDoctor,
    deleteDoctor,
    setBlockMemberStatus,
    getDoctorById,
    getCurrentDoctor,
  };
}
