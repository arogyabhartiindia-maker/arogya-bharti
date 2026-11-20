import { createContext, useContext, useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { DoctorModel } from '../models/DoctorModel';

const AuthContext = createContext();

// Primary bootstrap superadmin emails
const SUPERADMIN_EMAILS = [
  'arogyabhartiindia@gmail.com',
  (import.meta.env.VITE_SUPERADMIN_EMAIL || '').toLowerCase().trim(),
].filter(Boolean);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem('arogya_auth_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [currentDoctor, setCurrentDoctor] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Helper to resolve user role across admins & doctors collections
  const resolveUserData = async (firebaseUser) => {
    let role = 'user';
    let adminData = null;
    let docModel = null;

    try {
      // 1. Check if user is in 'admins' collection
      const adminRef = doc(db, 'admins', firebaseUser.uid);
      const adminSnap = await getDoc(adminRef);

      if (adminSnap.exists()) {
        adminData = adminSnap.data();
        role = adminData.role || 'admin';
      } else if (firebaseUser.email && SUPERADMIN_EMAILS.includes(firebaseUser.email.toLowerCase().trim())) {
        role = 'superadmin';
        // Auto-seed root superadmin document so exists(/databases/.../admins/uid) is true in Firestore
        setDoc(
          adminRef,
          {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || 'Super Admin',
            role: 'superadmin',
            isSuperAdmin: true,
            assignedBy: 'System Bootstrap',
            createdAt: serverTimestamp(),
          },
          { merge: true }
        ).catch(() => {});
      }

      // 2. Check if user is in 'doctors' collection
      const docRef = doc(db, 'doctors', firebaseUser.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        docModel = DoctorModel.fromFirestore(docSnap);
        if (role === 'user') {
          role = docModel.isVerified ? 'verified_doctor' : 'doctor';
        }
      }
    } catch (err) {
      console.warn('Could not resolve user role from Firestore:', err);
      if (firebaseUser.email && SUPERADMIN_EMAILS.includes(firebaseUser.email.toLowerCase().trim())) {
        role = 'superadmin';
      }
    }

    const isSuperAdmin = role === 'superadmin';
    const isAdmin = isSuperAdmin || role === 'admin';

    const userObj = {
      uid: firebaseUser.uid,
      email: firebaseUser.email,
      displayName: docModel?.fullName || adminData?.name || firebaseUser.displayName || firebaseUser.email.split('@')[0],
      photoURL: docModel?.photo || firebaseUser.photoURL || '',
      role,
      isAdmin,
      isSuperAdmin,
      doctorId: docModel?.id || null,
      membershipId: docModel?.membershipId || null,
      verificationStatus: docModel?.verificationStatus || null,
    };

    return { userObj, docModel };
  };

  // Sync with Firebase Authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const { userObj, docModel } = await resolveUserData(firebaseUser);
          setCurrentUser(userObj);
          setCurrentDoctor(docModel);
          localStorage.setItem('arogya_auth_user', JSON.stringify(userObj));
        } catch (err) {
          console.warn('Could not load profile on auth change:', err);
        }
      } else {
        setCurrentUser(null);
        setCurrentDoctor(null);
        localStorage.removeItem('arogya_auth_user');
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email, password) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const { userObj, docModel } = await resolveUserData(cred.user);

      setCurrentUser(userObj);
      setCurrentDoctor(docModel);
      localStorage.setItem('arogya_auth_user', JSON.stringify(userObj));

      return { user: userObj, doctor: docModel };
    } catch (err) {
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        throw new Error('Invalid email or password. Please verify your credentials.');
      } else if (err.code === 'auth/wrong-password') {
        throw new Error('Incorrect password entered.');
      } else if (err.code === 'auth/invalid-email') {
        throw new Error('Please enter a valid email address.');
      } else if (err.code === 'auth/configuration-not-found') {
        throw new Error('Firebase Email/Password Authentication is not yet enabled in the Firebase Console.');
      } else if (err.code === 'auth/too-many-requests') {
        throw new Error('Access temporarily blocked due to multiple failed attempts. Please try again later.');
      }
      throw err;
    }
  };

  // Claim initial superadmin role (Bootstrap helper)
  const bootstrapSuperAdmin = async () => {
    if (!currentUser || !currentUser.uid) {
      throw new Error('You must be logged in to claim the Superadmin role.');
    }
    const adminRef = doc(db, 'admins', currentUser.uid);
    await setDoc(
      adminRef,
      {
        uid: currentUser.uid,
        email: currentUser.email,
        name: currentUser.displayName || 'Super Admin',
        role: 'superadmin',
        isSuperAdmin: true,
        assignedBy: 'System Bootstrap',
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );

    const updatedUser = {
      ...currentUser,
      role: 'superadmin',
      isAdmin: true,
      isSuperAdmin: true,
    };
    setCurrentUser(updatedUser);
    localStorage.setItem('arogya_auth_user', JSON.stringify(updatedUser));
    return updatedUser;
  };

  const loginAsDoctor = (doctor) => {
    const user = {
      uid: doctor.id,
      membershipId: doctor.membershipId,
      displayName: doctor.fullName || doctor.displayName,
      email: doctor.email || `${doctor.membershipId.toLowerCase()}@arogyabharti.in`,
      photoURL: doctor.photo,
      role: 'doctor',
      doctorId: doctor.id,
    };
    setCurrentUser(user);
    setCurrentDoctor(doctor);
    localStorage.setItem('arogya_auth_user', JSON.stringify(user));
  };

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (err) {
      console.warn('Firebase signout error:', err);
    } finally {
      setCurrentUser(null);
      setCurrentDoctor(null);
      localStorage.removeItem('arogya_auth_user');
    }
  };

  const resetPassword = async (email) => {
    return sendPasswordResetEmail(auth, email.trim());
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentDoctor,
        authLoading,
        isAdmin: Boolean(currentUser?.isAdmin),
        isSuperAdmin: Boolean(currentUser?.isSuperAdmin),
        loginWithEmail,
        loginAsDoctor,
        logout,
        resetPassword,
        bootstrapSuperAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
