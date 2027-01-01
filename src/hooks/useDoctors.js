import { useState, useEffect, useCallback, useRef } from 'react';
import {
  collection,
  getDocs,
  getDoc,
  getCountFromServer,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  runTransaction,
  query,
  where,
  orderBy,
  limit,
  startAfter,
} from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { DoctorModel } from '../models/DoctorModel';
import { deleteFromImageKit, uploadIfLocal } from '../services/imagekit';
import { sanitizeForFirestore } from '../utils/firestoreUtils';
import {
  PASCHIMBANGA_ALIASES,
  getEquivalentStateNames,
  isSameState,
  isPaschimbangaAlias,
  normalizeStateName,
} from '../data/geoData';

export const PRIMARY_STATES = [
  ...PASCHIMBANGA_ALIASES,
  'Uttar Pradesh',
  'Maharashtra',
  'Bihar',
  'Delhi',
  'Gujarat',
  'Rajasthan',
];

function toTitleCase(str) {
  return String(str || '')
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function buildFilterConstraints(filters = {}) {
  const constraints = [];

  if (filters.verificationStatus && filters.verificationStatus !== 'ALL') {
    constraints.push(where('verificationStatus', '==', filters.verificationStatus));
  }

  if (typeof filters.isBlockMember === 'boolean') {
    constraints.push(where('isBlockMember', '==', filters.isBlockMember));
  }

  if (filters.state && filters.state !== 'ALL') {
    if (filters.state === 'Others') {
      constraints.push(where('chamberAddress.state', 'not-in', PRIMARY_STATES));
    } else {
      const stateVariants = getEquivalentStateNames(filters.state);
      if (stateVariants.length > 1) {
        constraints.push(where('chamberAddress.state', 'in', stateVariants));
      } else {
        constraints.push(where('chamberAddress.state', '==', stateVariants[0] || filters.state));
      }
    }
  }

  if (filters.district && filters.district !== 'ALL') {
    constraints.push(where('chamberAddress.dist', '==', filters.district));
  }

  if (filters.block && filters.block !== 'ALL') {
    if (filters.isBlockMember === true) {
      constraints.push(where('memberBlock', '==', filters.block));
    } else {
      constraints.push(where('chamberAddress.block', '==', filters.block));
    }
  }

  return constraints;
}

function matchesClientFilters(doctor, filters = {}) {
  if (!doctor) return false;
  if (
    filters.verificationStatus &&
    filters.verificationStatus !== 'ALL' &&
    doctor.verificationStatus !== filters.verificationStatus
  ) {
    return false;
  }
  if (typeof filters.isBlockMember === 'boolean' && doctor.isBlockMember !== filters.isBlockMember) {
    return false;
  }
  if (filters.state && filters.state !== 'ALL') {
    if (filters.state === 'Others') {
      if (PRIMARY_STATES.some((s) => isSameState(s, doctor.state))) return false;
    } else if (!isSameState(doctor.state, filters.state)) {
      return false;
    }
  }
  if (filters.district && filters.district !== 'ALL' && doctor.district !== filters.district) {
    return false;
  }
  if (filters.block && filters.block !== 'ALL') {
    const docBlock = filters.isBlockMember === true ? doctor.assignedBlock : doctor.block;
    if (docBlock !== filters.block) return false;
  }
  return true;
}

/**
 * Fetch a single cursor-paginated slice of doctors from Firestore.
 * Falls back to an unordered bounded query if a composite index has not been built yet.
 */
export async function fetchDoctorsPage({
  filters = {},
  pageSize = 24,
  cursor = null,
  orderByField = 'createdAt',
  orderDirection = 'desc',
  useOrdered = true,
} = {}) {
  const doctorsRef = collection(db, 'doctors');
  const baseConstraints = buildFilterConstraints(filters);
  const fetchLimit = pageSize + 1;

  const executeQuery = async (withOrder) => {
    const parts = [...baseConstraints];
    if (withOrder && orderByField) {
      parts.push(orderBy(orderByField, orderDirection));
    }
    if (cursor) {
      parts.push(startAfter(cursor));
    }
    parts.push(limit(fetchLimit));
    return getDocs(query(doctorsRef, ...parts));
  };

  const isNotInStateQuery = filters.state === 'Others';
  let snapshot;
  let usedOrdered = Boolean(useOrdered && orderByField && !isNotInStateQuery);

  try {
    snapshot = await executeQuery(usedOrdered);
  } catch (err) {
    if (usedOrdered && (err?.code === 'failed-precondition' || err?.code === 'invalid-argument')) {
      console.warn(
        'Missing Firestore composite index for ordered doctor query; falling back to unordered bounded query:',
        err.message
      );
      usedOrdered = false;
      snapshot = await executeQuery(false);
    } else {
      throw err;
    }
  }

  const rawDocs = snapshot.docs;
  const hasMore = rawDocs.length > pageSize;
  const pageDocs = hasMore ? rawDocs.slice(0, pageSize) : rawDocs;
  const items = pageDocs.map((d) => DoctorModel.fromFirestore(d)).filter(Boolean);
  const nextCursor = hasMore ? pageDocs[pageDocs.length - 1] : null;

  return { items, nextCursor, hasMore, usedOrdered };
}

/**
 * Fetch the N most recently added doctors matching the given filters.
 */
export async function fetchLatestDoctors({
  verificationStatus = 'VERIFIED',
  isBlockMember = null,
  count = 6,
  orderByField = 'createdAt',
} = {}) {
  const filters = {};
  if (verificationStatus) filters.verificationStatus = verificationStatus;
  if (typeof isBlockMember === 'boolean') filters.isBlockMember = isBlockMember;

  const { items } = await fetchDoctorsPage({
    filters,
    pageSize: count,
    orderByField,
    orderDirection: 'desc',
  });
  return items;
}

/**
 * Fetch a single doctor by Firestore UID or Membership ID without scanning the collection.
 */
export async function fetchDoctorById(idOrMembershipId) {
  const key = String(idOrMembershipId || '').trim();
  if (!key) return null;

  const directSnap = await getDoc(doc(db, 'doctors', key));
  if (directSnap.exists()) {
    return DoctorModel.fromFirestore(directSnap);
  }

  const q = query(collection(db, 'doctors'), where('membershipId', '==', key), limit(1));
  const snap = await getDocs(q);
  if (!snap.empty) {
    return DoctorModel.fromFirestore(snap.docs[0]);
  }
  return null;
}

/**
 * Count matching doctors using Firestore aggregation (no document downloads).
 */
export async function countDoctors(filters = {}) {
  const baseConstraints = buildFilterConstraints(filters);
  const q = query(collection(db, 'doctors'), ...baseConstraints);
  const snap = await getCountFromServer(q);
  return snap.data().count;
}

function matchesSearchText(doctor, queryText, includeSensitiveSearch = false) {
  const q = String(queryText || '').toLowerCase().trim();
  if (!q) return true;

  const stateVariants = getEquivalentStateNames(doctor.state);
  const isPaschimbangaDoc = isPaschimbangaAlias(doctor.state);
  const publicFields = [
    doctor.fullName,
    doctor.displayName,
    doctor.membershipId,
    doctor.lastQualification,
    doctor.specialization,
    doctor.district,
    doctor.block,
    doctor.assignedBlock,
    ...stateVariants,
    isPaschimbangaDoc ? 'পশ্চিমবঙ্গ' : '',
    isPaschimbangaDoc ? 'पश्चिमबंग' : '',
    isPaschimbangaDoc ? 'पश्चिम बंगाल' : '',
  ];

  const sensitiveFields = includeSensitiveSearch
    ? [doctor.phone, doctor.email, doctor.aadharNumber, doctor.paymentDetails?.utrNo]
    : [];

  const haystack = [...publicFields, ...sensitiveFields]
    .filter(Boolean)
    .map((v) => String(v).toLowerCase());

  const words = q.split(/\s+/).filter(Boolean);
  return words.every((w) => haystack.some((field) => field.includes(w)));
}

/**
 * Server-side bounded search for 2 lakh+ scale.
 * Public callers pass includeSensitiveSearch=false so phone/UTR/unverified records are never queried.
 */
export async function searchDoctorsServer({
  queryText,
  filters = {},
  maxResults = 24,
  includeSensitiveSearch = false,
} = {}) {
  const raw = String(queryText || '').trim();
  if (!raw) return [];

  const doctorsRef = collection(db, 'doctors');
  const scopeConstraints = includeSensitiveSearch
    ? filters.verificationStatus && filters.verificationStatus !== 'ALL'
      ? [where('verificationStatus', '==', filters.verificationStatus)]
      : []
    : [where('verificationStatus', '==', 'VERIFIED')];

  const candidateQueries = [];
  const upper = raw.toUpperCase();
  const normalizedAb = upper.replace(/^AB\s*-\s*(\d+)$/, 'AB - $1');

  // 1. Keyword array-contains lookup (case-insensitive multi-word support on docs with searchKeywords)
  const searchTokens = raw
    .toLowerCase()
    .split(/[\s.,\-_/()]+/)
    .filter((t) => t.length >= 2);
  if (searchTokens.length > 0) {
    const primaryToken = [...searchTokens].sort((a, b) => b.length - a.length)[0].slice(0, 20);
    candidateQueries.push(
      getDocs(
        query(
          doctorsRef,
          ...scopeConstraints,
          where('searchKeywords', 'array-contains', primaryToken),
          limit(maxResults)
        )
      )
    );
  }

  // 1b. State-alias lookup when searching for Paschimbanga / West Bengal in any script
  if (
    isPaschimbangaAlias(raw) ||
    searchTokens.some((t) => ['paschimbanga', 'paschim', 'banga', 'west', 'bengal'].includes(t))
  ) {
    candidateQueries.push(
      getDocs(
        query(
          doctorsRef,
          ...scopeConstraints,
          where('chamberAddress.state', 'in', PASCHIMBANGA_ALIASES),
          limit(maxResults)
        )
      )
    );
  }

  // 2. Membership ID exact lookup (also supports typing digits like "1" or "0000001")
  const memCandidates = new Set([raw, upper, normalizedAb]);
  if (/^\d{1,7}$/.test(raw)) {
    memCandidates.add(`AB - ${raw.padStart(7, '0')}`);
  }
  memCandidates.forEach((mem) => {
    candidateQueries.push(
      getDocs(query(doctorsRef, ...scopeConstraints, where('membershipId', '==', mem), limit(maxResults)))
    );
  });

  // 3. Name, District & Block prefix search (raw + Title Case + common honorific prefixes)
  const titleRaw = toTitleCase(raw);
  const namePrefixes = Array.from(
    new Set([
      raw,
      titleRaw,
      `Mr. ${titleRaw}`,
      `Mrs. ${titleRaw}`,
      `Ms. ${titleRaw}`,
      `Dr. ${titleRaw}`,
    ])
  );
  namePrefixes.forEach((prefix) => {
    candidateQueries.push(
      getDocs(
        query(
          doctorsRef,
          ...scopeConstraints,
          where('fullName', '>=', prefix),
          where('fullName', '<=', `${prefix}\uf8ff`),
          limit(maxResults)
        )
      )
    );
  });

  const locVariants = Array.from(new Set([raw, titleRaw]));
  locVariants.forEach((prefix) => {
    candidateQueries.push(
      getDocs(
        query(
          doctorsRef,
          ...scopeConstraints,
          where('chamberAddress.dist', '>=', prefix),
          where('chamberAddress.dist', '<=', `${prefix}\uf8ff`),
          limit(maxResults)
        )
      ),
      getDocs(
        query(
          doctorsRef,
          ...scopeConstraints,
          where('chamberAddress.block', '>=', prefix),
          where('chamberAddress.block', '<=', `${prefix}\uf8ff`),
          limit(maxResults)
        )
      )
    );
  });

  // 4. Admin-only sensitive field lookups (Phone / Payment UTR)
  if (includeSensitiveSearch) {
    const digits = raw.replace(/\D/g, '');
    if (digits.length >= 6) {
      candidateQueries.push(
        getDocs(query(doctorsRef, ...scopeConstraints, where('phone', '==', digits), limit(maxResults)))
      );
    }
    if (raw.length >= 4) {
      candidateQueries.push(
        getDocs(
          query(doctorsRef, ...scopeConstraints, where('paymentDetails.utrNo', '==', raw), limit(maxResults))
        )
      );
    }
  }

  const settled = await Promise.allSettled(candidateQueries);
  const byId = new Map();

  settled.forEach((res) => {
    if (res.status === 'fulfilled') {
      res.value.forEach((docSnap) => {
        if (!byId.has(docSnap.id)) {
          const model = DoctorModel.fromFirestore(docSnap);
          if (
            model &&
            matchesClientFilters(model, filters) &&
            matchesSearchText(model, raw, includeSensitiveSearch)
          ) {
            byId.set(docSnap.id, model);
          }
        }
      });
    }
  });

  // 5. Bounded fallback for legacy documents without searchKeywords or while indexes are still building
  if (byId.size < maxResults) {
    try {
      const { items: recentBatch } = await fetchDoctorsPage({
        filters,
        pageSize: 200,
        orderByField: 'createdAt',
        orderDirection: 'desc',
      });
      recentBatch.forEach((model) => {
        if (!byId.has(model.id) && matchesSearchText(model, raw, includeSensitiveSearch)) {
          byId.set(model.id, model);
        }
      });
    } catch (err) {
      console.warn('Bounded fallback search failed:', err);
    }
  }

  return Array.from(byId.values())
    .sort((a, b) => (b.createdAtDate?.getTime?.() || 0) - (a.createdAtDate?.getTime?.() || 0))
    .slice(0, maxResults);
}

/**
 * Reusable cursor-paginated hook for directory and admin lists.
 */
export function usePaginatedDoctors({
  pageSize = 24,
  filters = {},
  searchText = '',
  orderByField = 'createdAt',
  orderDirection = 'desc',
  includeSensitiveSearch = false,
  enabled = true,
} = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [cursors, setCursors] = useState([null]); // cursor[i] is startAfter cursor for page i
  const [nextCursor, setNextCursor] = useState(null);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [useOrdered, setUseOrdered] = useState(true);

  const filterKey = JSON.stringify(filters);
  const trimmedSearch = String(searchText || '').trim();
  const [debouncedSearch, setDebouncedSearch] = useState(trimmedSearch);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmedSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [trimmedSearch]);

  const requestIdRef = useRef(0);

  const loadPage = useCallback(
    async ({ targetPageIndex = 0, cursorList = [null], ordered = true } = {}) => {
      if (!enabled) return;
      const reqId = ++requestIdRef.current;
      setLoading(true);
      setError(null);

      try {
        const parsedFilters = JSON.parse(filterKey);

        if (debouncedSearch) {
          const results = await searchDoctorsServer({
            queryText: debouncedSearch,
            filters: parsedFilters,
            maxResults: pageSize,
            includeSensitiveSearch,
          });
          if (reqId !== requestIdRef.current) return;
          setItems(results);
          setHasNextPage(false);
          setNextCursor(null);
          setPageIndex(0);
          setCursors([null]);
          return;
        }

        const startCursor = cursorList[targetPageIndex] || null;
        const result = await fetchDoctorsPage({
          filters: parsedFilters,
          pageSize,
          cursor: startCursor,
          orderByField,
          orderDirection,
          useOrdered: targetPageIndex === 0 ? true : ordered,
        });

        if (reqId !== requestIdRef.current) return;
        setItems(result.items);
        setHasNextPage(result.hasMore);
        setNextCursor(result.nextCursor);
        setUseOrdered(result.usedOrdered);
        setPageIndex(targetPageIndex);
        setCursors(cursorList);
      } catch (err) {
        if (reqId !== requestIdRef.current) return;
        console.warn('Could not load paginated doctors:', err);
        setError(err.message || 'Failed to load practitioners.');
        setItems([]);
        setHasNextPage(false);
      } finally {
        if (reqId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [enabled, filterKey, debouncedSearch, pageSize, orderByField, orderDirection, includeSensitiveSearch]
  );

  // Reset to page 0 whenever filters or search change
  useEffect(() => {
    if (!enabled) return;
    loadPage({ targetPageIndex: 0, cursorList: [null], ordered: true });
  }, [enabled, loadPage]);

  const goToNextPage = useCallback(() => {
    if (!hasNextPage || !nextCursor || loading) return;
    const nextIdx = pageIndex + 1;
    const nextCursors = cursors.slice(0, nextIdx);
    nextCursors[nextIdx] = nextCursor;
    loadPage({ targetPageIndex: nextIdx, cursorList: nextCursors, ordered: useOrdered });
  }, [hasNextPage, nextCursor, loading, pageIndex, cursors, loadPage, useOrdered]);

  const goToPrevPage = useCallback(() => {
    if (pageIndex <= 0 || loading) return;
    const prevIdx = pageIndex - 1;
    loadPage({ targetPageIndex: prevIdx, cursorList: cursors, ordered: useOrdered });
  }, [pageIndex, loading, loadPage, cursors, useOrdered]);

  const refresh = useCallback(() => {
    loadPage({ targetPageIndex: 0, cursorList: [null], ordered: true });
  }, [loadPage]);

  const updateItemLocally = useCallback((doctorId, updater) => {
    setItems((prev) =>
      prev.map((d) => (d.id === doctorId ? (typeof updater === 'function' ? updater(d) : updater) : d))
    );
  }, []);

  const removeItemLocally = useCallback((doctorId) => {
    setItems((prev) => prev.filter((d) => d.id !== doctorId));
  }, []);

  return {
    items,
    loading,
    error,
    page: pageIndex + 1,
    hasNextPage,
    hasPrevPage: pageIndex > 0,
    isSearchMode: Boolean(debouncedSearch),
    goToNextPage,
    goToPrevPage,
    refresh,
    updateItemLocally,
    removeItemLocally,
  };
}

/**
 * Doctor mutation actions (without eagerly loading the entire doctors collection).
 */
export function useDoctors() {
  const [loading, setLoading] = useState(false);

  const registerDoctor = async (rawForm) => {
    setLoading(true);
    try {
      if (auth.currentUser) {
        throw new Error('You are already signed in. Please sign out before registering a new account.');
      }

      const email = String(rawForm.email || '').trim();
      const password = String(rawForm.password || '');
      const fatherName = String(rawForm.fatherName || '').trim();

      if (!fatherName) {
        throw new Error("Father's Name is required.");
      }
      if (!email) {
        throw new Error('Email address is required for registration.');
      }
      if (!password || password.length < 6) {
        throw new Error('Password must be at least 6 characters long.');
      }

      // Resolve registration fee from database settings if not explicitly passed
      let paymentAmount =
        rawForm.paymentAmount !== undefined &&
        rawForm.paymentAmount !== null &&
        rawForm.paymentAmount !== '' &&
        !Number.isNaN(Number(rawForm.paymentAmount))
          ? Number(rawForm.paymentAmount)
          : null;

      if (paymentAmount === null) {
        try {
          const qrSnap = await getDoc(doc(db, 'settings', 'payment_qr'));
          if (qrSnap.exists() && qrSnap.data()?.amount !== undefined) {
            paymentAmount = Number(qrSnap.data().amount);
          }
        } catch (feeErr) {
          console.warn('Could not fetch registration fee from payment_qr settings:', feeErr);
        }
      }

      // 1. Validate doctor profile before creating Auth account or incrementing ID counter
      const doctor = new DoctorModel({
        id: null,
        membershipId: '',
        fullName: rawForm.fullName,
        fatherName,
        phone: rawForm.phone,
        email,
        gender: rawForm.gender || 'Male',
        dob: rawForm.dob || '',
        aadharNumber: rawForm.aadharNumber || '',
        bloodGroup: rawForm.bloodGroup || '',
        lastQualification: rawForm.lastQualification || '',
        experienceYears: String(rawForm.experienceYears ?? '').trim(),
        avatarUrl: rawForm.avatarUrl || '',
        permanentAddress: rawForm.permanentAddress || {},
        chamberAddress: rawForm.chamberAddress || {},
        paymentDetails: {
          utrNo: rawForm.paymentUtrNo || '',
          status: 'SUBMITTED',
          amount: paymentAmount,
          paidAt: new Date().toISOString(),
        },
        verificationStatus: 'PENDING',
        createdAtDate: new Date(),
      });

      const validationErrors = doctor.validate();
      if (validationErrors.length > 0) {
        throw new Error(validationErrors.join(', '));
      }

      // 2. Create Firebase Auth User Account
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

      // 3. Atomically generate sequential Membership ID (AB - 0000001, ...) and save to 'doctors/{uid}'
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
          searchKeywords: DoctorModel.buildSearchKeywords({
            ...doctor,
            membershipId: formattedId,
          }),
        });

        return formattedId;
      });

      doctor.membershipId = assignedMembershipId;
      return doctor;
    } finally {
      setLoading(false);
    }
  };

  const verifyDoctor = async (doctorId, adminEmail = 'arogyabhartiindia@gmail.com') => {
    const docRef = doc(db, 'doctors', doctorId);
    await updateDoc(docRef, {
      verificationStatus: 'VERIFIED',
      verifiedBy: adminEmail,
      verifiedAt: serverTimestamp(),
      'paymentDetails.status': 'VERIFIED',
      updatedAt: serverTimestamp(),
    });
  };

  const rejectDoctor = async (doctorId, reason = '', adminEmail = 'arogyabhartiindia@gmail.com') => {
    const docRef = doc(db, 'doctors', doctorId);
    await updateDoc(docRef, {
      verificationStatus: 'REJECTED',
      rejectionReason: reason,
      verifiedBy: adminEmail,
      verifiedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  };

  const deleteDoctor = async (doctorId, avatarUrl = null) => {
    let resolvedAvatar = avatarUrl;
    if (resolvedAvatar === null) {
      const snap = await getDoc(doc(db, 'doctors', doctorId));
      if (snap.exists()) {
        resolvedAvatar = snap.data()?.avatarUrl || '';
      }
    }
    if (resolvedAvatar) {
      deleteFromImageKit(resolvedAvatar).catch(() => {});
    }
    await deleteDoc(doc(db, 'doctors', doctorId));
  };

  const setBlockMemberStatus = async (
    doctorId,
    isMember,
    blockName = '',
    adminEmail = 'arogyabhartiindia@gmail.com',
    existingDoctor = null
  ) => {
    let targetDoc = existingDoctor;
    if (!targetDoc) {
      targetDoc = await fetchDoctorById(doctorId);
    }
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
  };

  const syncDoctorToCommittees = async (updatedDoctor) => {
    const committeesRef = doc(db, 'settings', 'committees');
    const normalizedState = normalizeStateName(updatedDoctor.state || '');
    const resolvedAddress = [updatedDoctor.block, updatedDoctor.district, normalizedState]
      .filter(Boolean)
      .join(', ');
    const resolvedPhoto = updatedDoctor.photo || '';

    return runTransaction(db, async (transaction) => {
      const snap = await transaction.get(committeesRef);
      if (!snap.exists()) return 0;

      const members = Array.isArray(snap.data()?.members) ? snap.data().members : [];
      if (members.length === 0) return 0;

      let updatedCount = 0;
      const nextMembers = members.map((member) => {
        if (!member || member.doctorId !== updatedDoctor.id) return member;

        const nextSnapshot = {
          name: updatedDoctor.fullName || '',
          photo: resolvedPhoto,
          phone: updatedDoctor.phone || '',
          block: updatedDoctor.block || '',
          district: updatedDoctor.district || '',
          state: normalizedState,
          address: resolvedAddress,
        };

        const hasChanges = Object.entries(nextSnapshot).some(
          ([key, value]) => String(member[key] ?? '') !== String(value)
        );
        if (!hasChanges) return member;

        updatedCount += 1;
        return { ...member, ...nextSnapshot };
      });

      if (updatedCount > 0) {
        transaction.set(
          committeesRef,
          {
            members: nextMembers,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
      return updatedCount;
    });
  };

  const normalizeAddressFields = (addr = {}) => ({
    at: String(addr?.at || '').trim(),
    po: String(addr?.po || '').trim(),
    ps: String(addr?.ps || '').trim(),
    pin: String(addr?.pin || '').replace(/\D/g, '').slice(0, 6),
    anchalOrMunicipality: String(addr?.anchalOrMunicipality || '').trim(),
    block: String(addr?.block || '').trim(),
    dist: String(addr?.dist || '').trim(),
    state: normalizeStateName(addr?.state || ''),
  });

  const updateDoctorProfile = async (
    doctorId,
    rawUpdates = {},
    {
      existingDoctor = null,
      adminEmail = 'arogyabhartiindia@gmail.com',
      pendingPhotoFile = null,
    } = {}
  ) => {
    setLoading(true);
    try {
      const target = existingDoctor || (await fetchDoctorById(doctorId));
      if (!target) {
        throw new Error('Doctor profile could not be found.');
      }

      const fullName = DoctorModel.stripDoctorPrefix(rawUpdates.fullName ?? target.fullName);
      if (!fullName) {
        throw new Error('Full Name is required.');
      }

      const fatherName = String(rawUpdates.fatherName ?? target.fatherName ?? '').trim();

      const phone = String(rawUpdates.phone ?? target.phone ?? '').replace(/\D/g, '');
      if (!phone || phone.length < 10) {
        throw new Error('Valid 10-digit Phone Number is required.');
      }

      const cleanAadhar = String(rawUpdates.aadharNumber ?? target.aadharNumber ?? '').replace(/\D/g, '');
      if (cleanAadhar && cleanAadhar.length !== 12) {
        throw new Error('Aadhaar Number must be 12 digits.');
      }

      const permanentAddress = normalizeAddressFields(rawUpdates.permanentAddress ?? target.permanentAddress);
      const chamberAddress = normalizeAddressFields(rawUpdates.chamberAddress ?? target.chamberAddress);

      if (!permanentAddress.state || !permanentAddress.dist) {
        throw new Error('Permanent Address State and District are required.');
      }
      if (!chamberAddress.state || !chamberAddress.dist) {
        throw new Error('Chamber Address State and District are required.');
      }

      const shouldUpdateUtr = rawUpdates.paymentUtrNo !== undefined;
      const paymentUtrNo = shouldUpdateUtr
        ? String(rawUpdates.paymentUtrNo || '').trim().toUpperCase()
        : String(target.paymentDetails?.utrNo || '').trim();
      if (shouldUpdateUtr && paymentUtrNo && paymentUtrNo.length < 6) {
        throw new Error('Payment UTR / Transaction No must be at least 6 characters.');
      }

      const oldAvatarUrl = String(target.avatarUrl || '').trim();
      let nextAvatarUrl = String(rawUpdates.avatarUrl ?? oldAvatarUrl).trim();

      if (pendingPhotoFile || (nextAvatarUrl && nextAvatarUrl.startsWith('data:image/'))) {
        nextAvatarUrl = await uploadIfLocal(pendingPhotoFile || nextAvatarUrl, {
          folder: '/doctors',
          fileName: `doc_${doctorId}_${Date.now()}.webp`,
        });
      }

      const gender = String(rawUpdates.gender ?? target.gender ?? 'Male').trim();
      const dob = String(rawUpdates.dob ?? target.dob ?? '').trim();
      const bloodGroup = String(rawUpdates.bloodGroup ?? target.bloodGroup ?? '').trim();
      const lastQualification = String(rawUpdates.lastQualification ?? target.lastQualification ?? '').trim();
      const experienceYears = String(rawUpdates.experienceYears ?? target.experienceYears ?? '').trim();

      const updatedDoctor = new DoctorModel({
        id: target.id,
        membershipId: target.membershipId,
        fullName,
        fatherName,
        phone,
        email: target.email,
        gender,
        dob,
        aadharNumber: cleanAadhar,
        bloodGroup,
        lastQualification,
        experienceYears,
        avatarUrl: nextAvatarUrl,
        permanentAddress,
        chamberAddress,
        paymentDetails: {
          ...target.paymentDetails,
          utrNo: paymentUtrNo,
        },
        verificationStatus: target.verificationStatus,
        verifiedBy: target.verifiedBy,
        verifiedAt: target.verifiedAt,
        rejectionReason: target.rejectionReason,
        isBlockMember: target.isBlockMember,
        memberBlock: target.memberBlock,
        memberAssignedBy: target.memberAssignedBy,
        memberAssignedAt: target.memberAssignedAt,
        createdAt: target.createdAt,
        createdAtDate: target.createdAtDate,
        updatedAt: new Date(),
      });

      const updatePayload = {
        fullName,
        fatherName,
        phone,
        gender,
        dob,
        aadharNumber: cleanAadhar,
        bloodGroup,
        lastQualification,
        experienceYears,
        avatarUrl: nextAvatarUrl,
        permanentAddress: sanitizeForFirestore(permanentAddress),
        chamberAddress: sanitizeForFirestore(chamberAddress),
        searchKeywords: DoctorModel.buildSearchKeywords(updatedDoctor),
        updatedAt: serverTimestamp(),
        updatedBy: adminEmail,
      };

      if (shouldUpdateUtr) {
        updatePayload['paymentDetails.utrNo'] = paymentUtrNo;
      }

      await updateDoc(doc(db, 'doctors', doctorId), updatePayload);

      // Delete superseded ImageKit photo only after Firestore update succeeds
      if (
        oldAvatarUrl &&
        nextAvatarUrl &&
        oldAvatarUrl !== nextAvatarUrl &&
        oldAvatarUrl.includes('ik.imagekit.io')
      ) {
        deleteFromImageKit(oldAvatarUrl).catch(() => {});
      }

      let syncedCommitteesCount = 0;
      try {
        syncedCommitteesCount = await syncDoctorToCommittees(updatedDoctor);
      } catch (syncErr) {
        console.warn('Doctor profile saved, but committee snapshot sync failed:', syncErr);
      }

      return { doctor: updatedDoctor, syncedCommitteesCount };
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    registerDoctor,
    updateDoctorProfile,
    verifyDoctor,
    rejectDoctor,
    deleteDoctor,
    setBlockMemberStatus,
    getDoctorById: fetchDoctorById,
  };
}
