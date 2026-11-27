import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, Users, Building2, ArrowRight } from 'lucide-react';
import { GEO_DATA } from '../data/geoData';
import { useDoctors } from '../hooks/useDoctors';
import { useLanguage } from '../hooks/useLanguage';

export function StateCommitteesPage() {
  const { lang, t } = useLanguage();
  const { doctors } = useDoctors();
  const [searchQuery, setSearchQuery] = useState('');

  const verifiedDoctors = useMemo(
    () => doctors.filter((doc) => doc.isVerified || doc.verificationStatus === 'VERIFIED'),
    [doctors]
  );

  const statesList = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return Object.keys(GEO_DATA)
      .filter((stateName) => !q || stateName.toLowerCase().includes(q))
      .map((stateName) => {
        const districtsObj = GEO_DATA[stateName] || {};
        const districtCount = Object.keys(districtsObj).length;
        const blockCount = Object.values(districtsObj).reduce(
          (acc, blocks) => acc + (Array.isArray(blocks) ? blocks.length : 0),
          0
        );
        const doctorCount = verifiedDoctors.filter(
          (d) => (d.state || '').toLowerCase() === stateName.toLowerCase()
        ).length;

        return {
          name: stateName,
          districtCount,
          blockCount,
          doctorCount,
        };
      });
  }, [searchQuery, verifiedDoctors]);

  return (
    <div className="w-full">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-[#123b5d] to-[#176b87] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5" />
            <span>{t('navOrganisation')}</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mt-3">{t('navStateCommittees')}</h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-2 max-w-2xl">
            {t('stateText')}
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
              className="px-4 py-2 rounded-lg text-xs font-bold bg-[#159a87] text-white shadow-xs"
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
              className="px-4 py-2 rounded-lg text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              {t('navBlockMembers')}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="relative w-full sm:max-w-sm">
            <Search className="w-4 h-4 text-[#607586] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'bn'
                  ? 'রাজ্যের নাম খুঁজুন...'
                  : lang === 'hi'
                  ? 'राज्य का नाम खोजें...'
                  : 'Search state name...'
              }
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
            />
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#eef7f8] border border-[#dce8ec] text-xs font-bold text-[#123b5d]">
            <Building2 className="w-4 h-4 text-[#159a87]" />
            <span>
              {statesList.length}{' '}
              {lang === 'bn' ? 'টি রাজ্য' : lang === 'hi' ? 'राज्य' : 'States'}
            </span>
          </div>
        </div>

        {/* State Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {statesList.map((state) => (
            <Link
              key={state.name}
              to={`/organisation/district-committees?state=${encodeURIComponent(state.name)}`}
              className="group bg-white rounded-2xl border border-[#dce8ec] p-6 hover:border-[#159a87] hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0 group-hover:bg-[#159a87] group-hover:text-white transition-colors">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#eef7f8] text-[#123b5d] text-[11px] font-bold">
                    <Users className="w-3 h-3 text-[#159a87]" />
                    {state.doctorCount}
                  </span>
                </div>

                <h2 className="text-lg font-black text-[#123b5d] mt-4 group-hover:text-[#159a87] transition-colors">
                  {state.name}
                </h2>
                <p className="text-xs text-[#607586] mt-1">
                  {state.districtCount}{' '}
                  {lang === 'bn' ? 'টি জেলা' : lang === 'hi' ? 'जिले' : 'Districts'} •{' '}
                  {state.blockCount}{' '}
                  {lang === 'bn' ? 'টি ব্লক' : lang === 'hi' ? 'ब्लॉक' : 'Blocks'}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#dce8ec] flex items-center justify-between text-xs font-bold text-[#159a87]">
                <span>
                  {lang === 'bn'
                    ? 'জেলা কমিটি দেখুন'
                    : lang === 'hi'
                    ? 'जिला समिति देखें'
                    : 'View District Committees'}
                </span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
