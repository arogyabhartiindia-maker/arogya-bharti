import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  Trash2,
  CreditCard,
  UserCheck,
  Clock,
  RotateCcw,
  Printer,
  Pencil,
} from 'lucide-react';
import {
  useDoctors,
  usePaginatedDoctors,
  fetchDoctorsPage,
  countDoctors,
} from '../../hooks/useDoctors';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/Button';
import { Loader } from '../../components/Loader';
import { PaginationBar } from '../../components/PaginationBar';
import { DoctorDossierModal } from './DoctorDossierModal';
import { DoctorEditModal } from './DoctorEditModal';
import { DoctorIdCard } from '../../components/DoctorIdCard';
import { useGeoData } from '../../hooks/useGeoData';
import { normalizeStateName, isSameState } from '../../data/geoData';

export function DoctorVerification() {
  const { geoData } = useGeoData();
  const { verifyDoctor, rejectDoctor, deleteDoctor } = useDoctors();
  const { currentUser, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState('PENDING'); // 'PENDING' | 'VERIFIED' | 'REJECTED' | 'ALL'
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [distFilter, setDistFilter] = useState('ALL');
  const [blockFilter, setBlockFilter] = useState('ALL');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [printingRoster, setPrintingRoster] = useState(false);
  const [rosterDoctors, setRosterDoctors] = useState([]);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [printingSingleDoctor, setPrintingSingleDoctor] = useState(null);
  const [successBanner, setSuccessBanner] = useState('');
  const [counts, setCounts] = useState({ all: 0, pending: 0, verified: 0, rejected: 0 });

  const filters = useMemo(
    () => ({
      verificationStatus: activeTab === 'ALL' ? null : activeTab,
      state: stateFilter,
      district: distFilter,
      block: blockFilter,
    }),
    [activeTab, stateFilter, distFilter, blockFilter]
  );

  const {
    items: filteredDoctors,
    loading,
    page,
    hasNextPage,
    hasPrevPage,
    goToNextPage,
    goToPrevPage,
    refresh,
    updateItemLocally,
  } = usePaginatedDoctors({
    pageSize: 24,
    filters,
    searchText: searchQuery,
    includeSensitiveSearch: true,
  });

  const refreshCounts = useCallback(async () => {
    try {
      const [all, pending, verified, rejected] = await Promise.all([
        countDoctors({}),
        countDoctors({ verificationStatus: 'PENDING' }),
        countDoctors({ verificationStatus: 'VERIFIED' }),
        countDoctors({ verificationStatus: 'REJECTED' }),
      ]);
      setCounts({ all, pending, verified, rejected });
    } catch (err) {
      console.warn('Could not load verification counts:', err);
    }
  }, []);

  useEffect(() => {
    refreshCounts();
  }, [refreshCounts]);

  const showNotification = (msg) => {
    setSuccessBanner(msg);
    setTimeout(() => setSuccessBanner(''), 4000);
  };

  const handleVerify = async (doctorId) => {
    const adminEmail = currentUser?.email || 'arogyabhartiindia@gmail.com';
    await verifyDoctor(doctorId, adminEmail);
    showNotification('Doctor profile has been verified and published to the directory.');
    refresh();
    refreshCounts();
  };

  const handleReject = async (doctorId, reason) => {
    const adminEmail = currentUser?.email || 'arogyabhartiindia@gmail.com';
    await rejectDoctor(doctorId, reason, adminEmail);
    showNotification('Doctor status marked as REJECTED with feedback recorded.');
    refresh();
    refreshCounts();
  };

  const handleDelete = async (doctorId, name) => {
    if (window.confirm(`Are you sure you want to completely remove ${name}? This action cannot be undone.`)) {
      const target = filteredDoctors.find((d) => d.id === doctorId);
      await deleteDoctor(doctorId, target?.avatarUrl ?? null);
      showNotification('Doctor record was deleted.');
      refresh();
      refreshCounts();
    }
  };

  const handleDoctorUpdated = (updatedDoctor, syncedCommitteesCount = 0) => {
    updateItemLocally(updatedDoctor.id, updatedDoctor);
    setSelectedDoctor((prev) => (prev && prev.id === updatedDoctor.id ? updatedDoctor : prev));
    setPrintingSingleDoctor((prev) =>
      prev && prev.id === updatedDoctor.id ? updatedDoctor : prev
    );
    showNotification(
      syncedCommitteesCount > 0
        ? `Doctor profile updated and synced with ${syncedCommitteesCount} committee ${syncedCommitteesCount === 1 ? 'entry' : 'entries'}.`
        : 'Doctor profile updated successfully.'
    );
    if (stateFilter !== 'ALL' || distFilter !== 'ALL' || blockFilter !== 'ALL' || searchQuery) {
      refresh();
    }
  };

  const handlePrintRoster = async () => {
    if (activeTab !== 'VERIFIED') {
      alert('Printing doctor contacts roster is only available for the Verified Doctors tab.');
      return;
    }
    setLoadingRoster(true);
    try {
      const { items } = await fetchDoctorsPage({
        filters: {
          verificationStatus: 'VERIFIED',
          state: stateFilter,
          district: distFilter,
          block: blockFilter,
        },
        pageSize: 500,
      });
      setRosterDoctors(items);
      setPrintingRoster(true);
      setTimeout(() => {
        window.print();
        setTimeout(() => setPrintingRoster(false), 500);
      }, 150);
    } catch (err) {
      alert(err.message || 'Failed to prepare contacts roster.');
    } finally {
      setLoadingRoster(false);
    }
  };

  const handlePrintSingleDoctor = (doc) => {
    if (!doc?.isVerified && doc?.verificationStatus !== 'VERIFIED') {
      alert('Only verified doctors can have their ID card printed.');
      return;
    }
    setPrintingSingleDoctor(doc);
    setTimeout(() => {
      window.print();
      setTimeout(() => setPrintingSingleDoctor(null), 500);
    }, 150);
  };

  // Available States from dynamic geoData + loaded page
  const availableStates = useMemo(() => {
    const geoStates = Object.keys(geoData || {});
    const docStates = filteredDoctors.map((d) => normalizeStateName(d.state)).filter(Boolean);
    return Array.from(new Set([...geoStates, ...docStates])).sort();
  }, [geoData, filteredDoctors]);

  // Available Districts based on selected state
  const availableDistricts = useMemo(() => {
    if (stateFilter !== 'ALL') {
      const geoDists = geoData[stateFilter] ? Object.keys(geoData[stateFilter]) : [];
      const docDists = filteredDoctors
        .filter((d) => isSameState(d.state, stateFilter))
        .map((d) => d.district)
        .filter(Boolean);
      return Array.from(new Set([...geoDists, ...docDists])).sort();
    }
    const geoDists = Object.values(geoData || {}).flatMap((distMap) => Object.keys(distMap || {}));
    const docDists = filteredDoctors.map((d) => d.district).filter(Boolean);
    return Array.from(new Set([...geoDists, ...docDists])).sort();
  }, [geoData, filteredDoctors, stateFilter]);

  // Available Blocks based on selected state & district
  const availableBlocks = useMemo(() => {
    let geoBlocks = [];
    if (stateFilter !== 'ALL' && distFilter !== 'ALL' && geoData[stateFilter]?.[distFilter]) {
      geoBlocks = geoData[stateFilter][distFilter];
    } else if (stateFilter !== 'ALL' && geoData[stateFilter]) {
      geoBlocks = Object.values(geoData[stateFilter]).flat();
    }
    const docBlocks = filteredDoctors
      .filter((d) => {
        if (stateFilter !== 'ALL' && !isSameState(d.state, stateFilter)) return false;
        if (distFilter !== 'ALL' && d.district !== distFilter) return false;
        return true;
      })
      .map((d) => d.block)
      .filter(Boolean);
    return Array.from(new Set([...geoBlocks, ...docBlocks])).sort();
  }, [geoData, filteredDoctors, stateFilter, distFilter]);

  // Filter change handlers with cascading resets
  const handleStateChange = (newState) => {
    setStateFilter(newState);
    setDistFilter('ALL');
    setBlockFilter('ALL');
  };

  const handleDistChange = (newDist) => {
    setDistFilter(newDist);
    setBlockFilter('ALL');
  };

  const handleResetFilters = () => {
    setStateFilter('ALL');
    setDistFilter('ALL');
    setBlockFilter('ALL');
    setSearchQuery('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#dce8ec]">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#123b5d]">Doctor Verification Desk</h1>
          <p className="text-xs sm:text-sm text-[#607586] mt-0.5">
            Review registered practitioner credentials, verify membership fee UTR, and activate profiles.
          </p>
        </div>

        {activeTab === 'VERIFIED' && (
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={Printer}
              onClick={handlePrintRoster}
              disabled={loadingRoster || counts.verified === 0}
              className="shadow-xs font-bold whitespace-nowrap"
            >
              {loadingRoster ? 'Preparing Roster...' : 'Print Doctor Contacts'}
            </Button>
          </div>
        )}
      </div>

      {/* Success Notification Alert */}
      {successBanner && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center justify-between shadow-xs animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successBanner}</span>
          </div>
          <button onClick={() => setSuccessBanner('')} className="text-emerald-700 hover:text-emerald-900 font-bold text-xs">
            ✕
          </button>
        </div>
      )}

      {/* Horizontal Tabs with clean compact labels */}
      <div className="flex items-center gap-1.5 sm:gap-2 border-b border-[#dce8ec] pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('PENDING')}
          className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${activeTab === 'PENDING'
            ? 'bg-amber-500 text-white shadow-xs'
            : 'text-[#607586] hover:bg-[#eef7f8] hover:text-[#123b5d]'
            }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Pending</span>
          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'PENDING' ? 'bg-white text-amber-600' : 'bg-amber-100 text-amber-800'}`}>
            {counts.pending}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('VERIFIED')}
          className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${activeTab === 'VERIFIED'
            ? 'bg-emerald-600 text-white shadow-xs'
            : 'text-[#607586] hover:bg-[#eef7f8] hover:text-[#123b5d]'
            }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Verified</span>
          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'VERIFIED' ? 'bg-white text-emerald-700' : 'bg-emerald-100 text-emerald-800'}`}>
            {counts.verified}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('REJECTED')}
          className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${activeTab === 'REJECTED'
            ? 'bg-rose-600 text-white shadow-xs'
            : 'text-[#607586] hover:bg-[#eef7f8] hover:text-[#123b5d]'
            }`}
        >
          <XCircle className="w-3.5 h-3.5" />
          <span>Rejected</span>
          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'REJECTED' ? 'bg-white text-rose-700' : 'bg-rose-100 text-rose-800'}`}>
            {counts.rejected}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('ALL')}
          className={`flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${activeTab === 'ALL'
            ? 'bg-[#123b5d] text-white shadow-xs'
            : 'text-[#607586] hover:bg-[#eef7f8] hover:text-[#123b5d]'
            }`}
        >
          <span>All</span>
          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'ALL' ? 'bg-white text-[#123b5d]' : 'bg-slate-200 text-slate-700'}`}>
            {counts.all}
          </span>
        </button>
      </div>

      {/* Filter and Search Bar: State, District, Block & Search */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#dce8ec] shadow-xs space-y-3.5">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#607586] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Doctor Name, Membership ID, Phone, UTR No, District, Block..."
            className="w-full pl-10 pr-10 py-2.5 bg-[#fbfdfd] border border-[#dce8ec] rounded-xl text-xs text-[#123b5d] placeholder:text-[#607586]/70 focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 shadow-2xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs p-1"
            >
              ✕
            </button>
          )}
        </div>

        {/* State, District, Block Dropdown Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {/* State Filter */}
          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#607586]">
              State
            </label>
            <select
              value={stateFilter}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full px-3 py-2 bg-[#fbfdfd] border border-[#dce8ec] rounded-xl text-xs font-semibold text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 shadow-2xs cursor-pointer"
            >
              <option value="ALL">All States ({availableStates.length})</option>
              {availableStates.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* District Filter */}
          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#607586]">
              District
            </label>
            <select
              value={distFilter}
              onChange={(e) => handleDistChange(e.target.value)}
              disabled={availableDistricts.length === 0}
              className="w-full px-3 py-2 bg-[#fbfdfd] border border-[#dce8ec] rounded-xl text-xs font-semibold text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="ALL">
                {stateFilter === 'ALL' ? 'All Districts' : `All Districts in ${stateFilter}`}
              </option>
              {availableDistricts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Block Filter */}
          <div className="space-y-1">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#607586]">
              Block / Tehsil
            </label>
            <select
              value={blockFilter}
              onChange={(e) => setBlockFilter(e.target.value)}
              disabled={availableBlocks.length === 0}
              className="w-full px-3 py-2 bg-[#fbfdfd] border border-[#dce8ec] rounded-xl text-xs font-semibold text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 shadow-2xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="ALL">
                {distFilter === 'ALL' ? 'All Blocks' : `All Blocks in ${distFilter}`}
              </option>
              {availableBlocks.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Reset Filters Action */}
          <div className="space-y-1 flex flex-col justify-end">
            <button
              onClick={handleResetFilters}
              disabled={stateFilter === 'ALL' && distFilter === 'ALL' && blockFilter === 'ALL' && !searchQuery}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-[#123b5d] text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed h-[37px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>

        {/* Active Filters Chips Bar */}
        {(stateFilter !== 'ALL' || distFilter !== 'ALL' || blockFilter !== 'ALL' || searchQuery) && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#dce8ec]/70 text-[11px]">
            <span className="text-[#607586] font-semibold">Active Filters:</span>
            {stateFilter !== 'ALL' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#eef7f8] text-[#159a87] font-bold border border-[#159a87]/30">
                State: {stateFilter}
                <button
                  type="button"
                  onClick={() => handleStateChange('ALL')}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Remove State filter"
                >
                  ✕
                </button>
              </span>
            )}
            {distFilter !== 'ALL' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#eef7f8] text-[#159a87] font-bold border border-[#159a87]/30">
                District: {distFilter}
                <button
                  type="button"
                  onClick={() => handleDistChange('ALL')}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Remove District filter"
                >
                  ✕
                </button>
              </span>
            )}
            {blockFilter !== 'ALL' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#eef7f8] text-[#159a87] font-bold border border-[#159a87]/30">
                Block: {blockFilter}
                <button
                  type="button"
                  onClick={() => setBlockFilter('ALL')}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Remove Block filter"
                >
                  ✕
                </button>
              </span>
            )}
            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-[#123b5d] font-bold border border-slate-200">
                Query: "{searchQuery}"
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="hover:text-rose-600 cursor-pointer"
                  title="Clear search query"
                >
                  ✕
                </button>
              </span>
            )}
            <div className="ml-auto flex items-center gap-3">
              <span className="text-[#607586] font-medium hidden sm:inline">
                Showing {filteredDoctors.length} on page {page}
              </span>
              {activeTab === 'VERIFIED' && (
                <button
                  type="button"
                  onClick={handlePrintRoster}
                  disabled={loadingRoster || counts.verified === 0}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-[#159a87] text-[#159a87] hover:bg-[#eef7f8] rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{loadingRoster ? 'Preparing...' : 'Print Contact List'}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Doctor Cards / Table Grid */}
      {loading ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#dce8ec]">
          <Loader size="lg" text="Loading practitioner applications..." />
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-[#dce8ec]">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center mb-3">
            <UserCheck className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#123b5d]">No doctors found in this category</h3>
          <p className="text-xs text-[#607586] mt-1">
            {activeTab === 'PENDING'
              ? 'Great news! All doctor registrations have been reviewed.'
              : 'Try modifying your search keywords or state filters.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredDoctors.map((doc) => {
            const isPending = doc.verificationStatus === 'PENDING';
            const isVerified = doc.verificationStatus === 'VERIFIED';
            const isRejected = doc.verificationStatus === 'REJECTED';

            return (
              <div
                key={doc.id}
                className="bg-white rounded-2xl border border-[#dce8ec] p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  {/* Card Top: Avatar, Name, Status Badge */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={doc.photo}
                        alt={doc.fullName}
                        className="w-12 h-12 rounded-xl object-cover border border-[#dce8ec] shadow-xs"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-[#123b5d] line-clamp-1">{doc.fullName}</h4>
                        <span className="text-[11px] font-mono font-bold text-[#159a87] block">
                          {doc.membershipId}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${isVerified
                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                        : isRejected
                          ? 'bg-rose-100 text-rose-700 border border-rose-300'
                          : 'bg-amber-100 text-amber-700 border border-amber-300'
                        }`}
                    >
                      {doc.verificationStatus || 'PENDING'}
                    </span>
                  </div>

                  {/* Quick Meta */}
                  <div className="space-y-1.5 text-xs text-[#38566b] py-2 border-y border-[#dce8ec]/60 mb-3">
                    <p className="truncate">
                      <strong className="text-[#123b5d]">Degree:</strong> {doc.lastQualification || 'General'} ({doc.experienceYears ? (/^\d+$/.test(String(doc.experienceYears).trim()) ? `${doc.experienceYears} yrs` : doc.experienceYears) : 'N/A'})
                    </p>
                    <p className="truncate">
                      <strong className="text-[#123b5d]">Phone:</strong> {doc.phone || 'N/A'}
                    </p>
                    <p className="truncate">
                      <strong className="text-[#123b5d]">Location:</strong> {[doc.block, doc.district, doc.state].filter(Boolean).join(', ')}
                    </p>
                    <div className="p-2 rounded-xl bg-amber-50/70 border border-amber-200/60 flex items-center justify-between text-[11px]">
                      <span className="text-amber-900 font-semibold flex items-center gap-1">
                        <CreditCard className="w-3.5 h-3.5 text-amber-700" />
                        UTR:
                      </span>
                      <span className="font-mono font-bold text-[#123b5d]">
                        {doc.paymentDetails?.utrNo || 'Submitted'}
                      </span>
                    </div>

                    {isRejected && doc.rejectionReason && (
                      <p className="text-[11px] text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200 line-clamp-2">
                        <strong>Reason:</strong> {doc.rejectionReason}
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Eye}
                    onClick={() => setSelectedDoctor(doc)}
                    className="flex-1 min-w-[120px] justify-center text-xs"
                  >
                    View Details
                  </Button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setEditingDoctor(doc)}
                        title="Edit Doctor Profile"
                        className="p-1.5 sm:p-2 text-[#123b5d] hover:text-[#159a87] rounded-lg hover:bg-[#eef7f8] transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}

                    {isVerified && (
                      <Button
                        variant="outline"
                        size="sm"
                        icon={Printer}
                        onClick={() => handlePrintSingleDoctor(doc)}
                        title="Print Doctor's Card"
                        className="px-2.5 text-xs text-[#159a87] border-[#159a87]/30 hover:bg-[#eef7f8]"
                      >
                        <span className="hidden xl:inline">Print Card</span>
                      </Button>
                    )}

                    {isPending && (
                      <Button
                        variant="primary"
                        size="sm"
                        icon={CheckCircle2}
                        onClick={() => handleVerify(doc.id)}
                        className="px-2.5 sm:px-3 text-xs"
                        title="Verify Doctor"
                      >
                        Approve
                      </Button>
                    )}

                    <button
                      onClick={() => handleDelete(doc.id, doc.fullName)}
                      title="Delete record"
                      className="p-1.5 sm:p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && filteredDoctors.length > 0 && (
        <PaginationBar
          page={page}
          hasPrevPage={hasPrevPage}
          hasNextPage={hasNextPage}
          loading={loading}
          itemCount={filteredDoctors.length}
          onPrev={goToPrevPage}
          onNext={goToNextPage}
        />
      )}

      {/* Review Dossier Modal */}
      {selectedDoctor && (
        <DoctorDossierModal
          doctor={filteredDoctors.find((d) => d.id === selectedDoctor.id) || selectedDoctor}
          isOpen={Boolean(selectedDoctor)}
          onClose={() => setSelectedDoctor(null)}
          onVerify={handleVerify}
          onReject={handleReject}
          onDoctorUpdated={handleDoctorUpdated}
        />
      )}

      {/* Admin-only Edit Doctor Modal */}
      {isAdmin && (
        <DoctorEditModal
          doctor={editingDoctor}
          isOpen={Boolean(editingDoctor)}
          onClose={() => setEditingDoctor(null)}
          onSaved={handleDoctorUpdated}
        />
      )}

      {/* Printable Single Doctor Card (When triggered from card - Verified Doctors ONLY) */}
      {printingSingleDoctor && (printingSingleDoctor.isVerified || printingSingleDoctor.verificationStatus === 'VERIFIED') && (
        <div className="doctor-card-print-container atm-card-print-container">
          <DoctorIdCard doctor={printingSingleDoctor} />
        </div>
      )}

      {/* Printable Filtered Doctors Contact List (Vertical 2-Part Split - Verified Doctors Tab ONLY) */}
      {printingRoster && activeTab === 'VERIFIED' && (
        <div id="printable-doctor-roster" className="hidden print:block">
          {/* Header with Organization Name, Location (State, Dist, Block) & Print Date */}
          <div className="border-b-2 border-[#123b5d] pb-2.5 mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="Arogya Bharti Gramin Swasthya Parishebak Logo"
                className="w-7 h-7 object-contain shrink-0"
              />
              <div>
                <h1 className="text-sm font-black text-[#123b5d] uppercase tracking-wide leading-none">
                  Arogya Bharti Gramin Swasthya Parishebak
                </h1>
                <div className="text-[10px] font-semibold text-slate-700 mt-1 flex items-center gap-2">
                  <span><strong>State:</strong> {stateFilter !== 'ALL' ? stateFilter : 'All'}</span>
                  <span>•</span>
                  <span><strong>Dist:</strong> {distFilter !== 'ALL' ? distFilter : 'All'}</span>
                  <span>•</span>
                  <span><strong>Block:</strong> {blockFilter !== 'ALL' ? blockFilter : 'All'}</span>
                </div>
              </div>
            </div>

            <div className="text-right text-[10px] text-slate-700 space-y-0.5">
              <div>
                <span className="font-bold text-slate-800">Print Date: </span>
                <span className="font-semibold">{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
              </div>
              <div className="font-black text-[#123b5d]">
                Total Doctors: {rosterDoctors.length}
              </div>
            </div>
          </div>

          {/* 2-Part Vertical Split Doctor List (Without address, blood group, or id) */}
          <div
            className="roster-split-container w-full"
            style={{
              columnCount: 2,
              columnGap: '12mm',
              columnRule: '1px solid #cbd5e1',
            }}
          >
            {rosterDoctors.map((doc, idx) => (
              <div
                key={doc.id || idx}
                className="roster-item py-1.5 px-1 border-b border-slate-200 flex items-center justify-between text-xs"
                style={{
                  breakInside: 'avoid',
                  pageBreakInside: 'avoid',
                }}
              >
                <div className="min-w-0 pr-2">
                  <div className="font-bold text-slate-900 leading-tight truncate text-xs">
                    {idx + 1}. {doc.displayName || doc.fullName}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 font-mono mt-0.5">
                    {doc.phone || 'N/A'}
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded text-[8.5px] font-black uppercase tracking-wider shrink-0 border ${
                    doc.verificationStatus === 'VERIFIED'
                      ? 'border-emerald-600 text-emerald-800 bg-emerald-50'
                      : doc.verificationStatus === 'REJECTED'
                        ? 'border-rose-600 text-rose-800 bg-rose-50'
                        : 'border-amber-600 text-amber-800 bg-amber-50'
                  }`}
                >
                  {doc.verificationStatus || 'PENDING'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
