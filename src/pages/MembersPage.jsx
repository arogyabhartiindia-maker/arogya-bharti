import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Users } from 'lucide-react';
import { usePaginatedDoctors } from '../hooks/useDoctors';
import { useLanguage } from '../hooks/useLanguage';
import { Loader } from '../components/Loader';
import { CommitteeMemberCard } from '../components/CommitteeMemberCard';
import { PaginationBar } from '../components/PaginationBar';
import { GEO_DATA } from '../data/geoData';

export function MembersPage() {
  const { lang, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState(searchParams.get('state') || 'ALL');
  const [selectedDistrict, setSelectedDistrict] = useState(searchParams.get('district') || 'ALL');
  const [selectedBlock, setSelectedBlock] = useState(searchParams.get('block') || 'ALL');

  useEffect(() => {
    const paramState = searchParams.get('state') || 'ALL';
    const paramDistrict = searchParams.get('district') || 'ALL';
    const paramBlock = searchParams.get('block') || 'ALL';
    setSelectedState(paramState);
    setSelectedDistrict(paramDistrict);
    setSelectedBlock(paramBlock);
  }, [searchParams]);

  const filters = useMemo(
    () => ({
      verificationStatus: 'VERIFIED',
      isBlockMember: true,
      state: selectedState,
      district: selectedDistrict,
      block: selectedBlock,
    }),
    [selectedState, selectedDistrict, selectedBlock]
  );

  const {
    items: filteredMembers,
    loading,
    page,
    hasNextPage,
    hasPrevPage,
    goToNextPage,
    goToPrevPage,
  } = usePaginatedDoctors({
    pageSize: 24,
    filters,
    searchText: searchQuery,
    includeSensitiveSearch: false,
  });

  const availableStates = useMemo(() => {
    const list = [
      ...Object.keys(GEO_DATA || {}),
      ...filteredMembers.map((d) => d.state).filter(Boolean),
    ];
    if (selectedState !== 'ALL') list.push(selectedState);
    return Array.from(new Set(list)).sort();
  }, [filteredMembers, selectedState]);

  const availableDistricts = useMemo(() => {
    const geoDists =
      selectedState !== 'ALL'
        ? Object.keys(GEO_DATA[selectedState] || {})
        : Object.values(GEO_DATA || {}).flatMap((distMap) => Object.keys(distMap || {}));
    const docDists = filteredMembers
      .filter((d) => selectedState === 'ALL' || d.state === selectedState)
      .map((d) => d.district)
      .filter(Boolean);
    const list = [...geoDists, ...docDists];
    if (selectedDistrict !== 'ALL') list.push(selectedDistrict);
    return Array.from(new Set(list)).sort();
  }, [filteredMembers, selectedState, selectedDistrict]);

  const availableBlocks = useMemo(() => {
    let geoBlocks = [];
    if (selectedState !== 'ALL' && selectedDistrict !== 'ALL') {
      geoBlocks = GEO_DATA[selectedState]?.[selectedDistrict] || [];
    } else if (selectedState !== 'ALL') {
      geoBlocks = Object.values(GEO_DATA[selectedState] || {}).flat();
    } else if (selectedDistrict !== 'ALL') {
      geoBlocks = Object.values(GEO_DATA || {}).flatMap((d) => d[selectedDistrict] || []);
    }
    const docBlocks = filteredMembers
      .filter((d) => {
        if (selectedState !== 'ALL' && d.state !== selectedState) return false;
        if (selectedDistrict !== 'ALL' && d.district !== selectedDistrict) return false;
        return true;
      })
      .map((d) => d.assignedBlock)
      .filter(Boolean);
    const list = [...geoBlocks, ...docBlocks];
    if (selectedBlock !== 'ALL') list.push(selectedBlock);
    return Array.from(new Set(list)).sort();
  }, [filteredMembers, selectedState, selectedDistrict, selectedBlock]);

  // Group filtered members by State -> District -> Block
  const groupedMembers = useMemo(() => {
    const stateMap = new Map();
    filteredMembers.forEach((doc) => {
      const st = doc.state || 'Other';
      const dist = doc.district || 'Other';
      const blk = doc.assignedBlock || doc.block || 'Other';
      if (!stateMap.has(st)) stateMap.set(st, new Map());
      const distMap = stateMap.get(st);
      if (!distMap.has(dist)) distMap.set(dist, new Map());
      const blkMap = distMap.get(dist);
      if (!blkMap.has(blk)) blkMap.set(blk, []);
      blkMap.get(blk).push(doc);
    });

    return Array.from(stateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([stateName, distMap]) => ({
        stateName,
        districts: Array.from(distMap.entries())
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([distName, blkMap]) => ({
            distName,
            blocks: Array.from(blkMap.entries()).sort(([a], [b]) => a.localeCompare(b)),
          })),
      }));
  }, [filteredMembers]);

  const syncParams = (st, dist, blk) => {
    const next = {};
    if (st !== 'ALL') next.state = st;
    if (dist !== 'ALL') next.district = dist;
    if (blk !== 'ALL') next.block = blk;
    setSearchParams(next);
  };

  const handleStateChange = (val) => {
    setSelectedState(val);
    setSelectedDistrict('ALL');
    setSelectedBlock('ALL');
    syncParams(val, 'ALL', 'ALL');
  };

  const handleDistrictChange = (val) => {
    setSelectedDistrict(val);
    setSelectedBlock('ALL');
    syncParams(selectedState, val, 'ALL');
  };

  const handleBlockChange = (val) => {
    setSelectedBlock(val);
    syncParams(selectedState, selectedDistrict, val);
  };

  return (
    <div className="w-full">
      {/* Header Banner (Matching Committee Pages) */}
      <section className="bg-gradient-to-br from-[#123b5d] to-[#176b87] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            <Users className="w-3.5 h-3.5" />
            <span>{t('navOrganisation')}</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mt-3">{t('blockMembersTitle')}</h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-2 max-w-2xl">
            {t('blockMembersSub')}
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
              to="/members"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-[#159a87] text-white shadow-xs"
            >
              {t('navBlockMembers')}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Filters */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#dce8ec] shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#607586] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={t('searchMembers')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-[#dce8ec] bg-[#fbfdfd] text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
            />
          </div>

          <select
            value={selectedState}
            onChange={(e) => handleStateChange(e.target.value)}
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#dce8ec] bg-[#eef7f8] text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer"
          >
            <option value="ALL">{t('allStates')}</option>
            {availableStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={selectedDistrict}
            onChange={(e) => handleDistrictChange(e.target.value)}
            disabled={availableDistricts.length === 0}
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#dce8ec] bg-[#eef7f8] text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer disabled:opacity-50"
          >
            <option value="ALL">{t('allDistricts')}</option>
            {availableDistricts.map((dist) => (
              <option key={dist} value={dist}>
                {dist}
              </option>
            ))}
          </select>

          <select
            value={selectedBlock}
            onChange={(e) => handleBlockChange(e.target.value)}
            disabled={availableBlocks.length === 0}
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#dce8ec] bg-[#eef7f8] text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer disabled:opacity-50"
          >
            <option value="ALL">{t('allBlocks')}</option>
            {availableBlocks.map((blk) => (
              <option key={blk} value={blk}>
                {blk}
              </option>
            ))}
          </select>
        </div>

        {/* Grouped Members List (State -> District -> Block -> Members) */}
        {loading ? (
          <Loader size="lg" />
        ) : filteredMembers.length === 0 ? (
          <div className="text-center py-14 px-4 bg-white rounded-3xl border border-[#dce8ec] text-[#607586]">
            <Users className="w-10 h-10 mx-auto text-[#159a87]/50 mb-2" />
            <p className="text-sm font-semibold text-[#123b5d]">{t('noMembersFound')}</p>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="pb-3 border-b border-[#dce8ec] flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                  {t('members')}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#123b5d] mt-1">
                  {t('blockMembersTitle')}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#eef7f8] border border-[#dce8ec] text-xs font-bold text-[#123b5d]">
                {filteredMembers.length}
              </span>
            </div>

            <div className="space-y-8">
              {groupedMembers.map(({ stateName, districts }) => (
                <div key={stateName} className="space-y-5">
                  <div className="flex items-center gap-2 border-b border-[#dce8ec]/70 pb-2">
                    <MapPin className="w-4 h-4 text-[#159a87] shrink-0" />
                    <h3 className="text-lg sm:text-xl font-black text-[#123b5d]">
                      {stateName}
                    </h3>
                  </div>

                  <div className="space-y-6 pl-0 sm:pl-3">
                    {districts.map(({ distName, blocks }) => (
                      <div key={distName} className="space-y-4">
                        <h4 className="text-sm sm:text-base font-extrabold text-[#176b87]">
                          {distName}
                        </h4>

                        <div className="space-y-4 pl-0 sm:pl-3">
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
                                {members.map((doc) => {
                                  const displayName = doc.getDisplayName
                                    ? doc.getDisplayName(lang)
                                    : doc.displayName;
                                  const address = doc.getFormattedPermanentAddress
                                    ? doc.getFormattedPermanentAddress(lang)
                                    : doc.formattedPermanentAddress;
                                  return (
                                    <CommitteeMemberCard
                                      key={doc.id}
                                      member={{
                                        doctorId: doc.id,
                                        name: displayName,
                                        designation: `${blockName} ${t('blockMemberBadge')}`.trim(),
                                        photo: doc.photo,
                                        phone: doc.phone,
                                        email: doc.email,
                                        address,
                                      }}
                                    />
                                  );
                                })}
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

            <PaginationBar
              page={page}
              hasPrevPage={hasPrevPage}
              hasNextPage={hasNextPage}
              loading={loading}
              itemCount={filteredMembers.length}
              onPrev={goToPrevPage}
              onNext={goToNextPage}
            />
          </div>
        )}
      </section>
    </div>
  );
}
