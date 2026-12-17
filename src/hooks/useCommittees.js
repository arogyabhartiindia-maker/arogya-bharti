import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { DoctorModel } from '../models/DoctorModel';
import { normalizeStateName, formatStateLabel, replaceStateAliasesInText } from '../data/geoData';

export const COMMITTEE_LEVELS = [
  { value: 'national', label: 'National Committee' },
  { value: 'state', label: 'State Committee' },
  { value: 'district', label: 'District Committee' },
  { value: 'block', label: 'Block Committee' },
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

const DESIGNATION_MATCH_ORDER = [
  { rank: 1, patterns: ['vice president', 'vice-president'] },
  { rank: 0, patterns: ['president'] },
  { rank: 2, patterns: ['general secretary'] },
  { rank: 4, patterns: ['joint secretary', 'joint-secretary'] },
  { rank: 6, patterns: ['organising secretary', 'organizing secretary'] },
  { rank: 3, patterns: ['secretary'] },
  { rank: 5, patterns: ['treasurer'] },
  { rank: 7, patterns: ['coordinator', 'co-ordinator'] },
  { rank: 8, patterns: ['executive member'] },
  { rank: 9, patterns: ['advisor', 'adviser'] },
];

/**
 * Returns a numeric hierarchy rank based on `COMMON_DESIGNATIONS` so committee
 * members display from President down to Advisor and custom designations.
 */
export function getDesignationRank(designation) {
  const normalized = String(designation || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  if (!normalized) return COMMON_DESIGNATIONS.length * 2 + 1;

  const exactIdx = COMMON_DESIGNATIONS.findIndex((d) => d.toLowerCase() === normalized);
  if (exactIdx !== -1) return exactIdx * 2;

  for (const entry of DESIGNATION_MATCH_ORDER) {
    if (entry.patterns.some((p) => normalized.includes(p))) {
      return entry.rank * 2 + 1;
    }
  }

  return COMMON_DESIGNATIONS.length * 2;
}

/**
 * Sorts committee members by designation hierarchy, then designation text, then name.
 */
export function sortCommitteeMembers(members) {
  if (!Array.isArray(members)) return [];
  return [...members].sort((a, b) => {
    const rankDiff = getDesignationRank(a?.designation) - getDesignationRank(b?.designation);
    if (rankDiff !== 0) return rankDiff;
    const desDiff = String(a?.designation || '').localeCompare(String(b?.designation || ''));
    if (desDiff !== 0) return desDiff;
    return String(a?.name || '').localeCompare(String(b?.name || ''));
  });
}

function extractLocationFromFormattedAddress(addressText) {
  const raw = String(addressText || '').trim();
  if (!raw) return { block: '', district: '', state: '', hasDetailedParts: false };

  const hasDetailedParts = /(?:^|,\s*)(?:At|P\.?O|P\.?S|PIN|গ্রাম\/রাস্তা|ডাকঘর|থানা|পিন|ग्राम\/मार्ग|डाकघर|थाना|पिन)\s*:/i.test(
    raw
  );

  const parts = raw.split(',').map((p) => p.trim()).filter(Boolean);
  let block = '';
  let district = '';
  let state = '';
  let distIdx = -1;

  parts.forEach((part, idx) => {
    const blockMatch = part.match(/^(?:Block|ব্লক|प्रखंड)\s*:\s*(.+)$/i);
    if (blockMatch && !block) {
      block = blockMatch[1].trim();
      return;
    }
    const distMatch = part.match(/^(?:Dist|জেলা|ज़िला)\s*:\s*(.+)$/i);
    if (distMatch && !district) {
      district = distMatch[1].trim();
      distIdx = idx;
    }
  });

  if (distIdx !== -1 && parts[distIdx + 1]) {
    const candidate = parts[distIdx + 1];
    if (!/^(?:PIN|পিন|पिन)\s*:/i.test(candidate)) {
      state = candidate;
    }
  }

  return { block, district, state, hasDetailedParts };
}

/**
 * Returns true when a committee member references a doctor record and is missing
 * any display fields (name, photo, contact phone, block, district, or state).
 */
export function needsCommitteeDoctorLookup(member) {
  if (!member?.doctorId) return false;
  return (
    !member.name ||
    !member.photo ||
    !member.phone ||
    !member.block ||
    !member.district ||
    !member.state
  );
}

/**
 * Resolves only the public display fields (name, photo, block/district/state address,
 * and contact phone) for a committee member across all committee levels.
 */
export function resolveCommitteeMemberDetails(member, linkedDoctor = null, lang = 'en') {
  const name = DoctorModel.stripDoctorPrefix(member?.name || linkedDoctor?.fullName || '');
  const photo =
    member?.photo ||
    linkedDoctor?.photo ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      name || 'Member'
    )}&background=159a87&color=ffffff&size=256`;
  const phone = String(member?.phone || linkedDoctor?.phone || '').trim();

  const parsed = extractLocationFromFormattedAddress(member?.address);
  const block = String(
    member?.block ||
      linkedDoctor?.block ||
      linkedDoctor?.permanentAddress?.block ||
      linkedDoctor?.chamberAddress?.block ||
      parsed.block ||
      ''
  ).trim();
  const district = String(
    member?.district ||
      linkedDoctor?.district ||
      linkedDoctor?.permanentAddress?.dist ||
      linkedDoctor?.chamberAddress?.dist ||
      parsed.district ||
      ''
  ).trim();
  const state = normalizeStateName(
    member?.state ||
      linkedDoctor?.state ||
      linkedDoctor?.permanentAddress?.state ||
      linkedDoctor?.chamberAddress?.state ||
      parsed.state ||
      ''
  );
  const displayState = formatStateLabel(state, lang);

  const locationParts = [block, district, displayState].filter(Boolean);
  const fallbackRawAddress = !parsed.hasDetailedParts
    ? replaceStateAliasesInText(String(member?.address || '').trim(), lang)
    : '';
  const address = locationParts.length > 0 ? locationParts.join(', ') : fallbackRawAddress;

  return {
    name,
    photo,
    phone,
    block,
    district,
    state,
    displayState,
    address,
  };
}

function normalizeMembers(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((m, idx) => ({
      id: m?.id || `cm-${idx}-${Date.now()}`,
      name: String(m?.name || '').trim(),
      designation: String(m?.designation || '').trim(),
      level: ['national', 'state', 'district', 'block'].includes(m?.level) ? m.level : 'national',
      state: normalizeStateName(m?.state || ''),
      district: String(m?.district || '').trim(),
      block: String(m?.block || '').trim(),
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
 * Fetches and manages 4-level (National, State, District, Block) committee members
 * stored in Firestore `settings/committees`.
 */
export function useCommittees() {
  const [committeeMembers, setCommitteeMembers] = useState([]);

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
