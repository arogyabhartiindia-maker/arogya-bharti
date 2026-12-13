import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Search, Users, CheckCircle2, Layers, ArrowRight, X } from 'lucide-react';
import { GEO_DATA } from '../data/geoData';
import { fetchDoctorsPage, countDoctors } from '../hooks/useDoctors';
import { useCommittees } from '../hooks/useCommittees';
import { useLanguage } from '../hooks/useLanguage';
import { CommitteeMemberCard } from '../components/CommitteeMemberCard';

export function DistrictCommitteesPage() {
  const { lang, t } = useLanguage();
  const { committeeMembers } = useCommittees();
  const [searchParams, setSearchParams] = useSearchParams();

  const stateNames = useMemo(() => Object.keys(GEO_DATA), []);
  const initialState = searchParams.get('state');
  const [selectedState, setSelectedState] = useState(
    initialState && GEO_DATA[initialState] ? initialState : 'ALL'
  );
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalDistrict, setModalDistrict] = useState(null);
  const [modalDoctors, setModalDoctors] = useState([]);
  const [loadingModalDoctors, setLoadingModalDoctors] = useState(false);
  const [districtCounts, setDistrictCounts] = useState({});

  useEffect(() => {
    const paramState = searchParams.get('state');
    if (paramState && GEO_DATA[paramState] && paramState !== selectedState) {
      setSelectedState(paramState);
      setSelectedDistrict('ALL');
    }
  }, [searchParams, selectedState]);

  // Fetch per-district verified counts only when a specific state is selected (avoids 100s of counts on ALL)
  useEffect(() => {
    if (selectedState === 'ALL' || !GEO_DATA[selectedState]) return;
    let active = true;
    const dists = Object.keys(GEO_DATA[selectedState]);
    Promise.all(
      dists.map(async (distName) => {
        const key = `${selectedState}::${distName}`;
        try {
          const cnt = await countDoctors({
            verificationStatus: 'VERIFIED',
            state: selectedState,
            district: distName,
          });
          return [key, cnt];
        } catch {
          return [key, 0];
        }
      })
    ).then((entries) => {
      if (active) {
        setDistrictCounts((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
      }
    });
    return () => {
      active = false;
    };
  }, [selectedState]);

  // Fetch verified doctors for a district ONLY when its modal is opened
  useEffect(() => {
    if (!modalDistrict) {
      setModalDoctors([]);
      return;
    }
    let active = true;
    setLoadingModalDoctors(true);
    fetchDoctorsPage({
      filters: {
        verificationStatus: 'VERIFIED',
        state: modalDistrict.stateName,
        district: modalDistrict.name,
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
  }, [modalDistrict]);

  const handleStateSelect = (stateVal) => {
    setSelectedState(stateVal);
    setSelectedDistrict('ALL');
    if (stateVal === 'ALL') {
      setSearchParams({});
    } else {
      setSearchParams({ state: stateVal });
    }
  };

  const districtsInState = useMemo(() => {
    if (selectedState === 'ALL') {
      return Array.from(
        new Set(
          stateNames.flatMap((st) => Object.keys(GEO_DATA[st] || {}))
        )
      ).sort();
    }
    const distObj = GEO_DATA[selectedState] || {};
    return Object.keys(distObj);
  }, [selectedState, stateNames]);

  const districtCommitteeMembers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return committeeMembers.filter((m) => {
      if (m.level !== 'district') return false;
      if (selectedState !== 'ALL' && m.state.toLowerCase() !== selectedState.toLowerCase()) {
        return false;
      }
      if (selectedDistrict !== 'ALL' && m.district.toLowerCase() !== selectedDistrict.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q) ||
        m.district.toLowerCase().includes(q) ||
        m.state.toLowerCase().includes(q)
      );
    });
  }, [committeeMembers, selectedState, selectedDistrict, searchQuery]);

  const groupedDistrictMembers = useMemo(() => {
    const stateMap = new Map();
    districtCommitteeMembers.forEach((member) => {
      const st = member.state || 'Other';
      const dist = member.district || 'Other';
      if (!stateMap.has(st)) {
        stateMap.set(st, new Map());
      }
      const distMap = stateMap.get(st);
      if (!distMap.has(dist)) {
        distMap.set(dist, []);
      }
      distMap.get(dist).push(member);
    });

    return Array.from(stateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([stateName, distMap]) => ({
        stateName,
        districts: Array.from(distMap.entries()).sort(([a], [b]) => a.localeCompare(b)),
      }));
  }, [districtCommitteeMembers]);

  const displayedDistricts = useMemo(() => {
    const targetStates = selectedState === 'ALL' ? stateNames : [selectedState];
    const q = searchQuery.toLowerCase().trim();
    const list = [];

    targetStates.forEach((stName) => {
      const distObj = GEO_DATA[stName] || {};
      Object.entries(distObj).forEach(([distName, blocks]) => {
        if (selectedDistrict !== 'ALL' && distName !== selectedDistrict) return;
        if (q && !distName.toLowerCase().includes(q) && !stName.toLowerCase().includes(q)) return;

        const distKey = `${stName}::${distName}`;
        const doctorCount = districtCounts[distKey];
        const distCommittee = committeeMembers.filter(
          (m) =>
            m.level === 'district' &&
            m.state.toLowerCase() === stName.toLowerCase() &&
            m.district.toLowerCase() === distName.toLowerCase()
        );
        list.push({
          stateName: stName,
          name: distName,
          blocks: Array.isArray(blocks) ? blocks : [],
          doctorCount,
          committee: distCommittee,
        });
      });
    });

    return list;
  }, [selectedState, selectedDistrict, searchQuery, districtCounts, committeeMembers, stateNames]);

  return (
    <div className="w-full">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-[#123b5d] to-[#176b87] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5" />
            <span>{t('navOrganisation')}</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mt-3">{t('navDistrictCommittees')}</h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-2 max-w-2xl">
            {t('f3d')}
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
              className="px-4 py-2 rounded-lg text-xs font-bold bg-[#159a87] text-white shadow-xs"
            >
              {t('navDistrictCommittees')}
            </Link>
            <Link
              to="/organisation/block-committees"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              {t('navBlockCommittees')}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Filter Controls */}
        <div className="bg-white rounded-2xl border border-[#dce8ec] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-4 shadow-xs">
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
              {stateNames.map((st) => (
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
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-semibold text-[#123b5d] bg-[#eef7f8] border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer"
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
              {lang === 'bn' ? 'জেলা খুঁজুন' : lang === 'hi' ? 'जिला खोजें' : 'Search District'}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#607586] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'জেলার নাম লিখুন...'
                    : lang === 'hi'
                    ? 'जिले का नाम लिखें...'
                    : 'Type district name...'
                }
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30"
              />
            </div>
          </div>
        </div>

        {/* District Committee Members (State -> District -> Members) */}
        {groupedDistrictMembers.length > 0 && (
          <div className="space-y-8">
            <div className="pb-3 border-b border-[#dce8ec] flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                  {selectedState === 'ALL' ? t('allStates') : selectedState}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#123b5d] mt-1">
                  {lang === 'bn'
                    ? 'জেলা কমিটির সদস্যবৃন্দ'
                    : lang === 'hi'
                    ? 'जिला समिति के सदस्य'
                    : 'District Committee Members'}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#eef7f8] border border-[#dce8ec] text-xs font-bold text-[#123b5d]">
                {districtCommitteeMembers.length}
              </span>
            </div>

            <div className="space-y-8">
              {groupedDistrictMembers.map(({ stateName, districts }) => (
                <div key={stateName} className="space-y-4">
                  <div className="flex items-center gap-2 border-b border-[#dce8ec]/70 pb-2">
                    <MapPin className="w-4 h-4 text-[#159a87] shrink-0" />
                    <h3 className="text-lg sm:text-xl font-black text-[#123b5d]">
                      {stateName}
                    </h3>
                  </div>

                  <div className="space-y-5 pl-0 sm:pl-3">
                    {districts.map(([distName, members]) => (
                      <div key={distName} className="space-y-2.5">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm sm:text-base font-extrabold text-[#176b87]">
                            {distName}
                          </h4>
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
        )}

        {/* Compact District Cards (click to open details pop-up) */}
        <div className="pt-6 sm:pt-8 space-y-5">
          <div className="pb-3 border-b border-[#dce8ec] flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                {selectedState === 'ALL' ? t('allStates') : selectedState}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#123b5d] mt-1">
                {lang === 'bn'
                  ? 'সকল জেলা দেখুন'
                  : lang === 'hi'
                  ? 'सभी जिले देखें'
                  : 'Explore All Districts'}
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#eef7f8] border border-[#dce8ec] text-xs font-bold text-[#123b5d]">
              {displayedDistricts.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedDistricts.map((dist) => (
              <button
                key={`${dist.stateName}-${dist.name}`}
                type="button"
                onClick={() => setModalDistrict(dist)}
                className="group text-left bg-white rounded-2xl border border-[#dce8ec] p-6 hover:border-[#159a87] hover:shadow-md transition-all flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0 group-hover:bg-[#159a87] group-hover:text-white transition-colors">
                      <MapPin className="w-5 h-5" />
                    </div>
                    {dist.doctorCount !== undefined && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#eef7f8] text-[#123b5d] text-[11px] font-bold">
                        <Users className="w-3 h-3 text-[#159a87]" />
                        {dist.doctorCount}
                      </span>
                    )}
                  </div>

                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[#159a87] mt-4">
                    {dist.stateName}
                  </span>
                  <h2 className="text-lg font-black text-[#123b5d] mt-0.5 group-hover:text-[#159a87] transition-colors">
                    {dist.name}
                  </h2>
                  <p className="text-xs text-[#607586] mt-1">
                    {dist.blocks.length}{' '}
                    {lang === 'bn' ? 'টি ব্লক' : lang === 'hi' ? 'ब्लॉक' : 'Blocks'}
                    {dist.committee.length > 0 && (
                      <>
                        {' '}• {dist.committee.length}{' '}
                        {lang === 'bn'
                          ? 'জন কমিটি সদস্য'
                          : lang === 'hi'
                          ? 'समिति सदस्य'
                          : 'Committee'}
                      </>
                    )}
                  </p>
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

      {/* District Details Pop-up Modal */}
      {modalDistrict && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalDistrict(null)}
        >
          <div
            className="bg-white rounded-3xl border border-[#dce8ec] shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-[#dce8ec] flex items-start justify-between gap-4 sticky top-0 bg-white z-10">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-[#159a87]">
                  {modalDistrict.stateName}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#123b5d] mt-0.5 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#159a87] shrink-0" />
                  <span>{modalDistrict.name}</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalDistrict(null)}
                aria-label="Close"
                className="p-2 rounded-xl text-[#607586] hover:bg-[#eef7f8] hover:text-[#123b5d] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              {/* Covered Blocks */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#607586] mb-2.5">
                  {lang === 'bn'
                    ? `অন্তর্ভুক্ত ব্লক (${modalDistrict.blocks.length})`
                    : lang === 'hi'
                    ? `संबद्ध ब्लॉक (${modalDistrict.blocks.length})`
                    : `Covered Blocks (${modalDistrict.blocks.length})`}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {modalDistrict.blocks.map((blk) => (
                    <Link
                      key={blk}
                      to={`/organisation/block-committees?state=${encodeURIComponent(
                        modalDistrict.stateName
                      )}&district=${encodeURIComponent(
                        modalDistrict.name
                      )}&block=${encodeURIComponent(blk)}`}
                      onClick={() => setModalDistrict(null)}
                      className="px-2.5 py-1 rounded-md bg-[#eef7f8] text-[#38566b] hover:bg-[#159a87] hover:text-white border border-transparent hover:border-[#159a87] text-xs font-semibold transition-colors"
                    >
                      {blk}
                    </Link>
                  ))}
                </div>
              </div>

              {/* District Committee Members */}
              {modalDistrict.committee.length > 0 && (
                <div className="pt-4 border-t border-[#dce8ec]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#123b5d] mb-3">
                    {lang === 'bn'
                      ? 'জেলা কমিটির সদস্য:'
                      : lang === 'hi'
                      ? 'जिला समिति सदस्य:'
                      : 'District Committee Members'}
                  </p>
                  <div className="space-y-4">
                    {modalDistrict.committee.map((cm) => (
                      <CommitteeMemberCard key={cm.id} member={cm} />
                    ))}
                  </div>
                </div>
              )}

              {/* Verified Practitioners in District */}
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
                    to={`/doctors?state=${encodeURIComponent(modalDistrict.stateName)}`}
                    onClick={() => setModalDistrict(null)}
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
                          onClick={() => setModalDistrict(null)}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-[#fbfdfd] border border-[#dce8ec] hover:border-[#159a87] transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <CheckCircle2 className="w-4 h-4 text-[#159a87] shrink-0" />
                            <span className="text-xs font-bold text-[#123b5d] truncate">
                              {name}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-[#607586] shrink-0 ml-2">
                            {doc.assignedBlock || doc.block || doc.specialization}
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
