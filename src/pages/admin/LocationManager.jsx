import { useState, useMemo } from 'react';
import {
  MapPin,
  Plus,
  Search,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Layers,
  Building2,
  Loader2,
} from 'lucide-react';
import { useGeoData } from '../../hooks/useGeoData';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/Button';
import { Loader } from '../../components/Loader';

export function LocationManager() {
  const {
    geoData,
    statesList,
    loading,
    saving,
    addState,
    addDistrict,
    addBlock,
    checkLocationUsage,
    removeUnusedState,
    removeUnusedDistrict,
    removeUnusedBlock,
  } = useGeoData();
  const { currentUser } = useAuth();
  const adminEmail = currentUser?.email || 'admin';

  // Add forms
  const [newStateName, setNewStateName] = useState('');
  const [distFormState, setDistFormState] = useState('');
  const [newDistName, setNewDistName] = useState('');
  const [blockFormState, setBlockFormState] = useState('');
  const [blockFormDist, setBlockFormDist] = useState('');
  const [newBlockName, setNewBlockName] = useState('');

  // Directory filters
  const [browseState, setBrowseState] = useState('ALL');
  const [browseDistrict, setBrowseDistrict] = useState('ALL');
  const [browseSearch, setBrowseSearch] = useState('');

  const [busyKey, setBusyKey] = useState('');
  const [busyMessage, setBusyMessage] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const sortedStates = useMemo(
    () => [...statesList].sort((a, b) => a.localeCompare(b)),
    [statesList]
  );

  const blockFormDistricts = useMemo(() => {
    if (!blockFormState || !geoData[blockFormState]) return [];
    return Object.keys(geoData[blockFormState]).sort((a, b) => a.localeCompare(b));
  }, [blockFormState, geoData]);

  const browseDistrictOptions = useMemo(() => {
    if (browseState === 'ALL' || !geoData[browseState]) return [];
    return Object.keys(geoData[browseState]).sort((a, b) => a.localeCompare(b));
  }, [browseState, geoData]);

  const stats = useMemo(() => {
    let districts = 0;
    let blocks = 0;
    Object.values(geoData || {}).forEach((distMap) => {
      const distKeys = Object.keys(distMap || {});
      districts += distKeys.length;
      distKeys.forEach((d) => {
        blocks += Array.isArray(distMap[d]) ? distMap[d].length : 0;
      });
    });
    return { states: statesList.length, districts, blocks };
  }, [geoData, statesList]);

  const filteredEntries = useMemo(() => {
    const q = browseSearch.toLowerCase().trim();
    const targetStates =
      browseState !== 'ALL' ? [browseState].filter((s) => geoData[s]) : sortedStates;

    return targetStates
      .map((stateName) => {
        const distMap = geoData[stateName] || {};
        const distKeys =
          browseDistrict !== 'ALL' && browseState !== 'ALL'
            ? [browseDistrict].filter((d) => distMap[d] !== undefined)
            : Object.keys(distMap).sort((a, b) => a.localeCompare(b));

        const distEntries = distKeys
          .map((distName) => {
            const blocks = Array.isArray(distMap[distName]) ? [...distMap[distName]] : [];
            const sortedBlocks = blocks.sort((a, b) => a.localeCompare(b));

            if (!q) {
              return { distName, blocks: sortedBlocks };
            }
            const stateMatches = stateName.toLowerCase().includes(q);
            const distMatches = distName.toLowerCase().includes(q);
            const matchingBlocks = sortedBlocks.filter((b) => b.toLowerCase().includes(q));
            if (stateMatches || distMatches) {
              return { distName, blocks: sortedBlocks };
            }
            if (matchingBlocks.length > 0) {
              return { distName, blocks: matchingBlocks };
            }
            return null;
          })
          .filter(Boolean);

        const stateMatches = !q || stateName.toLowerCase().includes(q);
        if ((browseDistrict === 'ALL' && stateMatches) || distEntries.length > 0) {
          return { stateName, districts: distEntries };
        }
        return null;
      })
      .filter(Boolean);
  }, [geoData, sortedStates, browseState, browseDistrict, browseSearch]);

  const handleAddState = async (e) => {
    e.preventDefault();
    setBusyKey('add-state');
    try {
      const added = newStateName.trim();
      await addState(added, adminEmail);
      showToast('success', `State "${added}" added.`);
      setDistFormState(added);
      setNewStateName('');
    } catch (err) {
      showToast('error', err.message || 'Could not add state.');
    } finally {
      setBusyKey('');
    }
  };

  const handleAddDistrict = async (e) => {
    e.preventDefault();
    setBusyKey('add-dist');
    try {
      const added = newDistName.trim();
      await addDistrict(distFormState, added, adminEmail);
      showToast('success', `District "${added}" added to ${distFormState}.`);
      setBlockFormState(distFormState);
      setBlockFormDist(added);
      setNewDistName('');
    } catch (err) {
      showToast('error', err.message || 'Could not add district.');
    } finally {
      setBusyKey('');
    }
  };

  const handleAddBlock = async (e) => {
    e.preventDefault();
    setBusyKey('add-block');
    try {
      const added = newBlockName.trim();
      await addBlock(blockFormState, blockFormDist, added, adminEmail);
      showToast('success', `Block "${added}" added to ${blockFormDist}.`);
      setNewBlockName('');
    } catch (err) {
      showToast('error', err.message || 'Could not add block.');
    } finally {
      setBusyKey('');
    }
  };

  const handleRemoveWithCheck = async ({ key, level, state, district = '', block = '' }) => {
    const label = level === 'state' ? state : level === 'district' ? district : block;
    setBusyKey(key);
    setBusyMessage(`Checking if "${label}" is used by any doctor, committee, or event...`);
    try {
      const usage = await checkLocationUsage({ level, state, district, block });
      if (usage.total > 0) {
        showToast(
          'error',
          `Cannot remove "${label}" because it is already used by ${usage.doctorCount} doctor(s), ${usage.committeeCount} committee member(s), and ${usage.eventCount} event(s).`
        );
        return;
      }

      const targetDesc =
        level === 'state'
          ? `state "${state}"`
          : level === 'district'
          ? `district "${district}" from ${state}`
          : `block "${block}" from ${district}`;
      if (!window.confirm(`"${label}" is unused. Remove ${targetDesc}?`)) {
        return;
      }

      setBusyMessage(`Removing "${label}"...`);
      if (level === 'state') {
        await removeUnusedState(state, adminEmail);
      } else if (level === 'district') {
        await removeUnusedDistrict(state, district, adminEmail);
      } else {
        await removeUnusedBlock(state, district, block, adminEmail);
      }
      showToast('success', `"${label}" removed.`);
    } catch (err) {
      showToast('error', err.message || `Could not remove "${label}".`);
    } finally {
      setBusyKey('');
      setBusyMessage('');
    }
  };

  const handleRemoveState = (stateName) =>
    handleRemoveWithCheck({
      key: `del-st-${stateName}`,
      level: 'state',
      state: stateName,
    });

  const handleRemoveDistrict = (stateName, distName) =>
    handleRemoveWithCheck({
      key: `del-dist-${stateName}-${distName}`,
      level: 'district',
      state: stateName,
      district: distName,
    });

  const handleRemoveBlock = (stateName, distName, blockName) =>
    handleRemoveWithCheck({
      key: `del-blk-${stateName}-${distName}-${blockName}`,
      level: 'block',
      state: stateName,
      district: distName,
      block: blockName,
    });

  if (loading) {
    return <Loader size="lg" text="Loading States, Districts & Blocks..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header + Summary Counts */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#dce8ec]">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#123b5d]">
            States, Districts &amp; Blocks
          </h1>
          <p className="text-xs sm:text-sm text-[#607586] mt-0.5">
            Add new states, districts, and blocks for doctor registration, committees, and events.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1.5 rounded-xl bg-white border border-[#dce8ec] text-xs font-bold text-[#123b5d]">
            {stats.states} States
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-white border border-[#dce8ec] text-xs font-bold text-[#159a87]">
            {stats.districts} Districts
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-white border border-[#dce8ec] text-xs font-bold text-[#176b87]">
            {stats.blocks} Blocks
          </span>
        </div>
      </div>

      {/* Live Firestore Check / Save Loader (always visible regardless of scroll) */}
      {(busyMessage || saving) && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-2xl border border-[#bfe4dc] bg-white text-[#123b5d] text-xs sm:text-sm flex items-center gap-2.5 shadow-xl">
          <Loader2 className="w-4 h-4 text-[#159a87] animate-spin shrink-0" />
          <span className="font-semibold">
            {busyMessage || 'Saving changes to Firestore...'}
          </span>
        </div>
      )}

      {/* Toast Notification (always visible regardless of scroll) */}
      {toast && !busyMessage && !saving && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-md p-4 rounded-2xl border text-xs sm:text-sm flex items-center justify-between gap-3 shadow-xl ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            )}
            <span className="font-semibold">{toast.message}</span>
          </div>
          <button
            onClick={() => setToast(null)}
            className="font-bold text-xs px-2 py-0.5 rounded-lg hover:bg-black/5 cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* Simple 3-Card Add Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Add State */}
        <form
          onSubmit={handleAddState}
          className="bg-white rounded-2xl border border-[#dce8ec] p-5 shadow-xs flex flex-col justify-between space-y-4"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#d9f0eb] text-[#159a87] flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-black text-[#123b5d]">Add State</h2>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#123b5d] mb-1">State Name *</label>
              <input
                type="text"
                required
                value={newStateName}
                onChange={(e) => setNewStateName(e.target.value)}
                placeholder="e.g. Telangana"
                className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-[#dce8ec] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            icon={Plus}
            disabled={saving}
            className="w-full"
          >
            {busyKey === 'add-state' ? 'Adding...' : 'Add State'}
          </Button>
        </form>

        {/* Add District */}
        <form
          onSubmit={handleAddDistrict}
          className="bg-white rounded-2xl border border-[#dce8ec] p-5 shadow-xs flex flex-col justify-between space-y-4"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#eef7f8] text-[#176b87] flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-black text-[#123b5d]">Add District</h2>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#123b5d] mb-1">State *</label>
              <select
                required
                value={distFormState}
                onChange={(e) => setDistFormState(e.target.value)}
                className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-[#dce8ec] bg-white focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30"
              >
                <option value="">Select State</option>
                {sortedStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#123b5d] mb-1">District Name *</label>
              <input
                type="text"
                required
                disabled={!distFormState}
                value={newDistName}
                onChange={(e) => setNewDistName(e.target.value)}
                placeholder="e.g. Nadia"
                className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-[#dce8ec] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 disabled:bg-slate-50"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            icon={Plus}
            disabled={saving || !distFormState}
            className="w-full"
          >
            {busyKey === 'add-dist' ? 'Adding...' : 'Add District'}
          </Button>
        </form>

        {/* Add Block */}
        <form
          onSubmit={handleAddBlock}
          className="bg-white rounded-2xl border border-[#dce8ec] p-5 shadow-xs flex flex-col justify-between space-y-4"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-black text-[#123b5d]">Add Block</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">State *</label>
                <select
                  required
                  value={blockFormState}
                  onChange={(e) => {
                    setBlockFormState(e.target.value);
                    setBlockFormDist('');
                  }}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-[#dce8ec] bg-white focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30"
                >
                  <option value="">Select State</option>
                  {sortedStates.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">District *</label>
                <select
                  required
                  disabled={!blockFormState}
                  value={blockFormDist}
                  onChange={(e) => setBlockFormDist(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-[#dce8ec] bg-white focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 disabled:bg-slate-50"
                >
                  <option value="">{blockFormState ? 'Select District' : 'Select State first'}</option>
                  {blockFormDistricts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#123b5d] mb-1">Block Name *</label>
              <input
                type="text"
                required
                disabled={!blockFormDist}
                value={newBlockName}
                onChange={(e) => setNewBlockName(e.target.value)}
                placeholder="e.g. Kalna Municipality"
                className="w-full px-3 py-2.5 text-xs sm:text-sm rounded-xl border border-[#dce8ec] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 disabled:bg-slate-50"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            icon={Plus}
            disabled={saving || !blockFormDist}
            className="w-full"
          >
            {busyKey === 'add-block' ? 'Adding...' : 'Add Block'}
          </Button>
        </form>
      </div>

      {/* All States, Districts & Blocks List */}
      <div className="bg-white rounded-2xl border border-[#dce8ec] p-5 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-[#eef3f5]">
          <div>
            <h3 className="text-base sm:text-lg font-black text-[#123b5d]">
              All States, Districts &amp; Blocks
            </h3>
            <p className="text-xs text-[#607586] mt-0.5">
              Every state, district, and block currently available on the site.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <select
              value={browseState}
              onChange={(e) => {
                setBrowseState(e.target.value);
                setBrowseDistrict('ALL');
              }}
              className="px-3 py-2 text-xs sm:text-sm font-bold rounded-xl border border-[#dce8ec] bg-[#f8fbfb] text-[#123b5d]"
            >
              <option value="ALL">All States ({stats.states})</option>
              {sortedStates.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            {browseState !== 'ALL' && (
              <select
                value={browseDistrict}
                onChange={(e) => setBrowseDistrict(e.target.value)}
                className="px-3 py-2 text-xs sm:text-sm font-bold rounded-xl border border-[#dce8ec] bg-[#f8fbfb] text-[#123b5d]"
              >
                <option value="ALL">All Districts ({browseDistrictOptions.length})</option>
                {browseDistrictOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            )}

            <div className="relative">
              <Search className="w-4 h-4 text-[#607586] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={browseSearch}
                onChange={(e) => setBrowseSearch(e.target.value)}
                placeholder="Search state, district, or block..."
                className="pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-[#dce8ec] w-full sm:w-64 focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30"
              />
            </div>
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#607586]">
            No matching states, districts, or blocks found.
          </div>
        ) : (
          <div className="space-y-5">
            {filteredEntries.map(({ stateName, districts }) => {
              const totalStateBlocks = districts.reduce((sum, d) => sum + d.blocks.length, 0);
              return (
                <div
                  key={stateName}
                  className="rounded-2xl border-2 border-[#dce8ec] overflow-hidden bg-white shadow-2xs"
                >
                  {/* State Header */}
                  <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-[#123b5d] to-[#176b87] text-white flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <MapPin className="w-4 h-4 text-[#f2b84b] shrink-0" />
                      <h4 className="font-black text-base tracking-tight">{stateName}</h4>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/15 text-white">
                        {districts.length} District{districts.length === 1 ? '' : 's'}
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#159a87] text-white">
                        {totalStateBlocks} Block{totalStateBlocks === 1 ? '' : 's'}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={saving || Boolean(busyKey)}
                      onClick={() => handleRemoveState(stateName)}
                      title="Check & remove unused state"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-white/10 hover:bg-rose-600 text-white transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {busyKey === `del-st-${stateName}` ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      <span>{busyKey === `del-st-${stateName}` ? 'Checking...' : 'Remove'}</span>
                    </button>
                  </div>

                  {/* Districts & Blocks inside State */}
                  {districts.length === 0 ? (
                    <div className="p-5 text-sm text-[#607586]">
                      No districts added in {stateName} yet.
                    </div>
                  ) : (
                    <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#f8fbfb]">
                      {districts.map(({ distName, blocks }) => (
                        <div
                          key={distName}
                          className="bg-white rounded-xl border border-[#dce8ec] p-4 shadow-2xs flex flex-col gap-3"
                        >
                          {/* District Header */}
                          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#eef3f5]">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm sm:text-base font-extrabold text-[#123b5d]">
                                {distName}
                              </span>
                              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#d9f0eb] text-[#087865]">
                                {blocks.length} Block{blocks.length === 1 ? '' : 's'}
                              </span>
                            </div>

                            <button
                              type="button"
                              disabled={saving || Boolean(busyKey)}
                              onClick={() => handleRemoveDistrict(stateName, distName)}
                              title="Check & remove unused district"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50 cursor-pointer shrink-0"
                            >
                              {busyKey === `del-dist-${stateName}-${distName}` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          {/* Visible Block Pills */}
                          {blocks.length === 0 ? (
                            <p className="text-xs text-[#607586]">No blocks added yet.</p>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              {blocks.map((blockName) => {
                                const blkKey = `del-blk-${stateName}-${distName}-${blockName}`;
                                return (
                                  <span
                                    key={blockName}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#eef7f8] border border-[#cde3e8] text-xs sm:text-sm font-semibold text-[#123b5d]"
                                  >
                                    <span>{blockName}</span>
                                    <button
                                      type="button"
                                      disabled={saving || Boolean(busyKey)}
                                      onClick={() => handleRemoveBlock(stateName, distName, blockName)}
                                      title={`Check & remove "${blockName}" if unused`}
                                      className="text-[#607586] hover:text-rose-600 font-bold leading-none pl-0.5 disabled:opacity-50 cursor-pointer inline-flex items-center"
                                    >
                                      {busyKey === blkKey ? (
                                        <Loader2 className="w-3 h-3 animate-spin text-[#159a87]" />
                                      ) : (
                                        '×'
                                      )}
                                    </button>
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
