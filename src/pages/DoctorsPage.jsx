import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, Stethoscope, Users } from 'lucide-react';
import { usePaginatedDoctors } from '../hooks/useDoctors';
import { useGeoData } from '../hooks/useGeoData';
import { normalizeStateName, formatStateLabel } from '../data/geoData';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';
import { DoctorCard } from '../components/DoctorCard';
import { Button } from '../components/Button';
import { Loader } from '../components/Loader';
import { PaginationBar } from '../components/PaginationBar';

export function DoctorsPage() {
  const { lang, t } = useLanguage();
  const { currentUser, currentDoctor } = useAuth();
  const isLoggedIn = Boolean(currentUser || currentDoctor);
  const { statesList } = useGeoData();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawSelectedState = searchParams.get('state') || 'ALL';
  const selectedState =
    rawSelectedState === 'ALL' || rawSelectedState === 'Others'
      ? rawSelectedState
      : normalizeStateName(rawSelectedState);
  const [searchQuery, setSearchQuery] = useState('');

  const filters = useMemo(
    () => ({
      verificationStatus: 'VERIFIED',
      state: selectedState,
    }),
    [selectedState]
  );

  const {
    items: filteredDoctors,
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

  const stateOptions = useMemo(() => {
    const sorted = [...statesList].sort((a, b) => a.localeCompare(b));
    if (selectedState && selectedState !== 'ALL' && !sorted.includes(selectedState)) {
      sorted.push(selectedState);
    }
    return sorted;
  }, [statesList, selectedState]);

  const handleSelectState = (stKey) => {
    if (stKey === 'ALL') {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('state');
      setSearchParams(nextParams);
    } else {
      setSearchParams({ state: stKey });
    }
  };

  return (
    <div className="py-6 sm:py-16 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
      {/* Page Title & Action */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-10 pb-5 sm:pb-8 border-b border-[#dce8ec]">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
            {t('doctors')}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-[#123b5d] mt-1">
            {t('registeredDoctorsTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#607586] mt-1 max-w-2xl">
            {t('registeredDoctorsSub')}
          </p>
        </div>

        {!isLoggedIn && (
          <Link to="/register-doctor" className="w-full sm:w-auto">
            <Button variant="primary" size="md" icon={Stethoscope} className="w-full sm:w-auto">
              {t('doctorRegister')}
            </Button>
          </Link>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-[#dce8ec] shadow-xs mb-6 sm:mb-8 flex flex-col md:flex-row gap-3 sm:gap-4 items-stretch md:items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:max-w-md">
          <Search className="w-4 h-4 text-[#607586] absolute left-3.5 top-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder={t('searchDoctors')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-[#dce8ec] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
          />
        </div>

        {/* Dynamic State Filter Dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-xs font-bold text-[#607586] flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" />
            <span>{t('filterState')}</span>
          </span>
          <select
            value={selectedState}
            onChange={(e) => handleSelectState(e.target.value)}
            className="w-full md:w-64 px-3 py-2.5 text-xs sm:text-sm font-bold rounded-xl border border-[#dce8ec] bg-[#eef7f8] text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer"
          >
            <option value="ALL">{t('allStates')}</option>
            {stateOptions.map((st) => (
              <option key={st} value={st}>
                {st === 'Others'
                  ? lang === 'bn'
                    ? 'অন্যান্য রাজ্য'
                    : lang === 'hi'
                    ? 'अन्य राज्य'
                    : 'Others'
                  : formatStateLabel(st, lang)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Doctors Grid */}
      {loading ? (
        <div className="py-16 text-center">
          <Loader size="lg" text={lang === 'bn' ? 'চিকিৎসক তালিকা লোড হচ্ছে...' : lang === 'hi' ? 'चिकित्सक सूची लोड हो रही है...' : 'Loading practitioner directory...'} />
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="py-12 sm:py-20 text-center bg-white rounded-2xl sm:rounded-3xl border border-[#dce8ec] p-5 sm:p-8">
          <Users className="w-12 h-12 text-[#607586] mx-auto mb-3 opacity-60" />
          <h3 className="text-base sm:text-lg font-bold text-[#123b5d]">{t('noDoctorsFound')}</h3>
          <p className="text-xs text-[#607586] mt-1 mb-4">
            {t('searchDoctors')}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchQuery('');
              handleSelectState('ALL');
            }}
          >
            {t('resetFilters')}
          </Button>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-[#dce8ec] shadow-xs p-3.5 sm:p-5">
            <div className="grid grid-cols-3 gap-2.5 sm:flex sm:flex-wrap sm:justify-start sm:gap-3.5">
              {filteredDoctors.map((doc) => (
                <DoctorCard key={doc.id} doctor={doc} />
              ))}
            </div>
          </div>

          <PaginationBar
            page={page}
            hasPrevPage={hasPrevPage}
            hasNextPage={hasNextPage}
            loading={loading}
            itemCount={filteredDoctors.length}
            onPrev={goToPrevPage}
            onNext={goToNextPage}
          />
        </>
      )}
    </div>
  );
}
