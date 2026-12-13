import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Search, CheckCircle2, Layers, ArrowRight, X } from 'lucide-react';
import { GEO_DATA } from '../data/geoData';
import { fetchDoctorsPage } from '../hooks/useDoctors';
import { useCommittees } from '../hooks/useCommittees';
import { useLanguage } from '../hooks/useLanguage';
import { CommitteeMemberCard } from '../components/CommitteeMemberCard';
import { Loader } from '../components/Loader';

export function BlockCommitteesPage() {
  const { lang, t } = useLanguage();
  const { committeeMembers, loading } = useCommittees();
  const [searchParams, setSearchParams] = useSearchParams();

  const stateNames = useMemo(() => Object.keys(GEO_DATA || {}), []);
  const selectedState = searchParams.get('state') || 'ALL';
  const selectedDistrict = searchParams.get('district') || 'ALL';
  const selectedBlock = searchParams.get('block') || 'ALL';
  const [searchQuery, setSearchQuery] = useState('');

  const [modalBlock, setModalBlock] = useState(null);
  const [modalDoctors, setModalDoctors] = useState([]);
  const [loadingModalDoctors, setLoadingModalDoctors] = useState(false);

  const openBlockModal = (blk) => {
    setModalBlock(blk);
    setModalDoctors([]);
    setLoadingModalDoctors(true);
  };

  const closeBlockModal = () => {
    setModalBlock(null);
    setModalDoctors([]);
    setLoadingModalDoctors(false);
  };

  // Fetch verified practitioners for a block ONLY when its details modal is opened
  useEffect(() => {
    if (!modalBlock) return;
    let active = true;
    fetchDoctorsPage({
      filters: {
        verificationStatus: 'VERIFIED',
        state: modalBlock.stateName,
        district: modalBlock.districtName,
        block: modalBlock.name,
      },
      pageSize: 50,
    })
      .then(({ items }) => {
        if (active) setModalDoctors(items);
      })
      .catch(() => {
        if (active) setModalDoctors([]);
      })
      .finally(() => {
        if (active) setLoadingModalDoctors(false);
      });
    return () => {
      active = false;
    };
  }, [modalBlock]);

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
    const memberStates = allBlockMembers.map((m) => m.state).filter(Boolean);
    const list = [...stateNames, ...memberStates];
    if (selectedState !== 'ALL') list.push(selectedState);
    return Array.from(new Set(list)).sort();
  }, [stateNames, allBlockMembers, selectedState]);

  const districtsInState = useMemo(() => {
    const geoDists =
      selectedState !== 'ALL'
        ? Object.keys(GEO_DATA[selectedState] || {})
        : stateNames.flatMap((st) => Object.keys(GEO_DATA[st] || {}));
    const memberDists = allBlockMembers
      .filter((m) => selectedState === 'ALL' || m.state.toLowerCase() === selectedState.toLowerCase())
      .map((m) => m.district)
      .filter(Boolean);
    const list = [...geoDists, ...memberDists];
    if (selectedDistrict !== 'ALL') list.push(selectedDistrict);
    return Array.from(new Set(list)).sort();
  }, [selectedState, selectedDistrict, stateNames, allBlockMembers]);

  const blocksInScope = useMemo(() => {
    let geoBlocks;
    if (selectedState !== 'ALL' && selectedDistrict !== 'ALL') {
      geoBlocks = GEO_DATA[selectedState]?.[selectedDistrict] || [];
    } else if (selectedState !== 'ALL') {
      geoBlocks = Object.values(GEO_DATA[selectedState] || {}).flat();
    } else if (selectedDistrict !== 'ALL') {
      geoBlocks = Object.values(GEO_DATA || {}).flatMap((d) => d[selectedDistrict] || []);
    } else {
      geoBlocks = Object.values(GEO_DATA || {}).flatMap((d) => Object.values(d || {}).flat());
    }
    const memberBlocks = allBlockMembers
      .filter((m) => {
        if (selectedState !== 'ALL' && m.state.toLowerCase() !== selectedState.toLowerCase()) {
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
  }, [selectedState, selectedDistrict, selectedBlock, allBlockMembers]);

  const blockCommitteeMembers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return allBlockMembers.filter((m) => {
      if (selectedState !== 'ALL' && m.state.toLowerCase() !== selectedState.toLowerCase()) {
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
        m.state.toLowerCase().includes(q)
      );
    });
  }, [allBlockMembers, selectedState, selectedDistrict, selectedBlock, searchQuery]);

  const groupedBlockMembers = useMemo(() => {
    const stateMap = new Map();
    blockCommitteeMembers.forEach((member) => {
      const st = member.state || 'Other';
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
            blocks: Array.from(blkMap.entries()).sort(([a], [b]) => a.localeCompare(b)),
          })),
      }));
  }, [blockCommitteeMembers]);

  const displayedBlocks = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const blockEntryMap = new Map();

    const addEntry = (stName, distName, blkName) => {
      if (!stName || !distName || !blkName) return;
      if (selectedState !== 'ALL' && stName.toLowerCase() !== selectedState.toLowerCase()) return;
      if (selectedDistrict !== 'ALL' && distName.toLowerCase() !== selectedDistrict.toLowerCase()) return;
      if (selectedBlock !== 'ALL' && blkName.toLowerCase() !== selectedBlock.toLowerCase()) return;
      if (
        q &&
        !blkName.toLowerCase().includes(q) &&
        !distName.toLowerCase().includes(q) &&
        !stName.toLowerCase().includes(q)
      ) {
        return;
      }

      const key = `${stName.toLowerCase()}::${distName.toLowerCase()}::${blkName.toLowerCase()}`;
      if (!blockEntryMap.has(key)) {
        const blkCommittee = allBlockMembers.filter(
          (m) =>
            m.state.toLowerCase() === stName.toLowerCase() &&
            m.district.toLowerCase() === distName.toLowerCase() &&
            (m.block || '').toLowerCase() === blkName.toLowerCase()
        );
        blockEntryMap.set(key, {
          stateName: stName,
          districtName: distName,
          name: blkName,
          committee: blkCommittee,
        });
      }
    };

    stateNames.forEach((stName) => {
      const distObj = GEO_DATA[stName] || {};
      Object.entries(distObj).forEach(([distName, blocks]) => {
        if (!Array.isArray(blocks)) return;
        blocks.forEach((blkName) => addEntry(stName, distName, blkName));
      });
    });

    // Also include custom blocks that exist on assigned Block Committee members
    allBlockMembers.forEach((m) => addEntry(m.state, m.district, m.block));

    return Array.from(blockEntryMap.values()).sort(
      (a, b) =>
        a.stateName.localeCompare(b.stateName) ||
        a.districtName.localeCompare(b.districtName) ||
        a.name.localeCompare(b.name)
    );
  }, [stateNames, allBlockMembers, selectedState, selectedDistrict, selectedBlock, searchQuery]);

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
                  {st}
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
                {selectedState === 'ALL' ? t('allStates') : selectedState}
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
                      {stateName}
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

        {/* Compact Block Cards (click to open details pop-up) */}
        <div className="pt-6 sm:pt-8 space-y-5">
          <div className="pb-3 border-b border-[#dce8ec] flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                {selectedState === 'ALL' ? t('allStates') : selectedState}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#123b5d] mt-1">
                {lang === 'bn'
                  ? 'সকল ব্লক দেখুন'
                  : lang === 'hi'
                  ? 'सभी प्रखंड देखें'
                  : 'Explore All Blocks'}
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#eef7f8] border border-[#dce8ec] text-xs font-bold text-[#123b5d]">
              {displayedBlocks.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedBlocks.map((blk) => (
              <button
                key={`${blk.stateName}-${blk.districtName}-${blk.name}`}
                type="button"
                onClick={() => openBlockModal(blk)}
                className="group text-left bg-white rounded-2xl border border-[#dce8ec] p-6 hover:border-[#159a87] hover:shadow-md transition-all flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0 group-hover:bg-[#159a87] group-hover:text-white transition-colors">
                      <MapPin className="w-5 h-5" />
                    </div>
                    {blk.committee.length > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#eef7f8] text-[#123b5d] text-[11px] font-bold">
                        {blk.committee.length}{' '}
                        {lang === 'bn'
                          ? 'জন কমিটি সদস্য'
                          : lang === 'hi'
                          ? 'समिति सदस्य'
                          : 'Committee'}
                      </span>
                    )}
                  </div>

                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[#159a87] mt-4">
                    {blk.districtName} • {blk.stateName}
                  </span>
                  <h2 className="text-lg font-black text-[#123b5d] mt-0.5 group-hover:text-[#159a87] transition-colors">
                    {blk.name}
                  </h2>
                </div>

                <div className="mt-5 pt-4 border-t border-[#dce8ec] flex items-center justify-between text-xs font-bold text-[#159a87] w-full">
                  <span>
                    {lang === 'bn'
                      ? 'বিস্তারিত দেখুন'
                      : lang === 'hi'
                      ? 'विवरण देखें'
                      : 'View Details'}
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Block Details Pop-up Modal */}
      {modalBlock && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeBlockModal}
        >
          <div
            className="bg-white rounded-3xl border border-[#dce8ec] shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-[#dce8ec] flex items-start justify-between gap-4 sticky top-0 bg-white z-10">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-[#159a87]">
                  {modalBlock.districtName} • {modalBlock.stateName}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#123b5d] mt-0.5 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#159a87] shrink-0" />
                  <span>{modalBlock.name}</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={closeBlockModal}
                aria-label="Close"
                className="p-2 rounded-xl text-[#607586] hover:bg-[#eef7f8] hover:text-[#123b5d] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              {/* Block Committee Members */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#123b5d] mb-3">
                  {t('blockCommitteeMembers')} ({modalBlock.committee.length})
                </p>
                {modalBlock.committee.length === 0 ? (
                  <p className="text-xs text-[#607586] bg-[#fbfdfd] border border-[#dce8ec] rounded-xl p-4">
                    {t('noBlockCommitteeMembers')}
                  </p>
                ) : (
                  <div className="space-y-4">
                    {modalBlock.committee.map((cm) => (
                      <CommitteeMemberCard key={cm.id} member={cm} />
                    ))}
                  </div>
                )}
              </div>

              {/* Verified Practitioners in Block */}
              <div className="pt-4 border-t border-[#dce8ec]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#123b5d]">
                    {lang === 'bn'
                      ? `যাচাইকৃত সদস্যবৃন্দ (${modalDoctors.length})`
                      : lang === 'hi'
                      ? `सत्यापित सदस्य (${modalDoctors.length})`
                      : `Verified Practitioners (${modalDoctors.length})`}
                  </p>
                  <Link
                    to={`/doctors?state=${encodeURIComponent(modalBlock.stateName)}`}
                    onClick={closeBlockModal}
                    className="text-[11px] font-bold text-[#159a87] hover:underline"
                  >
                    {t('allDoctors')} →
                  </Link>
                </div>
                {loadingModalDoctors ? (
                  <p className="text-xs text-[#607586] bg-[#fbfdfd] border border-[#dce8ec] rounded-xl p-4">
                    Loading...
                  </p>
                ) : modalDoctors.length === 0 ? (
                  <p className="text-xs text-[#607586] bg-[#fbfdfd] border border-[#dce8ec] rounded-xl p-4">
                    {t('noDoctorsFound')}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {modalDoctors.map((doc) => {
                      const name = doc.getDisplayName ? doc.getDisplayName(lang) : doc.fullName;
                      return (
                        <Link
                          key={doc.id}
                          to={`/doctors/${doc.id}`}
                          onClick={closeBlockModal}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-[#fbfdfd] border border-[#dce8ec] hover:border-[#159a87] transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <CheckCircle2 className="w-4 h-4 text-[#159a87] shrink-0" />
                            <span className="text-xs font-bold text-[#123b5d] truncate">
                              {name}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-[#607586] shrink-0 ml-2">
                            {doc.specialization}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
