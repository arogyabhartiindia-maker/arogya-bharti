import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Filter, Stethoscope, Users } from 'lucide-react';
import { useDoctors } from '../hooks/useDoctors';
import { useLanguage } from '../hooks/useLanguage';
import { DoctorCard } from '../components/DoctorCard';
import { Button } from '../components/Button';
import { Loader } from '../components/Loader';

export function DoctorsPage() {
  const { lang, t } = useLanguage();
  const { doctors, loading } = useDoctors();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlState = searchParams.get('state') || 'ALL';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState(urlState);

  // Sync state if URL search query changes
  useEffect(() => {
    const s = searchParams.get('state');
    if (s) {
      setSelectedState(s);
    }
  }, [searchParams]);

  const states = [
    { key: 'ALL', label: t('allStates') },
    { key: 'West Bengal', label: lang === 'bn' ? 'পশ্চিমবঙ্গ' : lang === 'hi' ? 'पश्चिम बंगाल' : 'West Bengal' },
    { key: 'Uttar Pradesh', label: lang === 'bn' ? 'উত্তরপ্রদেশ' : lang === 'hi' ? 'उत्तर प्रदेश' : 'Uttar Pradesh' },
    { key: 'Maharashtra', label: lang === 'bn' ? 'মহারাষ্ট্র' : lang === 'hi' ? 'महाराष्ट्र' : 'Maharashtra' },
    { key: 'Bihar', label: lang === 'bn' ? 'বিহার' : lang === 'hi' ? 'बिहार' : 'Bihar' },
    { key: 'Delhi', label: lang === 'bn' ? 'দিল্লি' : lang === 'hi' ? 'दिल्ली' : 'Delhi' },
    { key: 'Gujarat', label: lang === 'bn' ? 'গুজরাট' : lang === 'hi' ? 'गुजरात' : 'Gujarat' },
    { key: 'Rajasthan', label: lang === 'bn' ? 'রাজস্থান' : lang === 'hi' ? 'राजस्थान' : 'Rajasthan' },
    { key: 'Others', label: lang === 'bn' ? 'অন্যান্য' : lang === 'hi' ? 'अन्य' : 'Others' },
  ];

  const handleSelectState = (stKey) => {
    setSelectedState(stKey);
    if (stKey === 'ALL') {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('state');
      setSearchParams(nextParams);
    } else {
      setSearchParams({ state: stKey });
    }
  };

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doc) => {
      // Public directory rule: only show verified doctors
      const isDocVerified = doc.verificationStatus === 'VERIFIED';
      if (!isDocVerified) return false;

      const q = searchQuery.toLowerCase().trim();
      const localizedName = doc.getDisplayName ? doc.getDisplayName(lang).toLowerCase() : doc.fullName.toLowerCase();
      const localizedSpec = doc.getSpecialization ? doc.getSpecialization(lang).toLowerCase() : doc.specialization.toLowerCase();
      const localizedLoc = doc.getLocation ? doc.getLocation(lang).toLowerCase() : doc.location.toLowerCase();

      const matchesSearch =
        !q ||
        doc.fullName.toLowerCase().includes(q) ||
        localizedName.includes(q) ||
        doc.district.toLowerCase().includes(q) ||
        localizedLoc.includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        localizedSpec.includes(q) ||
        doc.membershipId.toLowerCase().includes(q);

      const primaryStates = [
        'West Bengal',
        'Uttar Pradesh',
        'Maharashtra',
        'Bihar',
        'Delhi',
        'Gujarat',
        'Rajasthan',
      ];

      const matchesState =
        selectedState === 'ALL' ||
        (selectedState === 'Others' || selectedState === 'Other State'
          ? !primaryStates.includes(doc.state)
          : doc.state === selectedState);

      return matchesSearch && matchesState;
    });
  }, [doctors, searchQuery, selectedState, lang]);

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

        <Link to="/register-doctor" className="w-full sm:w-auto">
          <Button variant="primary" size="md" icon={Stethoscope} className="w-full sm:w-auto">
            {t('doctorRegister')}
          </Button>
        </Link>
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

        {/* State Filter Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <span className="text-xs font-bold text-[#607586] flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" />
            <span>{t('filterState')}</span>
          </span>
          {states.map((st) => (
            <button
              key={st.key}
              onClick={() => handleSelectState(st.key)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedState === st.key
                  ? 'bg-[#159a87] text-white shadow-xs'
                  : 'bg-[#eef7f8] text-[#123b5d] hover:bg-[#dce8ec]'
              }`}
            >
              {st.label}
            </button>
          ))}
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
        <div className="bg-white rounded-2xl border border-[#dce8ec] shadow-xs p-3.5 sm:p-5">
          <div className="grid grid-cols-3 gap-2.5 sm:flex sm:flex-wrap sm:justify-start sm:gap-3.5">
            {filteredDoctors.map((doc) => (
              <DoctorCard key={doc.id} doctor={doc} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
