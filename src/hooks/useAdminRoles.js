import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs, doc, setDoc, deleteDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './useAuth';

export function useAdminRoles() {
  const { currentUser, isSuperAdmin } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAdmins = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
    setError(null);
    try {
      const snap = await getDocs(collection(db, 'admins'));
      const list = [];
      snap.forEach((docSnap) => {
        list.push({
          id: docSnap.id,
          ...docSnap.data(),
        });
      });
      // Sort: superadmins first, then alphabetically by name/email
      list.sort((a, b) => {
        if (a.role === 'superadmin' && b.role !== 'superadmin') return -1;
        if (a.role !== 'superadmin' && b.role === 'superadmin') return 1;
        return (a.email || '').localeCompare(b.email || '');
      });
      setAdmins(list);
    } catch (err) {
      console.warn('Could not load admins from Firestore:', err);
      setError('Failed to load administrator records.');
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  /**
   * Assign or promote a user to Admin or SuperAdmin
   * Only accessible if isSuperAdmin is true.
   */
  const assignAdmin = async ({ uid, email, name, role = 'admin' }) => {
    if (!isSuperAdmin) {
      throw new Error('Permission Denied: Only a Superadmin can assign administrator roles.');
    }
    if (!email || !email.trim()) {
      throw new Error('A valid email address is required.');
    }

    const cleanEmail = email.trim().toLowerCase();
    const docId = uid || cleanEmail.replace(/[^a-zA-Z0-9_-]/g, '_');

    const adminPayload = {
      uid: uid || null,
      email: cleanEmail,
      name: (name || cleanEmail.split('@')[0]).trim(),
      role: role === 'superadmin' ? 'superadmin' : 'admin',
      assignedBy: currentUser.email || 'Superadmin',
      assignedAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'admins', docId), adminPayload, { merge: true });
    await fetchAdmins();
    return adminPayload;
  };

  /**
   * Revoke an admin's privileges
   * Cannot remove a superadmin unless you are a superadmin, and you cannot revoke yourself.
   */
  const revokeAdmin = async (adminId, adminData) => {
    if (!isSuperAdmin) {
      throw new Error('Permission Denied: Only a Superadmin can revoke admin privileges.');
    }
    if (adminId === currentUser.uid || adminData?.email === currentUser.email) {
      throw new Error('Action blocked: You cannot revoke your own administrator account.');
    }
    if (adminData?.role === 'superadmin') {
      const superadminCount = admins.filter((a) => a.role === 'superadmin').length;
      if (superadminCount <= 1) {
        throw new Error('Safety block: Cannot remove the only remaining Superadmin in the system.');
      }
    }

    await deleteDoc(doc(db, 'admins', adminId));
    setAdmins((prev) => prev.filter((a) => a.id !== adminId));
  };

  return {
    admins,
    loading,
    error,
    fetchAdmins,
    assignAdmin,
    revokeAdmin,
  };
}
