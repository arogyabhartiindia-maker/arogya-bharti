import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  doc,
  getDoc,
  getDocs,
  getCountFromServer,
  collection,
  query,
  where,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import {
  GEO_DATA,
  cleanLocationName,
  isDisallowedLocationName,
  normalizeStateName,
  getEquivalentStateNames,
  isSameState,
  normalizeGeoData,
  getStatesList,
  getDistrictsForState as getDistrictsHelper,
  getBlocksForDistrict as getBlocksHelper,
  findStateForDistrict as findStateHelper,
  findDistrictAndStateForBlock as findDistrictAndStateHelper,
} from '../data/geoData';

const GeoDataContext = createContext(null);

function cloneDefaultGeoData() {
  return normalizeGeoData(GEO_DATA);
}

function findCaseInsensitiveKey(obj, target) {
  const targetLower = cleanLocationName(target).toLowerCase();
  if (!obj || !targetLower) return null;
  return Object.keys(obj).find((k) => k.toLowerCase() === targetLower) || null;
}

async function getLocationUsageCounts({ level, state, district = '', block = '' }) {
  const doctorsRef = collection(db, 'doctors');
  const eventsRef = collection(db, 'events');
  let doctorCount = 0;
  let committeeCount = 0;
  let eventCount = 0;

  if (level === 'state') {
    const stateVariants = getEquivalentStateNames(state);
    const buildStateWhere = (field) =>
      stateVariants.length > 1 ? where(field, 'in', stateVariants) : where(field, '==', stateVariants[0] || state);

    const [chamberSnap, permSnap, eventSnap] = await Promise.all([
      getDocs(query(doctorsRef, buildStateWhere('chamberAddress.state'))),
      getDocs(query(doctorsRef, buildStateWhere('permanentAddress.state'))),
      getCountFromServer(query(eventsRef, buildStateWhere('state'))),
    ]);
    const docIds = new Set([
      ...chamberSnap.docs.map((d) => d.id),
      ...permSnap.docs.map((d) => d.id),
    ]);
    doctorCount = docIds.size;
    eventCount = eventSnap.data()?.count || 0;
  } else if (level === 'district') {
    const [chamberSnap, permSnap, eventSnap] = await Promise.all([
      getDocs(query(doctorsRef, where('chamberAddress.dist', '==', district))),
      getDocs(query(doctorsRef, where('permanentAddress.dist', '==', district))),
      getDocs(query(eventsRef, where('district', '==', district))),
    ]);
    const docIds = new Set();
    chamberSnap.docs.forEach((d) => {
      const st = cleanLocationName(d.data()?.chamberAddress?.state);
      if (!st || isSameState(st, state)) docIds.add(d.id);
    });
    permSnap.docs.forEach((d) => {
      const st = cleanLocationName(d.data()?.permanentAddress?.state);
      if (!st || isSameState(st, state)) docIds.add(d.id);
    });
    doctorCount = docIds.size;
    eventCount = eventSnap.docs.filter((d) => {
      const st = cleanLocationName(d.data()?.state);
      return !st || isSameState(st, state);
    }).length;
  } else if (level === 'block') {
    const [chamberSnap, permSnap, memberSnap, eventSnap] = await Promise.all([
      getDocs(query(doctorsRef, where('chamberAddress.block', '==', block))),
      getDocs(query(doctorsRef, where('permanentAddress.block', '==', block))),
      getDocs(query(doctorsRef, where('memberBlock', '==', block))),
      getDocs(query(eventsRef, where('block', '==', block))),
    ]);
    const docIds = new Set();
    const matchesScope = (addr) => {
      const st = cleanLocationName(addr?.state);
      const dist = cleanLocationName(addr?.dist);
      if (st && !isSameState(st, state)) return false;
      if (dist && dist.toLowerCase() !== district.toLowerCase()) return false;
      return true;
    };
    chamberSnap.docs.forEach((d) => {
      if (matchesScope(d.data()?.chamberAddress)) docIds.add(d.id);
    });
    permSnap.docs.forEach((d) => {
      if (matchesScope(d.data()?.permanentAddress)) docIds.add(d.id);
    });
    memberSnap.docs.forEach((d) => {
      const data = d.data();
      if (matchesScope(data?.chamberAddress) || matchesScope(data?.permanentAddress)) {
        docIds.add(d.id);
      }
    });
    doctorCount = docIds.size;
    eventCount = eventSnap.docs.filter((d) => {
      const data = d.data();
      const st = cleanLocationName(data?.state);
      const dist = cleanLocationName(data?.district);
      if (st && !isSameState(st, state)) return false;
      if (dist && dist.toLowerCase() !== district.toLowerCase()) return false;
      return true;
    }).length;
  }

  const committeesSnap = await getDoc(doc(db, 'settings', 'committees'));
  if (committeesSnap.exists()) {
    const members = committeesSnap.data()?.members || [];
    committeeCount = members.filter((m) => {
      const mState = cleanLocationName(m?.state);
      const mDist = cleanLocationName(m?.district).toLowerCase();
      const mBlock = cleanLocationName(m?.block).toLowerCase();
      if (level === 'state') return isSameState(mState, state);
      if (level === 'district') {
        return mDist === district.toLowerCase() && (!mState || isSameState(mState, state));
      }
      return (
        mBlock === block.toLowerCase() &&
        (!mState || isSameState(mState, state)) &&
        (!mDist || mDist === district.toLowerCase())
      );
    }).length;
  }

  return {
    doctorCount,
    committeeCount,
    eventCount,
    total: doctorCount + committeeCount + eventCount,
  };
}

export function GeoDataProvider({ children }) {
  const [geoData, setGeoData] = useState(() => cloneDefaultGeoData());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const applySnapshot = useCallback((snap) => {
    if (snap.exists() && snap.data()?.locations) {
      const normalized = normalizeGeoData(snap.data().locations);
      if (Object.keys(normalized).length > 0) {
        setGeoData(normalized);
      }
    }
  }, []);

  const fetchGeoData = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await getDoc(doc(db, 'settings', 'geo_data'));
      applySnapshot(snap);
    } catch (err) {
      console.warn('Could not fetch geo_data from Firestore, using default fallback:', err);
    } finally {
      setLoading(false);
    }
  }, [applySnapshot]);

  useEffect(() => {
    let active = true;
    getDoc(doc(db, 'settings', 'geo_data'))
      .then((snap) => {
        if (active) applySnapshot(snap);
      })
      .catch((err) => {
        console.warn('Could not fetch geo_data from Firestore, using default fallback:', err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applySnapshot]);

  const runGeoTransaction = useCallback(async (mutator, adminEmail = 'admin') => {
    setSaving(true);
    try {
      const docRef = doc(db, 'settings', 'geo_data');
      const updatedLocations = await runTransaction(db, async (tx) => {
        const snap = await tx.get(docRef);
        const current =
          snap.exists() && snap.data()?.locations
            ? normalizeGeoData(snap.data().locations)
            : cloneDefaultGeoData();

        const next = mutator(current);
        const payload = {
          locations: next,
          updatedBy: String(adminEmail || 'admin').trim(),
          updatedAt: serverTimestamp(),
        };
        if (snap.exists()) {
          tx.update(docRef, payload);
        } else {
          tx.set(docRef, payload);
        }
        return next;
      });

      setGeoData(updatedLocations);
      return { success: true, locations: updatedLocations };
    } finally {
      setSaving(false);
    }
  }, []);

  const addState = useCallback(
    async (stateName, adminEmail = 'admin') => {
      const clean = normalizeStateName(stateName);
      if (!clean) throw new Error('Please enter a State name.');
      if (isDisallowedLocationName(clean)) {
        throw new Error('Generic names like "Other" are not allowed.');
      }

      return runGeoTransaction((current) => {
        const duplicate = findCaseInsensitiveKey(current, clean);
        if (duplicate) {
          throw new Error(`State "${duplicate}" already exists.`);
        }
        return {
          ...current,
          [clean]: {},
        };
      }, adminEmail);
    },
    [runGeoTransaction]
  );

  const addDistrict = useCallback(
    async (stateName, districtName, adminEmail = 'admin') => {
      const cleanState = normalizeStateName(stateName);
      const cleanDist = cleanLocationName(districtName);
      if (!cleanState) throw new Error('Please select a State first.');
      if (!cleanDist) throw new Error('Please enter a District name.');
      if (isDisallowedLocationName(cleanDist)) {
        throw new Error('Generic names like "Other" are not allowed.');
      }

      return runGeoTransaction((current) => {
        const actualState = findCaseInsensitiveKey(current, cleanState);
        if (!actualState) throw new Error(`State "${cleanState}" was not found.`);

        const distMap = current[actualState] || {};
        const duplicate = findCaseInsensitiveKey(distMap, cleanDist);
        if (duplicate) {
          throw new Error(`District "${duplicate}" already exists in ${actualState}.`);
        }

        return {
          ...current,
          [actualState]: {
            ...distMap,
            [cleanDist]: [],
          },
        };
      }, adminEmail);
    },
    [runGeoTransaction]
  );

  const addBlock = useCallback(
    async (stateName, districtName, blockName, adminEmail = 'admin') => {
      const cleanState = normalizeStateName(stateName);
      const cleanDist = cleanLocationName(districtName);
      const cleanBlock = cleanLocationName(blockName);
      if (!cleanState) throw new Error('Please select a State first.');
      if (!cleanDist) throw new Error('Please select a District first.');
      if (!cleanBlock) throw new Error('Please enter a Block / Municipality name.');
      if (isDisallowedLocationName(cleanBlock)) {
        throw new Error('Generic names like "Other" are not allowed.');
      }

      return runGeoTransaction((current) => {
        const actualState = findCaseInsensitiveKey(current, cleanState);
        if (!actualState) throw new Error(`State "${cleanState}" was not found.`);

        const distMap = current[actualState] || {};
        const actualDist = findCaseInsensitiveKey(distMap, cleanDist);
        if (!actualDist) {
          throw new Error(`District "${cleanDist}" was not found in ${actualState}.`);
        }

        const existingBlocks = Array.isArray(distMap[actualDist]) ? distMap[actualDist] : [];
        const duplicate = existingBlocks.find(
          (b) => b.toLowerCase() === cleanBlock.toLowerCase()
        );
        if (duplicate) {
          throw new Error(`Block "${duplicate}" already exists in ${actualDist}.`);
        }

        return {
          ...current,
          [actualState]: {
            ...distMap,
            [actualDist]: [...existingBlocks, cleanBlock],
          },
        };
      }, adminEmail);
    },
    [runGeoTransaction]
  );

  const checkLocationUsage = useCallback(
    async ({ level, state, district = '', block = '' }) => {
      return getLocationUsageCounts({
        level,
        state: normalizeStateName(state),
        district: cleanLocationName(district),
        block: cleanLocationName(block),
      });
    },
    []
  );

  const removeUnusedState = useCallback(
    async (stateName, adminEmail = 'admin') => {
      const cleanState = normalizeStateName(stateName);
      if (!cleanState) throw new Error('State name is required.');

      const usage = await getLocationUsageCounts({ level: 'state', state: cleanState });
      if (usage.total > 0) {
        throw new Error(
          `Cannot remove "${cleanState}" because it is already used by ${usage.doctorCount} doctor(s), ${usage.committeeCount} committee member(s), and ${usage.eventCount} event(s).`
        );
      }

      return runGeoTransaction((current) => {
        const actualState = findCaseInsensitiveKey(current, cleanState);
        if (!actualState) throw new Error(`State "${cleanState}" was not found.`);
        const next = { ...current };
        delete next[actualState];
        return next;
      }, adminEmail);
    },
    [runGeoTransaction]
  );

  const removeUnusedDistrict = useCallback(
    async (stateName, districtName, adminEmail = 'admin') => {
      const cleanState = normalizeStateName(stateName);
      const cleanDist = cleanLocationName(districtName);
      if (!cleanState || !cleanDist) throw new Error('State and District are required.');

      const usage = await getLocationUsageCounts({
        level: 'district',
        state: cleanState,
        district: cleanDist,
      });
      if (usage.total > 0) {
        throw new Error(
          `Cannot remove "${cleanDist}" because it is already used by ${usage.doctorCount} doctor(s), ${usage.committeeCount} committee member(s), and ${usage.eventCount} event(s).`
        );
      }

      return runGeoTransaction((current) => {
        const actualState = findCaseInsensitiveKey(current, cleanState);
        if (!actualState) throw new Error(`State "${cleanState}" was not found.`);
        const distMap = { ...(current[actualState] || {}) };
        const actualDist = findCaseInsensitiveKey(distMap, cleanDist);
        if (!actualDist) throw new Error(`District "${cleanDist}" was not found.`);
        delete distMap[actualDist];
        return {
          ...current,
          [actualState]: distMap,
        };
      }, adminEmail);
    },
    [runGeoTransaction]
  );

  const removeUnusedBlock = useCallback(
    async (stateName, districtName, blockName, adminEmail = 'admin') => {
      const cleanState = normalizeStateName(stateName);
      const cleanDist = cleanLocationName(districtName);
      const cleanBlock = cleanLocationName(blockName);
      if (!cleanState || !cleanDist || !cleanBlock) {
        throw new Error('State, District, and Block are required.');
      }

      const usage = await getLocationUsageCounts({
        level: 'block',
        state: cleanState,
        district: cleanDist,
        block: cleanBlock,
      });
      if (usage.total > 0) {
        throw new Error(
          `Cannot remove "${cleanBlock}" because it is already used by ${usage.doctorCount} doctor(s), ${usage.committeeCount} committee member(s), and ${usage.eventCount} event(s).`
        );
      }

      return runGeoTransaction((current) => {
        const actualState = findCaseInsensitiveKey(current, cleanState);
        if (!actualState) throw new Error(`State "${cleanState}" was not found.`);
        const distMap = { ...(current[actualState] || {}) };
        const actualDist = findCaseInsensitiveKey(distMap, cleanDist);
        if (!actualDist) throw new Error(`District "${cleanDist}" was not found.`);
        const existingBlocks = Array.isArray(distMap[actualDist]) ? distMap[actualDist] : [];
        distMap[actualDist] = existingBlocks.filter(
          (b) => b.toLowerCase() !== cleanBlock.toLowerCase()
        );
        return {
          ...current,
          [actualState]: distMap,
        };
      }, adminEmail);
    },
    [runGeoTransaction]
  );

  const statesList = useMemo(() => getStatesList(geoData), [geoData]);

  const getDistrictsForState = useCallback(
    (state) => getDistrictsHelper(state, geoData),
    [geoData]
  );

  const getBlocksForDistrict = useCallback(
    (state, district) => getBlocksHelper(state, district, geoData),
    [geoData]
  );

  const findStateForDistrict = useCallback(
    (district) => findStateHelper(district, geoData),
    [geoData]
  );

  const findDistrictAndStateForBlock = useCallback(
    (block) => findDistrictAndStateHelper(block, geoData),
    [geoData]
  );

  const value = useMemo(
    () => ({
      geoData,
      statesList,
      loading,
      saving,
      refreshGeoData: fetchGeoData,
      addState,
      addDistrict,
      addBlock,
      checkLocationUsage,
      removeUnusedState,
      removeUnusedDistrict,
      removeUnusedBlock,
      getDistrictsForState,
      getBlocksForDistrict,
      findStateForDistrict,
      findDistrictAndStateForBlock,
    }),
    [
      geoData,
      statesList,
      loading,
      saving,
      fetchGeoData,
      addState,
      addDistrict,
      addBlock,
      checkLocationUsage,
      removeUnusedState,
      removeUnusedDistrict,
      removeUnusedBlock,
      getDistrictsForState,
      getBlocksForDistrict,
      findStateForDistrict,
      findDistrictAndStateForBlock,
    ]
  );

  return <GeoDataContext.Provider value={value}>{children}</GeoDataContext.Provider>;
}

export function useGeoData() {
  const ctx = useContext(GeoDataContext);
  if (!ctx) {
    throw new Error('useGeoData must be used inside a GeoDataProvider');
  }
  return ctx;
}
