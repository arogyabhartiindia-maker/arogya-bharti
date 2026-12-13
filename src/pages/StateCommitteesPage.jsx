import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, Users, Building2, ArrowRight } from 'lucide-react';
import { GEO_DATA } from '../data/geoData';
import { countDoctors } from '../hooks/useDoctors';
import { useCommittees } from '../hooks/useCommittees';
import { useLanguage } from '../hooks/useLanguage';
import { CommitteeMemberCard } from '../components/CommitteeMemberCard';

export function StateCommitteesPage() {
  const { lang, t } = useLanguage();
  const { committeeMembers } = useCommittees();
  const [searchQuery, setSearchQuery] = useState('');
  const [stateDoctorCounts, setStateDoctorCounts] = useState({});

  useEffect(() => {
    let active = true;
    const stateKeys = Object.keys(GEO_DATA || {});
    Promise.all(
      stateKeys.map(async (stateName) => {
        try {
          const count = await countDoctors({ verificationStatus: 'VERIFIED', state: stateName });
          return [stateName, count];
        } catch {
          return [stateName, 0];
        }
      })
    ).then((entries) => {
      if (active) {
        setStateDoctorCounts(Object.fromEntries(entries));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const stateCommitteeMembers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return committeeMembers
      .filter((m) => m.level === 'state')
      .filter((m) => {
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.designation.toLowerCase().includes(q) ||
          m.state.toLowerCase().includes(q)
        );
      });
  }, [committeeMembers, searchQuery]);

  const groupedStateMembers = useMemo(() => {
    const groups = new Map();
    stateCommitteeMembers.forEach((member) => {
      const stateKey = member.state || 'Other';
      if (!groups.has(stateKey)) {
        groups.set(stateKey, []);
      }
      groups.get(stateKey).push(member);
    });
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [stateCommitteeMembers]);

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
        const doctorCount = stateDoctorCounts[stateName] ?? 0;
        const committeeCount = committeeMembers.filter(
          (m) => m.level === 'state' && m.state.toLowerCase() === stateName.toLowerCase()
        ).length;

        return {
          name: stateName,
          districtCount,
          blockCount,
          doctorCount,
          committeeCount,
        };
      });
  }, [searchQuery, stateDoctorCounts, committeeMembers]);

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
              to="/organisation/block-committees"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              {t('navBlockCommittees')}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

        {/* State Committee Members (Grouped by State) */}
        {groupedStateMembers.length > 0 && (
          <div className="space-y-6">
            <div className="pb-3 border-b border-[#dce8ec] flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                  {t('navStateCommittees')}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#123b5d] mt-1">
                  {lang === 'bn'
                    ? 'রাজ্য কমিটির সদস্যবৃন্দ'
                    : lang === 'hi'
                    ? 'राज्य समिति के सदस्य'
                    : 'State Committee Members'}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#eef7f8] border border-[#dce8ec] text-xs font-bold text-[#123b5d]">
                {stateCommitteeMembers.length}
              </span>
            </div>

            <div className="space-y-6">
              {groupedStateMembers.map(([stateName, members]) => (
                <div key={stateName} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#159a87] shrink-0" />
                    <h3 className="text-base sm:text-lg font-extrabold text-[#123b5d]">
                      {stateName}
                    </h3>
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
        )}

        {/* State Cards Grid */}
        <div className="pt-6 sm:pt-8 space-y-5">
          <div className="pb-3 border-b border-[#dce8ec] flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                {t('navStateCommittees')}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#123b5d] mt-1">
                {lang === 'bn'
                  ? 'সকল রাজ্য দেখুন'
                  : lang === 'hi'
                  ? 'सभी राज्य देखें'
                  : 'Explore All States'}
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#eef7f8] border border-[#dce8ec] text-xs font-bold text-[#123b5d]">
              {statesList.length}
            </span>
          </div>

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
        </div>
      </section>
    </div>
  );
}
