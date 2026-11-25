import { useState, useMemo } from 'react';
import { Search, MapPin, Award, Users, CheckCircle2 } from 'lucide-react';
import { useDoctors } from '../hooks/useDoctors';
import { useLanguage } from '../hooks/useLanguage';
import { Loader } from '../components/Loader';

export function MembersPage() {
  const { lang, t } = useLanguage();
  const { doctors, loading } = useDoctors();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('ALL');
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [selectedBlock, setSelectedBlock] = useState('ALL');

  const blockMembers = useMemo(() => {
    return doctors.filter(
      (doc) => doc.isBlockMember && (doc.isVerified || doc.verificationStatus === 'VERIFIED')
    );
  }, [doctors]);

  const availableStates = useMemo(() => {
    return Array.from(new Set(blockMembers.map((d) => d.state).filter(Boolean))).sort();
  }, [blockMembers]);

  const availableDistricts = useMemo(() => {
    return Array.from(
      new Set(
        blockMembers
          .filter((d) => selectedState === 'ALL' || d.state === selectedState)
          .map((d) => d.district)
          .filter(Boolean)
      )
    ).sort();
  }, [blockMembers, selectedState]);

  const availableBlocks = useMemo(() => {
    return Array.from(
      new Set(
        blockMembers
          .filter((d) => {
            if (selectedState !== 'ALL' && d.state !== selectedState) return false;
            if (selectedDistrict !== 'ALL' && d.district !== selectedDistrict) return false;
            return true;
          })
          .map((d) => d.assignedBlock)
          .filter(Boolean)
      )
    ).sort();
  }, [blockMembers, selectedState, selectedDistrict]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return blockMembers.filter((doc) => {
      if (selectedState !== 'ALL' && doc.state !== selectedState) return false;
      if (selectedDistrict !== 'ALL' && doc.district !== selectedDistrict) return false;
      if (selectedBlock !== 'ALL' && doc.assignedBlock !== selectedBlock) return false;

      if (!q) return true;
      const displayName = doc.getDisplayName ? doc.getDisplayName(lang).toLowerCase() : doc.fullName.toLowerCase();
      return (
        doc.fullName.toLowerCase().includes(q) ||
        displayName.includes(q) ||
        doc.assignedBlock.toLowerCase().includes(q) ||
        doc.district.toLowerCase().includes(q) ||
        doc.state.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q)
      );
    });
  }, [blockMembers, selectedState, selectedDistrict, selectedBlock, searchQuery, lang]);

  const handleStateChange = (val) => {
    setSelectedState(val);
    setSelectedDistrict('ALL');
    setSelectedBlock('ALL');
  };

  const handleDistrictChange = (val) => {
    setSelectedDistrict(val);
    setSelectedBlock('ALL');
  };

  return (
    <div className="py-8 sm:py-14 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-6 sm:mb-8 border-b border-[#dce8ec]">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
            {t('members')}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-[#123b5d] mt-1">
            {t('blockMembersTitle')}
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#eef7f8] border border-[#dce8ec] text-xs font-bold text-[#123b5d] self-start sm:self-auto">
          <Users className="w-4 h-4 text-[#159a87]" />
          <span>{filteredMembers.length}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-5 border border-[#dce8ec] shadow-xs mb-6 sm:mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
          className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#dce8ec] bg-[#fbfdfd] text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer"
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
          className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#dce8ec] bg-[#fbfdfd] text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer disabled:opacity-50"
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
          onChange={(e) => setSelectedBlock(e.target.value)}
          disabled={availableBlocks.length === 0}
          className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-[#dce8ec] bg-[#fbfdfd] text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 cursor-pointer disabled:opacity-50"
        >
          <option value="ALL">{t('allBlocks')}</option>
          {availableBlocks.map((blk) => (
            <option key={blk} value={blk}>
              {blk}
            </option>
          ))}
        </select>
      </div>

      {/* Members Grid */}
      {loading ? (
        <Loader size="lg" />
      ) : filteredMembers.length === 0 ? (
        <div className="text-center py-14 px-4 bg-white rounded-3xl border border-[#dce8ec] text-[#607586]">
          <Users className="w-10 h-10 mx-auto text-[#159a87]/50 mb-2" />
          <p className="text-sm font-semibold text-[#123b5d]">{t('noMembersFound')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((doc) => {
            const displayName = doc.getDisplayName ? doc.getDisplayName(lang) : doc.displayName;
            const locationParts = [doc.assignedBlock, doc.district, doc.state].filter(Boolean).join(', ');

            return (
              <div
                key={doc.id}
                className="bg-white rounded-2xl border border-[#dce8ec] p-5 shadow-2xs hover:shadow-md hover:border-[#159a87]/40 transition-all flex flex-col items-center text-center gap-3 group"
              >
                <div className="relative shrink-0">
                  <img
                    src={doc.photo}
                    alt={displayName}
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-[#dce8ec] bg-[#eef7f8]"
                    loading="lazy"
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        doc.fullName || 'Doctor'
                      )}&background=159a87&color=ffffff&size=256`;
                    }}
                  />
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#159a87] text-white rounded-full flex items-center justify-center border-2 border-white shadow-xs">
                    <CheckCircle2 className="w-3 h-3" />
                  </span>
                </div>

                <div className="w-full space-y-1 flex flex-col items-center">
                  <h3 className="text-sm sm:text-base font-bold text-[#123b5d] line-clamp-1 group-hover:text-[#159a87] transition-colors">
                    {displayName}
                  </h3>

                  {locationParts && (
                    <p className="flex items-center justify-center gap-1 text-xs text-[#607586] max-w-full">
                      <MapPin className="w-3.5 h-3.5 text-[#176b87] shrink-0" />
                      <span className="truncate">{locationParts}</span>
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
