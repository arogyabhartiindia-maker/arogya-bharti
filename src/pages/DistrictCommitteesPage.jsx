import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Search, Users, CheckCircle2, Layers } from 'lucide-react';
import { GEO_DATA } from '../data/geoData';
import { useDoctors } from '../hooks/useDoctors';
import { useLanguage } from '../hooks/useLanguage';

export function DistrictCommitteesPage() {
  const { lang, t } = useLanguage();
  const { doctors } = useDoctors();
  const [searchParams, setSearchParams] = useSearchParams();

  const stateNames = useMemo(() => Object.keys(GEO_DATA), []);
  const initialState = searchParams.get('state');
  const [selectedState, setSelectedState] = useState(
    initialState && GEO_DATA[initialState] ? initialState : stateNames[0] || 'West Bengal'
  );
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const paramState = searchParams.get('state');
    if (paramState && GEO_DATA[paramState] && paramState !== selectedState) {
      setSelectedState(paramState);
      setSelectedDistrict('ALL');
    }
  }, [searchParams, selectedState]);

  const handleStateSelect = (stateVal) => {
    setSelectedState(stateVal);
    setSelectedDistrict('ALL');
    setSearchParams({ state: stateVal });
  };

  const verifiedDoctors = useMemo(
    () => doctors.filter((doc) => doc.isVerified || doc.verificationStatus === 'VERIFIED'),
    [doctors]
  );

  const districtsInState = useMemo(() => {
    const distObj = GEO_DATA[selectedState] || {};
    return Object.keys(distObj);
  }, [selectedState]);

  const displayedDistricts = useMemo(() => {
    const distObj = GEO_DATA[selectedState] || {};
    const q = searchQuery.toLowerCase().trim();

    return Object.entries(distObj)
      .filter(([distName]) => {
        if (selectedDistrict !== 'ALL' && distName !== selectedDistrict) return false;
        if (!q) return true;
        return distName.toLowerCase().includes(q);
      })
      .map(([distName, blocks]) => {
        const districtDoctors = verifiedDoctors.filter(
          (d) =>
            (d.state || '').toLowerCase() === selectedState.toLowerCase() &&
            (d.district || '').toLowerCase() === distName.toLowerCase()
        );
        return {
          name: distName,
          blocks: Array.isArray(blocks) ? blocks : [],
          doctors: districtDoctors,
        };
      });
  }, [selectedState, selectedDistrict, searchQuery, verifiedDoctors]);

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
              to="/members"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              {t('navBlockMembers')}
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

        {/* District Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayedDistricts.map((dist) => (
            <div
              key={dist.name}
              className="bg-white rounded-2xl border border-[#dce8ec] p-6 shadow-xs hover:border-[#159a87] transition-all space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#159a87]">
                    {selectedState}
                  </span>
                  <h2 className="text-xl font-black text-[#123b5d] mt-0.5 flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#159a87] shrink-0" />
                    <span>{dist.name}</span>
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eef7f8] border border-[#dce8ec] text-xs font-bold text-[#123b5d]">
                  <Users className="w-3.5 h-3.5 text-[#159a87]" />
                  {dist.doctors.length}
                </span>
              </div>

              {/* Blocks list */}
              <div>
                <p className="text-xs font-bold text-[#607586] mb-2">
                  {lang === 'bn'
                    ? `অন্তর্ভুক্ত ব্লক (${dist.blocks.length}):`
                    : lang === 'hi'
                    ? `संबद्ध ब्लॉक (${dist.blocks.length}):`
                    : `Covered Blocks (${dist.blocks.length}):`}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {dist.blocks.slice(0, 10).map((blk) => (
                    <span
                      key={blk}
                      className="px-2.5 py-1 rounded-md bg-[#eef7f8] text-[#38566b] text-[11px] font-semibold"
                    >
                      {blk}
                    </span>
                  ))}
                  {dist.blocks.length > 10 && (
                    <span className="px-2.5 py-1 rounded-md bg-[#123b5d]/5 text-[#123b5d] text-[11px] font-bold">
                      +{dist.blocks.length - 10}
                    </span>
                  )}
                </div>
              </div>

              {/* Verified Doctors in District */}
              {dist.doctors.length > 0 && (
                <div className="pt-3 border-t border-[#dce8ec]">
                  <p className="text-xs font-bold text-[#123b5d] mb-2">
                    {lang === 'bn'
                      ? 'যাচাইকৃত সদস্যবৃন্দ:'
                      : lang === 'hi'
                      ? 'सत्यापित सदस्य:'
                      : 'Verified Practitioners:'}
                  </p>
                  <div className="space-y-2">
                    {dist.doctors.slice(0, 3).map((doc) => {
                      const name = doc.getDisplayName ? doc.getDisplayName(lang) : doc.fullName;
                      return (
                        <Link
                          key={doc.id}
                          to={`/doctors/${doc.id}`}
                          className="flex items-center justify-between p-2 rounded-xl bg-[#fbfdfd] border border-[#dce8ec] hover:border-[#159a87] transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <CheckCircle2 className="w-4 h-4 text-[#159a87] shrink-0" />
                            <span className="text-xs font-bold text-[#123b5d] truncate">
                              {name}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-[#607586] shrink-0 ml-2">
                            {doc.assignedBlock || doc.specialization}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
