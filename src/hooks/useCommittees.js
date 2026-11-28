import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';

const LOCAL_STORAGE_KEY = 'arogya_committees_data';

export const COMMITTEE_LEVELS = [
  { value: 'national', label: 'National Committee' },
  { value: 'state', label: 'State Committee' },
  { value: 'district', label: 'District Committee' },
];

export const COMMON_DESIGNATIONS = [
  'President',
  'Vice President',
  'General Secretary',
  'Secretary',
  'Joint Secretary',
  'Treasurer',
  'Organising Secretary',
  'Coordinator',
  'Executive Member',
  'Advisor',
];

function normalizeMembers(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((m, idx) => ({
      id: m?.id || `cm-${idx}-${Date.now()}`,
      name: String(m?.name || '').trim(),
      designation: String(m?.designation || '').trim(),
      level: ['national', 'state', 'district'].includes(m?.level) ? m.level : 'national',
      state: String(m?.state || '').trim(),
      district: String(m?.district || '').trim(),
      photo: String(m?.photo || '').trim(),
      phone: String(m?.phone || '').trim(),
      email: String(m?.email || '').trim(),
      address: String(m?.address || '').trim(),
      doctorId: String(m?.doctorId || '').trim(),
      membershipId: String(m?.membershipId || '').trim(),
      createdAt: m?.createdAt || '',
    }))
    .filter((m) => Boolean(m.name && m.designation));
}

/**
 * Fetches and manages 3-level (National, State, District) committee members
 * stored in Firestore `settings/committees` with localStorage cache fallback.
 */
export function useCommittees() {
  const [committeeMembers, setCommitteeMembers] = useState(() => {
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        return normalizeMembers(JSON.parse(cached));
      }
    } catch {
      // ignore parse error
    }
    return [];
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchCommittees = useCallback(async () => {
    setLoading(true);
    try {
      const docRef = doc(db, 'settings', 'committees');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const members = normalizeMembers(snap.data()?.members);
        setCommitteeMembers(members);
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(members));
        } catch {
          // ignore storage error
        }
      }
    } catch (err) {
      console.warn('Could not fetch committees from Firestore:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCommittees();
  }, [fetchCommittees]);

  const persistMembers = async (nextMembers) => {
    setSaving(true);
    try {
      const cleaned = normalizeMembers(nextMembers);
      setCommitteeMembers(cleaned);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cleaned));
      } catch {
        // ignore storage error
      }
      await setDoc(
        doc(db, 'settings', 'committees'),
        {
          members: cleaned,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      return { success: true };
    } catch (err) {
      console.error('Failed to save committee members:', err);
      return { success: false, error: err };
    } finally {
      setSaving(false);
    }
  };

  const addCommitteeMember = async (memberData) => {
    const newEntry = {
      ...memberData,
      id: `cm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    return persistMembers([...committeeMembers, newEntry]);
  };

  const updateCommitteeMember = async (id, updates) => {
    const next = committeeMembers.map((m) => (m.id === id ? { ...m, ...updates } : m));
    return persistMembers(next);
  };

  const removeCommitteeMember = async (id) => {
    const next = committeeMembers.filter((m) => m.id !== id);
    return persistMembers(next);
  };

  return {
    committeeMembers,
    loading,
    saving,
    addCommitteeMember,
    updateCommitteeMember,
    removeCommitteeMember,
    refreshCommittees: fetchCommittees,
  };
}
