import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Search, Layers } from 'lucide-react';
import { useGeoData } from '../hooks/useGeoData';
import {
  normalizeStateName,
  isSameState,
  formatStateLabel,
  matchesStateSearch,
} from '../data/geoData';
import { useCommittees, sortCommitteeMembers } from '../hooks/useCommittees';
import { useLanguage } from '../hooks/useLanguage';
import { CommitteeMemberCard } from '../components/CommitteeMemberCard';
import { Loader } from '../components/Loader';

export function BlockCommitteesPage() {
  const { lang, t } = useLanguage();
  const { geoData, statesList } = useGeoData();
  const { committeeMembers, loading } = useCommittees();
  const [searchParams, setSearchParams] = useSearchParams();

  const stateNames = statesList;
  const rawSelectedState = searchParams.get('state') || 'ALL';
  const selectedState = rawSelectedState === 'ALL' ? 'ALL' : normalizeStateName(rawSelectedState);
  const selectedDistrict = searchParams.get('district') || 'ALL';
  const selectedBlock = searchParams.get('block') || 'ALL';
  const [searchQuery, setSearchQuery] = useState('');

  const syncParams = (st, dist, blk) => {
    const next = {};
    if (st !== 'ALL') next.state = st;
    if (dist !== 'ALL') next.district = dist;
    if (blk !== 'ALL') next.block = blk;
    setSearchParams(next);
  };

  const handleStateSelect = (val) => {
    syncParams(val, 'ALL', 'ALL');
  };

  const handleDistrictSelect = (val) => {
    syncParams(selectedState, val, 'ALL');
  };

  const handleBlockSelect = (val) => {
    syncParams(selectedState, selectedDistrict, val);
  };

  const allBlockMembers = useMemo(
    () => committeeMembers.filter((m) => m.level === 'block'),
    [committeeMembers]
  );

  const availableStates = useMemo(() => {
    const memberStates = allBlockMembers.map((m) => normalizeStateName(m.state)).filter(Boolean);
    const list = [...stateNames, ...memberStates];
    if (selectedState !== 'ALL') list.push(selectedState);
    return Array.from(new Set(list)).sort();
  }, [stateNames, allBlockMembers, selectedState]);

  const districtsInState = useMemo(() => {
    const geoDists =
      selectedState !== 'ALL'
        ? Object.keys(geoData[selectedState] || {})
        : stateNames.flatMap((st) => Object.keys(geoData[st] || {}));
    const memberDists = allBlockMembers
      .filter((m) => selectedState === 'ALL' || isSameState(m.state, selectedState))
      .map((m) => m.district)
      .filter(Boolean);
    const list = [...geoDists, ...memberDists];
    if (selectedDistrict !== 'ALL') list.push(selectedDistrict);
    return Array.from(new Set(list)).sort();
  }, [geoData, selectedState, selectedDistrict, stateNames, allBlockMembers]);

  const blocksInScope = useMemo(() => {
    let geoBlocks;
    if (selectedState !== 'ALL' && selectedDistrict !== 'ALL') {
      geoBlocks = geoData[selectedState]?.[selectedDistrict] || [];
    } else if (selectedState !== 'ALL') {
      geoBlocks = Object.values(geoData[selectedState] || {}).flat();
    } else if (selectedDistrict !== 'ALL') {
      geoBlocks = Object.values(geoData || {}).flatMap((d) => d[selectedDistrict] || []);
    } else {
      geoBlocks = Object.values(geoData || {}).flatMap((d) => Object.values(d || {}).flat());
    }
    const memberBlocks = allBlockMembers
      .filter((m) => {
        if (selectedState !== 'ALL' && !isSameState(m.state, selectedState)) {
          return false;
        }
        if (selectedDistrict !== 'ALL' && m.district.toLowerCase() !== selectedDistrict.toLowerCase()) {
          return false;
        }
        return true;
      })
      .map((m) => m.block)
      .filter(Boolean);
    const list = [...geoBlocks, ...memberBlocks];
    if (selectedBlock !== 'ALL') list.push(selectedBlock);
    return Array.from(new Set(list)).sort();
  }, [geoData, selectedState, selectedDistrict, selectedBlock, allBlockMembers]);

  const blockCommitteeMembers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return allBlockMembers.filter((m) => {
      if (selectedState !== 'ALL' && !isSameState(m.state, selectedState)) {
        return false;
      }
      if (selectedDistrict !== 'ALL' && m.district.toLowerCase() !== selectedDistrict.toLowerCase()) {
        return false;
      }
      if (selectedBlock !== 'ALL' && (m.block || '').toLowerCase() !== selectedBlock.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q) ||
        (m.block || '').toLowerCase().includes(q) ||
        m.district.toLowerCase().includes(q) ||
        matchesStateSearch(m.state, q)
      );
    });
  }, [allBlockMembers, selectedState, selectedDistrict, selectedBlock, searchQuery]);

  const groupedBlockMembers = useMemo(() => {
    const stateMap = new Map();
    blockCommitteeMembers.forEach((member) => {
      const st = normalizeStateName(member.state) || 'Other';
      const dist = member.district || 'Other';
      const blk = member.block || 'Other';
      if (!stateMap.has(st)) stateMap.set(st, new Map());
      const distMap = stateMap.get(st);
      if (!distMap.has(dist)) distMap.set(dist, new Map());
      const blkMap = distMap.get(dist);
      if (!blkMap.has(blk)) blkMap.set(blk, []);
      blkMap.get(blk).push(member);
    });

    return Array.from(stateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([stateName, distMap]) => ({
        stateName,
        districts: Array.from(distMap.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([distName, blkMap]) => ({
            distName,
            blocks: Array.from(blkMap.entries())
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([blockName, members]) => [blockName, sortCommitteeMembers(members)]),
          })),
      }));
  }, [blockCommitteeMembers]);

  return (
    <div className="w-full">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-[#123b5d] to-[#176b87] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5" />
            <span>{t('navOrganisation')}</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mt-3">{t('navBlockCommittees')}</h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-2 max-w-2xl">
            {t('blockCommitteesSub')}
          </p>

          {/* Organisation Sub-Navigation Pills */}
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              to="/organisation/national-committee"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              {t('navNationalCommittee')}
            </Link>
            <Link
              to="/organisation/state-committees"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              {t('navStateCommittees')}
            </Link>
            <Link
              to="/organisation/district-committees"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              {t('navDistrictCommittees')}
            </Link>
            <Link
              to="/organisation/block-committees"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-[#159a87] text-white shadow-xs"
            >
              {t('navBlockCommittees')}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Filter Controls */}
        <div className="bg-white rounded-2xl border border-[#dce8ec] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 shadow-xs">
          <div>
            <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
              {lang === 'bn' ? 'রাজ্য নির্বাচন করুন' : lang === 'hi' ? 'राज्य चुनें' : 'Select State'}
            </label>
            <select
              value={selectedState}
              onChange={(e) => handleStateSelect(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-semibold text-[#123b5d] bg-[#eef7f8] border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer"
            >
              <option value="ALL">{t('allStates')}</option>
              {availableStates.map((st) => (
                <option key={st} value={st}>
                  {formatStateLabel(st, lang)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
              {lang === 'bn' ? 'জেলা নির্বাচন করুন' : lang === 'hi' ? 'जिला चुनें' : 'Select District'}
            </label>
            <select
              value={selectedDistrict}
              onChange={(e) => handleDistrictSelect(e.target.value)}
              disabled={districtsInState.length === 0}
              className="w-full px-3.5 py-2.5 text-sm font-semibold text-[#123b5d] bg-[#eef7f8] border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer disabled:opacity-50"
            >
              <option value="ALL">{t('allDistricts')}</option>
              {districtsInState.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
              {lang === 'bn' ? 'ব্লক নির্বাচন করুন' : lang === 'hi' ? 'प्रखंड चुनें' : 'Select Block'}
            </label>
            <select
              value={selectedBlock}
              onChange={(e) => handleBlockSelect(e.target.value)}
              disabled={blocksInScope.length === 0}
              className="w-full px-3.5 py-2.5 text-sm font-semibold text-[#123b5d] bg-[#eef7f8] border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer disabled:opacity-50"
            >
              <option value="ALL">{t('allBlocks')}</option>
              {blocksInScope.map((blk) => (
                <option key={blk} value={blk}>
                  {blk}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
              {lang === 'bn' ? 'ব্লক বা সদস্য খুঁজুন' : lang === 'hi' ? 'प्रखंड या सदस्य खोजें' : 'Search Block / Member'}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#607586] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchMembers')}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30"
              />
            </div>
          </div>
        </div>

        {/* Block Committee Members (State -> District -> Block -> Members) */}
        <div className="space-y-8">
          <div className="pb-3 border-b border-[#dce8ec] flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                {selectedState === 'ALL' ? t('allStates') : formatStateLabel(selectedState, lang)}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#123b5d] mt-1">
                {t('blockCommitteeMembers')}
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#eef7f8] border border-[#dce8ec] text-xs font-bold text-[#123b5d]">
              {blockCommitteeMembers.length}
            </span>
          </div>

          {loading && committeeMembers.length === 0 ? (
            <Loader />
          ) : groupedBlockMembers.length === 0 ? (
            <div className="bg-[#eef7f8] border border-[#dce8ec] rounded-2xl p-8 text-center text-sm text-[#607586]">
              {t('noBlockCommitteeMembers')}
            </div>
          ) : (
            <div className="space-y-8">
              {groupedBlockMembers.map(({ stateName, districts }) => (
                <div key={stateName} className="space-y-5">
                  <div className="flex items-center gap-2 border-b border-[#dce8ec]/70 pb-2">
                    <MapPin className="w-4 h-4 text-[#159a87] shrink-0" />
                    <h3 className="text-lg sm:text-xl font-black text-[#123b5d]">
                      {formatStateLabel(stateName, lang)}
                    </h3>
                  </div>

                  <div className="space-y-6 pl-0 sm:pl-3">
                    {districts.map(({ distName, blocks }) => (
                      <div key={distName} className="space-y-4">
                        <h4 className="text-sm sm:text-base font-extrabold text-[#176b87]">
                          {distName}
                        </h4>

                        <div className="space-y-5 pl-0 sm:pl-3">
                          {blocks.map(([blockName, members]) => (
                            <div key={blockName} className="space-y-2.5">
                              <div className="flex items-center gap-2">
                                <span className="text-xs sm:text-sm font-bold text-[#123b5d]">
                                  {blockName}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-[#eef7f8] border border-[#dce8ec] text-[11px] font-bold text-[#159a87]">
                                  {members.length}
                                </span>
                              </div>

                              <div className="space-y-4 max-w-4xl mx-auto">
                                {members.map((member) => (
                                  <CommitteeMemberCard key={member.id} member={member} />
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
