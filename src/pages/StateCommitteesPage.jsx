import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapPin, Search } from 'lucide-react';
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

export function StateCommitteesPage() {
  const { lang, t } = useLanguage();
  const { statesList } = useGeoData();
  const { committeeMembers, loading } = useCommittees();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');

  const rawSelectedState = searchParams.get('state') || 'ALL';
  const selectedState = rawSelectedState === 'ALL' ? 'ALL' : normalizeStateName(rawSelectedState);
  const stateNames = statesList;

  const allStateMembers = useMemo(
    () => committeeMembers.filter((m) => m.level === 'state'),
    [committeeMembers]
  );

  const availableStates = useMemo(() => {
    const memberStates = allStateMembers.map((m) => normalizeStateName(m.state)).filter(Boolean);
    const list = [...stateNames, ...memberStates];
    if (selectedState !== 'ALL') list.push(selectedState);
    return Array.from(new Set(list)).sort();
  }, [stateNames, allStateMembers, selectedState]);

  const handleStateSelect = (val) => {
    if (val === 'ALL') {
      setSearchParams({});
    } else {
      setSearchParams({ state: val });
    }
  };

  const stateCommitteeMembers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return allStateMembers.filter((m) => {
      if (selectedState !== 'ALL' && !isSameState(m.state, selectedState)) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q) ||
        matchesStateSearch(m.state, q)
      );
    });
  }, [allStateMembers, selectedState, searchQuery]);

  const groupedStateMembers = useMemo(() => {
    const groups = new Map();
    stateCommitteeMembers.forEach((member) => {
      const stateKey = normalizeStateName(member.state) || 'Other';
      if (!groups.has(stateKey)) {
        groups.set(stateKey, []);
      }
      groups.get(stateKey).push(member);
    });
    return Array.from(groups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([stateKey, members]) => [stateKey, sortCommitteeMembers(members)]);
  }, [stateCommitteeMembers]);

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

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Filter Controls */}
        <div className="bg-white rounded-2xl border border-[#dce8ec] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 shadow-xs">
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
              {lang === 'bn'
                ? 'রাজ্য বা সদস্য খুঁজুন'
                : lang === 'hi'
                ? 'राज्य या सदस्य खोजें'
                : 'Search State / Member'}
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#607586] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'রাজ্য, নাম বা পদবী লিখুন...'
                    : lang === 'hi'
                    ? 'राज्य, नाम या पद लिखें...'
                    : 'Search state, name, or designation...'
                }
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
              />
            </div>
          </div>
        </div>

        {/* State Committee Members (Grouped by State) */}
        <div className="space-y-6">
          <div className="pb-3 border-b border-[#dce8ec] flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                {selectedState === 'ALL' ? t('allStates') : formatStateLabel(selectedState, lang)}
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

          {loading && committeeMembers.length === 0 ? (
            <Loader />
          ) : groupedStateMembers.length === 0 ? (
            <div className="bg-[#eef7f8] border border-[#dce8ec] rounded-2xl p-8 text-center text-sm text-[#607586]">
              {lang === 'bn'
                ? 'রাজ্য কমিটির কোনো সদস্য এখনো যুক্ত করা হয়নি।'
                : lang === 'hi'
                ? 'राज्य समिति के सदस्य अभी जोड़े नहीं गए हैं।'
                : 'No state committee members have been added yet.'}
            </div>
          ) : (
            <div className="space-y-6">
              {groupedStateMembers.map(([stateName, members]) => (
                <div key={stateName} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#159a87] shrink-0" />
                    <h3 className="text-base sm:text-lg font-extrabold text-[#123b5d]">
                      {formatStateLabel(stateName, lang)}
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
          )}
        </div>
      </section>
    </div>
  );
}
