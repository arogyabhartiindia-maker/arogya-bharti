import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, RotateCcw, Stethoscope, Users } from 'lucide-react';
import { usePaginatedDoctors } from '../hooks/useDoctors';
import { useGeoData } from '../hooks/useGeoData';
import { normalizeStateName, formatStateLabel, isSameState } from '../data/geoData';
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
  const { geoData, statesList } = useGeoData();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawSelectedState = searchParams.get('state') || 'ALL';
  const selectedState =
    rawSelectedState === 'ALL' || rawSelectedState === 'Others'
      ? rawSelectedState
      : normalizeStateName(rawSelectedState);
  const selectedDistrict = searchParams.get('district') || 'ALL';
  const selectedBlock = searchParams.get('block') || 'ALL';
  const [searchQuery, setSearchQuery] = useState('');

  const filters = useMemo(
    () => ({
      verificationStatus: 'VERIFIED',
      state: selectedState,
      district: selectedDistrict,
      block: selectedBlock,
    }),
    [selectedState, selectedDistrict, selectedBlock]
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

  const districtOptions = useMemo(() => {
    const geoDists =
      selectedState === 'ALL'
        ? Object.values(geoData || {}).flatMap((distMap) => Object.keys(distMap || {}))
        : selectedState === 'Others'
        ? []
        : Object.keys(geoData?.[selectedState] || {});

    const docDists = filteredDoctors
      .filter((d) => {
        if (selectedState === 'ALL' || selectedState === 'Others') return true;
        return isSameState(d.state, selectedState);
      })
      .map((d) => d.district)
      .filter(Boolean);

    const list = [...geoDists, ...docDists];
    if (selectedDistrict && selectedDistrict !== 'ALL') {
      list.push(selectedDistrict);
    }
    return Array.from(new Set(list)).sort((a, b) => a.localeCompare(b));
  }, [geoData, filteredDoctors, selectedState, selectedDistrict]);

  const blockOptions = useMemo(() => {
    let geoBlocks;
    if (selectedState !== 'ALL' && selectedState !== 'Others' && selectedDistrict !== 'ALL') {
      geoBlocks = geoData?.[selectedState]?.[selectedDistrict] || [];
    } else if (selectedState !== 'ALL' && selectedState !== 'Others') {
      geoBlocks = Object.values(geoData?.[selectedState] || {}).flat();
    } else if (selectedDistrict !== 'ALL') {
      geoBlocks = Object.values(geoData || {}).flatMap((distMap) => distMap?.[selectedDistrict] || []);
    } else {
      geoBlocks = Object.values(geoData || {}).flatMap((distMap) =>
        Object.values(distMap || {}).flat()
      );
    }

    const docBlocks = filteredDoctors
      .filter((d) => {
        if (selectedState !== 'ALL' && selectedState !== 'Others' && !isSameState(d.state, selectedState)) {
          return false;
        }
        if (selectedDistrict !== 'ALL' && d.district !== selectedDistrict) {
          return false;
        }
        return true;
      })
      .map((d) => d.block)
      .filter(Boolean);

    const list = [...geoBlocks, ...docBlocks];
    if (selectedBlock && selectedBlock !== 'ALL') {
      list.push(selectedBlock);
    }
    return Array.from(new Set(list)).sort((a, b) => a.localeCompare(b));
  }, [geoData, filteredDoctors, selectedState, selectedDistrict, selectedBlock]);

  const syncLocationParams = (stKey, distKey, blockKey) => {
    const nextParams = new URLSearchParams(searchParams);
    if (stKey && stKey !== 'ALL') nextParams.set('state', stKey);
    else nextParams.delete('state');

    if (distKey && distKey !== 'ALL') nextParams.set('district', distKey);
    else nextParams.delete('district');

    if (blockKey && blockKey !== 'ALL') nextParams.set('block', blockKey);
    else nextParams.delete('block');

    setSearchParams(nextParams);
  };

  const handleSelectState = (stKey) => {
    syncLocationParams(stKey, 'ALL', 'ALL');
  };

  const handleSelectDistrict = (distKey) => {
    syncLocationParams(selectedState, distKey, 'ALL');
  };

  const handleSelectBlock = (blockKey) => {
    syncLocationParams(selectedState, selectedDistrict, blockKey);
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedState !== 'ALL' ||
    selectedDistrict !== 'ALL' ||
    selectedBlock !== 'ALL';

  const handleResetFilters = () => {
    setSearchQuery('');
    syncLocationParams('ALL', 'ALL', 'ALL');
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
      <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-[#dce8ec] shadow-xs mb-6 sm:mb-8 space-y-3.5">
        {/* Top Row: Search Input + Reset */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 sm:max-w-lg">
            <Search className="w-4 h-4 text-[#607586] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={t('searchDoctors')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-[#dce8ec] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
            />
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-bold rounded-xl border border-[#dce8ec] bg-[#fbfdfd] text-[#123b5d] hover:bg-[#eef7f8] hover:border-[#159a87] transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#159a87]" />
              <span>{t('resetFilters')}</span>
            </button>
          )}
        </div>

        {/* Bottom Row: Cascading State, District, Block Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* State Filter */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#607586] flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>{t('filterState')}</span>
            </label>
            <select
              value={selectedState}
              onChange={(e) => handleSelectState(e.target.value)}
              className="w-full px-3 py-2.5 text-xs sm:text-sm font-bold rounded-xl border border-[#dce8ec] bg-[#eef7f8] text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer"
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

          {/* District Filter */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#607586] flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>{t('filterDistrict')}</span>
            </label>
            <select
              value={selectedDistrict}
              onChange={(e) => handleSelectDistrict(e.target.value)}
              disabled={districtOptions.length === 0}
              className="w-full px-3 py-2.5 text-xs sm:text-sm font-bold rounded-xl border border-[#dce8ec] bg-[#eef7f8] text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="ALL">{t('allDistricts')}</option>
              {districtOptions.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>

          {/* Block Filter */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#607586] flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>{t('filterBlock')}</span>
            </label>
            <select
              value={selectedBlock}
              onChange={(e) => handleSelectBlock(e.target.value)}
              disabled={blockOptions.length === 0}
              className="w-full px-3 py-2.5 text-xs sm:text-sm font-bold rounded-xl border border-[#dce8ec] bg-[#eef7f8] text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="ALL">{t('allBlocks')}</option>
              {blockOptions.map((blk) => (
                <option key={blk} value={blk}>
                  {blk}
                </option>
              ))}
            </select>
          </div>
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
            onClick={handleResetFilters}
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
