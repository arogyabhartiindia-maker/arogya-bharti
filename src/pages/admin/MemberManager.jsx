import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Search,
  Users,
  UserPlus,
  UserMinus,
  Eye,
  RotateCcw,
  CheckCircle2,
  MapPin,
  Phone,
  Award,
  Save,
} from 'lucide-react';
import { useDoctors, usePaginatedDoctors, countDoctors } from '../../hooks/useDoctors';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/Button';
import { Loader } from '../../components/Loader';
import { PaginationBar } from '../../components/PaginationBar';
import { DoctorDossierModal } from './DoctorDossierModal';
import { GEO_DATA } from '../../data/geoData';

/**
 * Dedicated admin console page for assigning, updating, and removing block members.
 */
export function MemberManager() {
  const { setBlockMemberStatus } = useDoctors();
  const { currentUser, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState('MEMBERS'); // 'MEMBERS' | 'ASSIGN'
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [distFilter, setDistFilter] = useState('ALL');
  const [blockFilter, setBlockFilter] = useState('ALL');
  const [blockDrafts, setBlockDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [notification, setNotification] = useState(null);
  const [memberCounts, setMemberCounts] = useState({ members: 0, eligible: 0 });

  const filters = useMemo(
    () => ({
      verificationStatus: 'VERIFIED',
      isBlockMember: activeTab === 'MEMBERS',
      state: stateFilter,
      district: distFilter,
      block: blockFilter,
    }),
    [activeTab, stateFilter, distFilter, blockFilter]
  );

  const {
    items: displayedDoctors,
    loading,
    page,
    hasNextPage,
    hasPrevPage,
    goToNextPage,
    goToPrevPage,
    refresh,
  } = usePaginatedDoctors({
    pageSize: 24,
    filters,
    searchText: searchQuery,
    orderByField: 'createdAt',
    includeSensitiveSearch: true,
  });

  const refreshCounts = useCallback(async () => {
    try {
      const [members, eligible] = await Promise.all([
        countDoctors({ verificationStatus: 'VERIFIED', isBlockMember: true }),
        countDoctors({ verificationStatus: 'VERIFIED', isBlockMember: false }),
      ]);
      setMemberCounts({ members, eligible });
    } catch (err) {
      console.warn('Could not load member counts:', err);
    }
  }, []);

  useEffect(() => {
    refreshCounts();
  }, [refreshCounts]);

  const showToast = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const availableStates = useMemo(() => {
    const geoStates = Object.keys(GEO_DATA || {});
    const docStates = displayedDoctors.map((d) => d.state).filter(Boolean);
    return Array.from(new Set([...geoStates, ...docStates])).sort();
  }, [displayedDoctors]);

  const availableDistricts = useMemo(() => {
    if (stateFilter !== 'ALL') {
      const geoDists = GEO_DATA[stateFilter] ? Object.keys(GEO_DATA[stateFilter]) : [];
      const docDists = displayedDoctors
        .filter((d) => d.state === stateFilter)
        .map((d) => d.district)
        .filter(Boolean);
      return Array.from(new Set([...geoDists, ...docDists])).sort();
    }
    const geoDists = Object.values(GEO_DATA || {}).flatMap((distMap) => Object.keys(distMap || {}));
    const docDists = displayedDoctors.map((d) => d.district).filter(Boolean);
    return Array.from(new Set([...geoDists, ...docDists])).sort();
  }, [displayedDoctors, stateFilter]);

  const availableBlocks = useMemo(() => {
    let geoBlocks = [];
    if (stateFilter !== 'ALL' && distFilter !== 'ALL' && GEO_DATA[stateFilter]?.[distFilter]) {
      geoBlocks = GEO_DATA[stateFilter][distFilter];
    } else if (stateFilter !== 'ALL' && GEO_DATA[stateFilter]) {
      geoBlocks = Object.values(GEO_DATA[stateFilter]).flat();
    }
    const docBlocks = displayedDoctors
      .filter((d) => {
        if (stateFilter !== 'ALL' && d.state !== stateFilter) return false;
        if (distFilter !== 'ALL' && d.district !== distFilter) return false;
        return true;
      })
      .map((d) => d.assignedBlock || d.block)
      .filter(Boolean);
    return Array.from(new Set([...geoBlocks, ...docBlocks])).sort();
  }, [displayedDoctors, stateFilter, distFilter]);

  const handleStateChange = (val) => {
    setStateFilter(val);
    setDistFilter('ALL');
    setBlockFilter('ALL');
  };

  const handleDistChange = (val) => {
    setDistFilter(val);
    setBlockFilter('ALL');
  };

  const handleResetFilters = () => {
    setStateFilter('ALL');
    setDistFilter('ALL');
    setBlockFilter('ALL');
    setSearchQuery('');
  };

  const getBlockValue = (doc) =>
    blockDrafts[doc.id] !== undefined ? blockDrafts[doc.id] : doc.assignedBlock || doc.block || '';

  const handleToggleMember = async (doc, makeMember, customBlock) => {
    if (!isAdmin) {
      showToast('error', 'Only administrators can manage block membership.');
      return;
    }

    const adminEmail = currentUser?.email || 'arogyabhartiindia@gmail.com';
    const targetBlock = String(customBlock !== undefined ? customBlock : getBlockValue(doc)).trim();

    if (makeMember && !targetBlock) {
      showToast('error', 'Please enter a block name before assigning membership.');
      return;
    }

    setBusyId(doc.id);
    try {
      await setBlockMemberStatus(doc.id, makeMember, targetBlock, adminEmail, doc);
      showToast(
        'success',
        makeMember
          ? `${doc.fullName} updated as member of ${targetBlock} block.`
          : `Block membership removed for ${doc.fullName}.`
      );
      refresh();
      refreshCounts();
    } catch (err) {
      showToast('error', err.message || 'Failed to update block member status.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#dce8ec]">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#123b5d]">Block Members Manager</h1>
          <p className="text-xs sm:text-sm text-[#607586] mt-0.5">
            Assign verified practitioners as block members, update their block, or remove membership.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#eef7f8] border border-[#dce8ec] text-xs font-bold text-[#123b5d] self-start sm:self-auto">
          <Users className="w-4 h-4 text-[#159a87]" />
          <span>{memberCounts.members} Active Members</span>
        </div>
      </div>

      {/* Toast Notification */}
      {notification && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-center justify-between shadow-xs ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <span className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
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

      {/* Tabs */}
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
          <Users className="w-3.5 h-3.5" />
          <span>Active Members</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === 'MEMBERS'
                ? 'bg-white text-[#159a87]'
                : 'bg-[#d9f0eb] text-[#087865]'
            }`}
          >
            {memberCounts.members}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ASSIGN')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'ASSIGN'
              ? 'bg-[#123b5d] text-white shadow-xs'
              : 'text-[#607586] hover:bg-[#eef7f8] hover:text-[#123b5d]'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Add From Verified Doctors</span>
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
              activeTab === 'ASSIGN'
                ? 'bg-white text-[#123b5d]'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            {memberCounts.eligible}
          </span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#dce8ec] shadow-xs space-y-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#607586] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Name, Membership ID, Phone, District, Block..."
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
            onChange={(e) => handleStateChange(e.target.value)}
            className="w-full px-3 py-2 bg-[#fbfdfd] border border-[#dce8ec] rounded-xl text-xs font-semibold text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer"
          >
            <option value="ALL">All States ({availableStates.length})</option>
            {availableStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={distFilter}
            onChange={(e) => handleDistChange(e.target.value)}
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
            disabled={stateFilter === 'ALL' && distFilter === 'ALL' && blockFilter === 'ALL' && !searchQuery}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-[#123b5d] text-xs font-bold rounded-xl transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#dce8ec]">
          <Loader size="lg" text="Loading block members..." />
        </div>
      ) : displayedDoctors.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-[#dce8ec]">
          <div className="w-12 h-12 rounded-2xl bg-[#eef7f8] text-[#159a87] mx-auto flex items-center justify-center mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#123b5d]">
            {activeTab === 'MEMBERS' ? 'No block members found' : 'No verified doctors available'}
          </h3>
          <p className="text-xs text-[#607586] mt-1">
            {activeTab === 'MEMBERS'
              ? 'Switch to "Add From Verified Doctors" to assign block members.'
              : 'All verified doctors matching your filters are already block members.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayedDoctors.map((doc) => {
            const blockValue = getBlockValue(doc);
            const currentAssigned = doc.assignedBlock || doc.block || '';
            const hasBlockChanged =
              blockDrafts[doc.id] !== undefined && blockDrafts[doc.id].trim() !== currentAssigned;
            const isBusy = busyId === doc.id;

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
                        className="w-12 h-12 rounded-xl object-cover border border-[#dce8ec] shrink-0"
                        onError={(e) => {
                          e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            doc.fullName || 'Doctor'
                          )}&background=159a87&color=ffffff&size=128`;
                        }}
                      />
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-[#123b5d] truncate">{doc.fullName}</h4>
                        <span className="text-[11px] font-mono font-bold text-[#159a87] block">
                          {doc.membershipId}
                        </span>
                      </div>
                    </div>

                    {doc.isBlockMember && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#d9f0eb] text-[#087865] border border-[#159a87]/30 shrink-0">
                        Member
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs text-[#38566b] py-2.5 border-y border-[#dce8ec]/60">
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
                        {[doc.district, doc.state].filter(Boolean).join(', ') || 'N/A'}
                      </span>
                    </p>
                  </div>

                  {/* Assigned Block Input */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#607586]">
                      Assigned Block
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={blockValue}
                        onChange={(e) =>
                          setBlockDrafts((prev) => ({ ...prev, [doc.id]: e.target.value }))
                        }
                        placeholder="Enter block name..."
                        className="flex-1 px-3 py-1.5 rounded-xl border border-[#dce8ec] bg-[#fbfdfd] text-xs font-semibold text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30"
                      />
                      {doc.isBlockMember && hasBlockChanged && (
                        <Button
                          variant="primary"
                          size="xs"
                          icon={Save}
                          disabled={isBusy}
                          onClick={() => handleToggleMember(doc, true, blockValue)}
                        >
                          Save
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    icon={Eye}
                    onClick={() => setSelectedDoctor(doc)}
                    className="flex-1 justify-center text-xs"
                  >
                    Details
                  </Button>

                  {doc.isBlockMember ? (
                    <Button
                      variant="outline"
                      size="sm"
                      icon={UserMinus}
                      disabled={isBusy}
                      onClick={() => handleToggleMember(doc, false, '')}
                      className="flex-1 justify-center text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
                    >
                      {isBusy ? 'Removing...' : 'Remove'}
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      icon={UserPlus}
                      disabled={isBusy || !blockValue.trim()}
                      onClick={() => handleToggleMember(doc, true, blockValue)}
                      className="flex-1 justify-center text-xs"
                    >
                      {isBusy ? 'Adding...' : 'Make Member'}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && displayedDoctors.length > 0 && (
        <PaginationBar
          page={page}
          hasPrevPage={hasPrevPage}
          hasNextPage={hasNextPage}
          loading={loading}
          itemCount={displayedDoctors.length}
          onPrev={goToPrevPage}
          onNext={goToNextPage}
        />
      )}

      {/* Doctor Dossier Modal */}
      {selectedDoctor && (
        <DoctorDossierModal
          doctor={displayedDoctors.find((d) => d.id === selectedDoctor.id) || selectedDoctor}
          isOpen={Boolean(selectedDoctor)}
          onClose={() => setSelectedDoctor(null)}
          onToggleBlockMember={handleToggleMember}
        />
      )}
    </div>
  );
}
