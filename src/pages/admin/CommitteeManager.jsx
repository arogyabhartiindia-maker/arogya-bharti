import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Building2,
  Search,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Award,
  MapPin,
  Phone,
  Users,
  UserPlus,
  Trash2,
  Edit2,
  Eye,
  X,
} from 'lucide-react';
import {
  useCommittees,
  COMMITTEE_LEVELS,
  COMMON_DESIGNATIONS,
  getDesignationRank,
  sortCommitteeMembers,
  needsCommitteeDoctorLookup,
  resolveCommitteeMemberDetails,
} from '../../hooks/useCommittees';
import { usePaginatedDoctors, fetchDoctorById } from '../../hooks/useDoctors';
import { useGeoData } from '../../hooks/useGeoData';
import { normalizeStateName, isSameState, matchesStateSearch } from '../../data/geoData';
import { Button } from '../../components/Button';
import { Loader } from '../../components/Loader';
import { PaginationBar } from '../../components/PaginationBar';
import { DoctorDossierModal } from './DoctorDossierModal';

const LEVEL_BADGE_STYLES = {
  national: 'bg-[#123b5d] text-white',
  state: 'bg-[#176b87] text-white',
  district: 'bg-[#eef7f8] text-[#159a87] border border-[#159a87]/30',
  block: 'bg-amber-50 text-amber-800 border border-amber-200',
};

const LEVEL_LABELS = {
  national: 'National',
  state: 'State',
  district: 'District',
  block: 'Block',
};

/**
 * Admin console page to manage 4-level (National, State, District, Block) committee members
 * using verified doctors' details via a clean assignment pop-up.
 */
export function CommitteeManager() {
  const { geoData } = useGeoData();
  const {
    committeeMembers,
    loading: loadingCommittees,
    saving,
    addCommitteeMember,
    updateCommitteeMember,
    removeCommitteeMember,
    refreshCommittees,
  } = useCommittees();

  const [activeTab, setActiveTab] = useState('MEMBERS'); // 'MEMBERS' | 'ADD'
  const [levelFilter, setLevelFilter] = useState('ALL'); // 'ALL' | 'national' | 'state' | 'district' | 'block'
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [blockFilter, setBlockFilter] = useState('ALL');

  const doctorFilters = useMemo(
    () => ({
      verificationStatus: 'VERIFIED',
      state: stateFilter,
      district: districtFilter,
      block: blockFilter,
    }),
    [stateFilter, districtFilter, blockFilter]
  );

  const {
    items: filteredDoctors,
    loading: loadingDoctors,
    page: doctorPage,
    hasNextPage: hasMoreDoctors,
    hasPrevPage: hasPrevDoctors,
    goToNextPage: nextDoctorsPage,
    goToPrevPage: prevDoctorsPage,
    updateItemLocally,
  } = usePaginatedDoctors({
    pageSize: 24,
    filters: doctorFilters,
    searchText: searchQuery,
    includeSensitiveSearch: true,
    enabled: activeTab === 'ADD',
  });

  // Pop-up modal state for adding or editing a committee person
  const [assignModal, setAssignModal] = useState(null); // { mode: 'add' | 'edit', doctor?, member? }
  const [modalLevel, setModalLevel] = useState('national');
  const [modalDesignation, setModalDesignation] = useState('');

  const [busyId, setBusyId] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [notification, setNotification] = useState(null);
  const [linkedDoctorsById, setLinkedDoctorsById] = useState({});
  const fetchedDoctorIdsRef = useRef(new Set());

  useEffect(() => {
    let active = true;
    const missingIds = Array.from(
      new Set(
        committeeMembers
          .filter((m) => needsCommitteeDoctorLookup(m) && !fetchedDoctorIdsRef.current.has(m.doctorId))
          .map((m) => m.doctorId)
      )
    );

    if (missingIds.length === 0) return () => { active = false; };

    missingIds.forEach((id) => fetchedDoctorIdsRef.current.add(id));

    Promise.all(
      missingIds.map(async (id) => {
        const doc = await fetchDoctorById(id).catch(() => null);
        return [id, doc];
      })
    ).then((entries) => {
      if (!active) return;
      setLinkedDoctorsById((prev) => {
        const next = { ...prev };
        entries.forEach(([id, doc]) => {
          if (doc) next[id] = doc;
        });
        return next;
      });
    });

    return () => {
      active = false;
    };
  }, [committeeMembers]);

  const resolvedCommitteeMembers = useMemo(
    () =>
      committeeMembers.map((m) => {
        const resolved = resolveCommitteeMemberDetails(m, linkedDoctorsById[m.doctorId] || null);
        return {
          ...m,
          resolvedName: resolved.name,
          resolvedPhoto: resolved.photo,
          resolvedPhone: resolved.phone,
          resolvedBlock: resolved.block,
          resolvedDistrict: resolved.district,
          resolvedState: resolved.state,
          resolvedAddress: resolved.address,
        };
      }),
    [committeeMembers, linkedDoctorsById]
  );

  const showToast = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleDoctorUpdated = (updatedDoctor, syncedCommitteesCount = 0) => {
    setLinkedDoctorsById((prev) => ({ ...prev, [updatedDoctor.id]: updatedDoctor }));
    setSelectedDoctor((prev) => (prev && prev.id === updatedDoctor.id ? updatedDoctor : prev));
    updateItemLocally(updatedDoctor.id, updatedDoctor);
    if (syncedCommitteesCount > 0) {
      refreshCommittees();
    }
    showToast(
      'success',
      syncedCommitteesCount > 0
        ? `Doctor profile updated and synced with ${syncedCommitteesCount} committee ${syncedCommitteesCount === 1 ? 'entry' : 'entries'}.`
        : 'Doctor profile updated successfully.'
    );
  };

  const availableStates = useMemo(() => {
    const geoStates = Object.keys(geoData || {});
    const docStates = filteredDoctors.map((d) => normalizeStateName(d.state)).filter(Boolean);
    const memberStates = resolvedCommitteeMembers
      .map((m) => normalizeStateName(m.resolvedState))
      .filter(Boolean);
    return Array.from(new Set([...geoStates, ...docStates, ...memberStates])).sort();
  }, [geoData, filteredDoctors, resolvedCommitteeMembers]);

  const availableDistricts = useMemo(() => {
    if (stateFilter !== 'ALL' && geoData[stateFilter]) {
      const geoDists = Object.keys(geoData[stateFilter]);
      const docDists = filteredDoctors
        .filter((d) => isSameState(d.state, stateFilter))
        .map((d) => d.district)
        .filter(Boolean);
      const memberDists = resolvedCommitteeMembers
        .filter((m) => isSameState(m.resolvedState, stateFilter))
        .map((m) => m.resolvedDistrict)
        .filter(Boolean);
      return Array.from(new Set([...geoDists, ...docDists, ...memberDists])).sort();
    }
    const geoDists = Object.values(geoData || {}).flatMap((distMap) => Object.keys(distMap || {}));
    return Array.from(
      new Set([
        ...geoDists,
        ...filteredDoctors.map((d) => d.district).filter(Boolean),
        ...resolvedCommitteeMembers.map((m) => m.resolvedDistrict).filter(Boolean),
      ])
    ).sort();
  }, [geoData, stateFilter, filteredDoctors, resolvedCommitteeMembers]);

  const availableBlocks = useMemo(() => {
    let geoBlocks;
    if (stateFilter !== 'ALL' && districtFilter !== 'ALL' && geoData[stateFilter]?.[districtFilter]) {
      geoBlocks = geoData[stateFilter][districtFilter];
    } else if (stateFilter !== 'ALL' && geoData[stateFilter]) {
      geoBlocks = Object.values(geoData[stateFilter]).flat();
    } else if (districtFilter !== 'ALL') {
      geoBlocks = Object.values(geoData || {}).flatMap((distMap) => distMap[districtFilter] || []);
    } else {
      geoBlocks = Object.values(geoData || {}).flatMap((distMap) => Object.values(distMap || {}).flat());
    }
    const docBlocks = filteredDoctors
      .filter((d) => {
        if (stateFilter !== 'ALL' && !isSameState(d.state, stateFilter)) return false;
        if (districtFilter !== 'ALL' && d.district !== districtFilter) return false;
        return true;
      })
      .map((d) => d.block)
      .filter(Boolean);
    const memberBlocks = resolvedCommitteeMembers
      .filter((m) => {
        if (stateFilter !== 'ALL' && !isSameState(m.resolvedState, stateFilter)) return false;
        if (districtFilter !== 'ALL' && m.resolvedDistrict !== districtFilter) return false;
        return true;
      })
      .map((m) => m.resolvedBlock)
      .filter(Boolean);
    return Array.from(new Set([...geoBlocks, ...docBlocks, ...memberBlocks])).sort();
  }, [geoData, stateFilter, districtFilter, filteredDoctors, resolvedCommitteeMembers]);

  const levelCounts = useMemo(
    () => ({
      all: committeeMembers.length,
      national: committeeMembers.filter((m) => m.level === 'national').length,
      state: committeeMembers.filter((m) => m.level === 'state').length,
      district: committeeMembers.filter((m) => m.level === 'district').length,
      block: committeeMembers.filter((m) => m.level === 'block').length,
    }),
    [committeeMembers]
  );

  const filteredCommitteeMembers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const filtered = resolvedCommitteeMembers.filter((m) => {
      if (levelFilter !== 'ALL' && m.level !== levelFilter) return false;
      if (stateFilter !== 'ALL' && !isSameState(m.resolvedState, stateFilter)) return false;
      if (districtFilter !== 'ALL' && m.resolvedDistrict !== districtFilter) return false;
      if (blockFilter !== 'ALL' && m.resolvedBlock !== blockFilter) return false;

      if (!q) return true;
      return (
        (m.resolvedName || m.name || '').toLowerCase().includes(q) ||
        (m.designation || '').toLowerCase().includes(q) ||
        matchesStateSearch(m.resolvedState, q) ||
        (m.resolvedDistrict || '').toLowerCase().includes(q) ||
        (m.resolvedBlock || '').toLowerCase().includes(q) ||
        (m.resolvedPhone || '').toLowerCase().includes(q)
      );
    });
    const levelOrder = { national: 0, state: 1, district: 2, block: 3 };
    return sortCommitteeMembers(filtered).sort(
      (a, b) => (levelOrder[a.level] ?? 9) - (levelOrder[b.level] ?? 9)
    );
  }, [resolvedCommitteeMembers, levelFilter, stateFilter, districtFilter, blockFilter, searchQuery]);

  const handleResetFilters = () => {
    setLevelFilter('ALL');
    setStateFilter('ALL');
    setDistrictFilter('ALL');
    setBlockFilter('ALL');
    setSearchQuery('');
  };

  const openAddPopup = (doc) => {
    setAssignModal({ mode: 'add', doctor: doc });
    setModalLevel('national');
    setModalDesignation('');
  };

  const openEditPopup = async (member) => {
    setAssignModal({ mode: 'edit', member, doctor: null });
    setModalLevel(member.level || 'national');
    setModalDesignation(member.designation || '');
    if (member.doctorId) {
      const linkedDoc = await fetchDoctorById(member.doctorId).catch(() => null);
      if (linkedDoc) {
        setAssignModal((prev) =>
          prev && prev.member?.id === member.id ? { ...prev, doctor: linkedDoc } : prev
        );
      }
    }
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!assignModal) return;

    const designation = modalDesignation.trim();
    const level = modalLevel || 'national';

    if (!designation) {
      showToast('error', 'Please enter a designation.');
      return;
    }

    if (assignModal.mode === 'add') {
      const doc = assignModal.doctor;
      if ((level === 'state' || level === 'district' || level === 'block') && !doc.state) {
        showToast('error', `${doc.fullName} does not have a State on their profile.`);
        return;
      }
      if ((level === 'district' || level === 'block') && !doc.district) {
        showToast('error', `${doc.fullName} does not have a District on their profile.`);
        return;
      }
      const resolvedBlock = level === 'block' ? doc.block || '' : '';
      if (level === 'block' && !resolvedBlock) {
        showToast('error', `${doc.fullName} does not have a Block on their profile.`);
        return;
      }

      const alreadyInLevel = committeeMembers.some(
        (m) => m.doctorId === doc.id && m.level === level
      );
      if (alreadyInLevel) {
        showToast('error', `${doc.fullName} is already in the ${LEVEL_LABELS[level]} Committee.`);
        return;
      }

      setBusyId(doc.id);
      try {
        const normalizedState = normalizeStateName(doc.state || '');
        const resolvedAddress = [doc.block, doc.district, normalizedState].filter(Boolean).join(', ');
        const res = await addCommitteeMember({
          doctorId: doc.id,
          membershipId: doc.membershipId || '',
          name: doc.fullName || '',
          designation,
          level,
          state: normalizedState,
          district: doc.district || '',
          block: doc.block || '',
          photo: doc.photo || '',
          phone: doc.phone || '',
          email: doc.email || '',
          address: resolvedAddress,
        });

        if (res.success) {
          setAssignModal(null);
          showToast(
            'success',
            `${doc.fullName} added to ${LEVEL_LABELS[level]} Committee as ${designation}.`
          );
        } else {
          showToast('error', 'Added locally, but could not sync to Firestore.');
        }
      } finally {
        setBusyId(null);
      }
      return;
    }

    // Edit mode
    const member = assignModal.member;
    const sourceDoc = assignModal.doctor;
    const resolvedState = normalizeStateName(
      sourceDoc?.state || member.resolvedState || member.state || ''
    );
    const resolvedDistrict =
      sourceDoc?.district || member.resolvedDistrict || member.district || '';
    const resolvedBlock =
      sourceDoc?.block || member.resolvedBlock || member.block || '';
    const resolvedAddress = [resolvedBlock, resolvedDistrict, resolvedState]
      .filter(Boolean)
      .join(', ');

    if ((level === 'state' || level === 'district' || level === 'block') && !resolvedState) {
      showToast('error', 'This person does not have a State on their profile.');
      return;
    }
    if ((level === 'district' || level === 'block') && !resolvedDistrict) {
      showToast('error', 'This person does not have a District on their profile.');
      return;
    }
    if (level === 'block' && !resolvedBlock) {
      showToast('error', 'This person does not have a Block on their profile.');
      return;
    }

    setBusyId(member.id);
    try {
      const res = await updateCommitteeMember(member.id, {
        level,
        designation,
        state: resolvedState,
        district: resolvedDistrict,
        block: resolvedBlock,
        address: resolvedAddress,
      });

      if (res.success) {
        setAssignModal(null);
        showToast('success', `${member.name} updated.`);
      } else {
        showToast('error', 'Updated locally, but could not sync to Firestore.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (member) => {
    if (!window.confirm(`Remove ${member.name} (${member.designation}) from committee?`)) {
      return;
    }
    setBusyId(member.id);
    try {
      const res = await removeCommitteeMember(member.id);
      if (res.success) {
        showToast('success', `${member.name} removed from committee.`);
      } else {
        showToast('error', 'Removed locally, but could not sync to Firestore.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const modalPerson = assignModal?.mode === 'add' ? assignModal.doctor : assignModal?.member;
  const modalPersonName =
    assignModal?.mode === 'add'
      ? assignModal.doctor?.fullName
      : assignModal?.member?.resolvedName || assignModal?.member?.name;
  const modalPersonState =
    assignModal?.doctor?.state || assignModal?.member?.resolvedState || assignModal?.member?.state || '';
  const modalPersonDistrict =
    assignModal?.doctor?.district ||
    assignModal?.member?.resolvedDistrict ||
    assignModal?.member?.district ||
    '';
  const modalPersonBlock =
    assignModal?.doctor?.block || assignModal?.member?.resolvedBlock || assignModal?.member?.block || '';

  const designationOptions = useMemo(() => {
    const options = [...COMMON_DESIGNATIONS];
    const seenExact = new Set(options);
    const seenLower = new Set(options.map((d) => d.toLowerCase()));

    const extras = [];
    committeeMembers.forEach((m) => {
      const des = String(m?.designation || '').trim();
      if (des && !seenLower.has(des.toLowerCase())) {
        seenLower.add(des.toLowerCase());
        seenExact.add(des);
        extras.push(des);
      }
    });
    extras.sort((a, b) => {
      const rankDiff = getDesignationRank(a) - getDesignationRank(b);
      return rankDiff !== 0 ? rankDiff : a.localeCompare(b);
    });
    options.push(...extras);

    // Ensure an edited member's exact existing designation is always selectable even if casing differs
    const editingDes = String(assignModal?.member?.designation || '').trim();
    if (assignModal?.mode === 'edit' && editingDes && !seenExact.has(editingDes)) {
      options.unshift(editingDes);
    }
    return options;
  }, [committeeMembers, assignModal]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#dce8ec]">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#123b5d]">Committee Manager</h1>
          <p className="text-xs sm:text-sm text-[#607586] mt-0.5">
            Assign verified practitioners to National, State, District, or Block committees with a designation.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#eef7f8] border border-[#dce8ec] text-xs font-bold text-[#123b5d] self-start sm:self-auto">
          <Building2 className="w-4 h-4 text-[#159a87]" />
          <span>{committeeMembers.length} Committee Members</span>
        </div>
      </div>

      {/* Toast */}
      {notification && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-center justify-between shadow-xs ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span className="flex items-center gap-2 font-semibold">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{notification.message}</span>
          </span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="text-xs font-bold px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Tabs */}
      <div className="flex items-center gap-2 border-b border-[#dce8ec] pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('MEMBERS')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'MEMBERS'
              ? 'bg-[#159a87] text-white shadow-xs'
              : 'text-[#607586] hover:bg-[#eef7f8] hover:text-[#123b5d]'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Committee Members</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === 'MEMBERS'
                ? 'bg-white text-[#159a87]'
                : 'bg-[#d9f0eb] text-[#087865]'
            }`}
          >
            {committeeMembers.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ADD')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'ADD'
              ? 'bg-[#123b5d] text-white shadow-xs'
              : 'text-[#607586] hover:bg-[#eef7f8] hover:text-[#123b5d]'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Add From Verified Doctors</span>
        </button>
      </div>

      {/* Level Pills (on Committee Members tab) */}
      {activeTab === 'MEMBERS' && (
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'ALL', label: 'All Levels', count: levelCounts.all },
            { key: 'national', label: 'National', count: levelCounts.national },
            { key: 'state', label: 'State', count: levelCounts.state },
            { key: 'district', label: 'District', count: levelCounts.district },
            { key: 'block', label: 'Block', count: levelCounts.block },
          ].map((lvl) => {
            const active = levelFilter === lvl.key;
            return (
              <button
                key={lvl.key}
                type="button"
                onClick={() => setLevelFilter(lvl.key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#123b5d] text-white border-[#123b5d] shadow-xs'
                    : 'bg-white text-[#38566b] border-[#dce8ec] hover:border-[#159a87]'
                }`}
              >
                <span>{lvl.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-[#eef7f8] text-[#123b5d]'
                  }`}
                >
                  {lvl.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Search & Location Filters */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#dce8ec] shadow-xs space-y-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#607586] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === 'ADD'
                ? 'Search verified doctors by Name, Membership ID, Phone, Qualification, Block, District...'
                : 'Search committee members by Name, Designation, Block, District, State, Contact...'
            }
            className="w-full pl-10 pr-10 py-2.5 bg-[#fbfdfd] border border-[#dce8ec] rounded-xl text-xs text-[#123b5d] placeholder:text-[#607586]/70 focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs p-1 cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value);
              setDistrictFilter('ALL');
              setBlockFilter('ALL');
            }}
            className="w-full px-3 py-2 bg-[#fbfdfd] border border-[#dce8ec] rounded-xl text-xs font-semibold text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer"
          >
            <option value="ALL">All States</option>
            {availableStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={districtFilter}
            onChange={(e) => {
              setDistrictFilter(e.target.value);
              setBlockFilter('ALL');
            }}
            disabled={availableDistricts.length === 0}
            className="w-full px-3 py-2 bg-[#fbfdfd] border border-[#dce8ec] rounded-xl text-xs font-semibold text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer disabled:opacity-50"
          >
            <option value="ALL">All Districts</option>
            {availableDistricts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={blockFilter}
            onChange={(e) => setBlockFilter(e.target.value)}
            disabled={availableBlocks.length === 0}
            className="w-full px-3 py-2 bg-[#fbfdfd] border border-[#dce8ec] rounded-xl text-xs font-semibold text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer disabled:opacity-50"
          >
            <option value="ALL">All Blocks</option>
            {availableBlocks.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleResetFilters}
            disabled={
              levelFilter === 'ALL' &&
              stateFilter === 'ALL' &&
              districtFilter === 'ALL' &&
              blockFilter === 'ALL' &&
              !searchQuery
            }
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-[#123b5d] text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'MEMBERS' ? (
        loadingCommittees && committeeMembers.length === 0 ? (
          <div className="p-16 text-center bg-white rounded-3xl border border-[#dce8ec]">
            <Loader size="lg" text="Loading committee members..." />
          </div>
        ) : filteredCommitteeMembers.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-[#dce8ec]">
            <div className="w-12 h-12 rounded-2xl bg-[#eef7f8] text-[#159a87] mx-auto flex items-center justify-center mb-3">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#123b5d]">No committee members found</h3>
            <p className="text-xs text-[#607586] mt-1 mb-4">
              Switch to &ldquo;Add From Verified Doctors&rdquo; to assign a practitioner with a designation.
            </p>
            <Button variant="primary" size="sm" icon={UserPlus} onClick={() => setActiveTab('ADD')}>
              Add From Verified Doctors
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredCommitteeMembers.map((member) => {
              const isBusy = busyId === member.id || saving;
              const displayName = member.resolvedName || member.name;
              const displayPhoto = member.resolvedPhoto || member.photo;
              const displayAddress = member.resolvedAddress;
              const displayContact = member.resolvedPhone || member.phone;

              return (
                <div
                  key={member.id}
                  className="bg-white rounded-2xl border border-[#dce8ec] p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={
                            displayPhoto ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              displayName
                            )}&background=159a87&color=ffffff&size=128`
                          }
                          alt={displayName}
                          className="w-12 h-12 rounded-xl object-cover border border-[#dce8ec] shrink-0 bg-[#eef7f8]"
                          onError={(e) => {
                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              displayName
                            )}&background=159a87&color=ffffff&size=128`;
                          }}
                        />
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-[#123b5d] truncate">
                            {displayName}
                          </h4>
                          <p className="text-xs font-bold text-[#159a87] flex items-center gap-1 mt-0.5 truncate">
                            <Award className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{member.designation}</span>
                          </p>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${
                          LEVEL_BADGE_STYLES[member.level] || LEVEL_BADGE_STYLES.national
                        }`}
                      >
                        {LEVEL_LABELS[member.level] || member.level}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-[#38566b] pt-2 border-t border-[#dce8ec]/60">
                      <p className="flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#159a87] shrink-0" />
                        <span className="truncate">{displayAddress || '—'}</span>
                      </p>
                      <p className="flex items-center gap-1.5 truncate">
                        <Phone className="w-3.5 h-3.5 text-[#159a87] shrink-0" />
                        <span>{displayContact || '—'}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    {member.doctorId && (
                      <Button
                        variant="outline"
                        size="sm"
                        icon={Eye}
                        onClick={async () => {
                          const doc = await fetchDoctorById(member.doctorId).catch(() => null);
                          if (doc) setSelectedDoctor(doc);
                          else showToast('error', 'Linked practitioner record could not be loaded.');
                        }}
                        className="justify-center text-xs"
                      >
                        Details
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      icon={Edit2}
                      onClick={() => openEditPopup(member)}
                      className="flex-1 justify-center text-xs"
                    >
                      Edit
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      icon={Trash2}
                      disabled={isBusy}
                      onClick={() => handleRemove(member)}
                      className="flex-1 justify-center text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : loadingDoctors ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#dce8ec]">
          <Loader size="lg" text="Loading verified practitioners..." />
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-[#dce8ec]">
          <div className="w-12 h-12 rounded-2xl bg-[#eef7f8] text-[#159a87] mx-auto flex items-center justify-center mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#123b5d]">No verified practitioners found</h3>
          <p className="text-xs text-[#607586] mt-1">
            Try adjusting your search or state/district filters.
          </p>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredDoctors.map((doc) => {
            const assignedTags = committeeMembers
              .filter((m) => m.doctorId === doc.id)
              .map((m) => `${LEVEL_LABELS[m.level]}: ${m.designation}`);

            return (
              <div
                key={doc.id}
                className="bg-white rounded-2xl border border-[#dce8ec] p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={doc.photo}
                        alt={doc.fullName}
                        className="w-12 h-12 rounded-xl object-cover border border-[#dce8ec] shrink-0 bg-[#eef7f8]"
                        onError={(e) => {
                          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            doc.fullName || 'Doctor'
                          )}&background=159a87&color=ffffff&size=128`;
                        }}
                      />
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-[#123b5d] truncate">
                          {doc.fullName}
                        </h4>
                        <span className="text-[11px] font-mono font-bold text-[#159a87] block">
                          {doc.membershipId}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-[#38566b] py-2 border-y border-[#dce8ec]/60">
                    <p className="flex items-center gap-1.5 truncate">
                      <Award className="w-3.5 h-3.5 text-[#159a87] shrink-0" />
                      <span className="truncate">{doc.lastQualification || 'General'}</span>
                    </p>
                    <p className="flex items-center gap-1.5 truncate">
                      <Phone className="w-3.5 h-3.5 text-[#159a87] shrink-0" />
                      <span>{doc.phone || 'N/A'}</span>
                    </p>
                    <p className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#159a87] shrink-0" />
                      <span className="truncate">
                        {[doc.block, doc.district, doc.state].filter(Boolean).join(', ') || 'N/A'}
                      </span>
                    </p>
                  </div>

                  {assignedTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {assignedTags.map((tag, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-[#eef7f8] border border-[#159a87]/30 text-[10px] font-bold text-[#159a87]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Eye}
                    onClick={() => setSelectedDoctor(doc)}
                    className="justify-center text-xs"
                  >
                    Details
                  </Button>

                  <Button
                    variant="primary"
                    size="sm"
                    icon={UserPlus}
                    onClick={() => openAddPopup(doc)}
                    className="flex-1 justify-center text-xs"
                  >
                    Add to Committee
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
        <PaginationBar
          page={doctorPage}
          hasPrevPage={hasPrevDoctors}
          hasNextPage={hasMoreDoctors}
          loading={loadingDoctors}
          itemCount={filteredDoctors.length}
          onPrev={prevDoctorsPage}
          onNext={nextDoctorsPage}
        />
        </>
      )}

      {/* Assign / Edit Committee Pop-up Modal */}
      {assignModal && modalPerson && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAssignModal(null)}
        >
          <div
            className="bg-white rounded-3xl border border-[#dce8ec] shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#dce8ec] flex items-center justify-between bg-[#f8fbfa]">
              <div>
                <h2 className="text-base sm:text-lg font-black text-[#123b5d]">
                  {assignModal.mode === 'add' ? 'Add to Committee' : 'Edit Committee Role'}
                </h2>
                <p className="text-xs text-[#607586]">
                  Choose committee level and enter designation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssignModal(null)}
                className="p-2 rounded-xl text-[#607586] hover:bg-[#eef7f8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="p-5 space-y-4">
              {/* Person Summary */}
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#eef7f8]/70 border border-[#dce8ec]">
                <img
                  src={
                    modalPerson.photo ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      modalPersonName || 'Doctor'
                    )}&background=159a87&color=ffffff&size=128`
                  }
                  alt={modalPersonName}
                  className="w-11 h-11 rounded-xl object-cover border border-[#dce8ec] shrink-0 bg-white"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#123b5d] truncate">{modalPersonName}</p>
                  <p className="text-[11px] text-[#607586] truncate">
                    {[modalPersonBlock, modalPersonDistrict, modalPersonState].filter(Boolean).join(', ') ||
                      modalPerson.membershipId}
                  </p>
                </div>
              </div>

              {/* Committee Level */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#123b5d]">
                  Committee Level *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {COMMITTEE_LEVELS.map((lvl) => (
                    <button
                      key={lvl.value}
                      type="button"
                      onClick={() => setModalLevel(lvl.value)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        modalLevel === lvl.value
                          ? 'bg-[#123b5d] text-white border-[#123b5d] shadow-xs'
                          : 'bg-[#fbfdfd] text-[#38566b] border-[#dce8ec] hover:border-[#159a87]'
                      }`}
                    >
                      {LEVEL_LABELS[lvl.value]}
                    </button>
                  ))}
                </div>
                {modalLevel !== 'national' && (
                  <p className="text-[11px] text-[#607586] pt-0.5">
                    Assigned to:{' '}
                    <strong className="text-[#123b5d]">
                      {modalLevel === 'state'
                        ? modalPersonState || 'No state on profile'
                        : modalLevel === 'block'
                        ? [modalPersonBlock || 'No block on profile', modalPersonDistrict, modalPersonState]
                            .filter(Boolean)
                            .join(', ')
                        : [modalPersonDistrict, modalPersonState].filter(Boolean).join(', ') ||
                          'No district/state on profile'}
                    </strong>
                  </p>
                )}
              </div>

              {/* Designation */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#123b5d]">
                  Designation *
                </label>
                <select
                  required
                  autoFocus
                  value={modalDesignation}
                  onChange={(e) => setModalDesignation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8ec] bg-[#fbfdfd] text-sm font-semibold text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer"
                >
                  <option value="">-- Select Designation --</option>
                  {designationOptions.map((des) => (
                    <option key={des} value={des}>
                      {des}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 border-t border-[#dce8ec] flex items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setAssignModal(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={assignModal.mode === 'add' ? UserPlus : CheckCircle2}
                  disabled={saving || busyId !== null || !modalDesignation.trim()}
                >
                  {saving || busyId !== null
                    ? 'Saving...'
                    : assignModal.mode === 'add'
                    ? 'Add'
                    : 'Save'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Doctor Dossier Modal */}
      {selectedDoctor && (
        <DoctorDossierModal
          doctor={filteredDoctors.find((d) => d.id === selectedDoctor.id) || selectedDoctor}
          isOpen={Boolean(selectedDoctor)}
          onClose={() => setSelectedDoctor(null)}
          onDoctorUpdated={handleDoctorUpdated}
        />
      )}
    </div>
  );
}
