import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Stethoscope, MapPin, Globe, Users, Award, CheckCircle2, Megaphone } from 'lucide-react';
import { HeroSlider } from '../components/HeroSlider';
import { EventCard } from '../components/EventCard';
import { DoctorCard } from '../components/DoctorCard';
import { PhotoGalleryModal } from '../components/PhotoGalleryModal';
import { Button } from '../components/Button';
import { Loader } from '../components/Loader';
import { useLanguage } from '../hooks/useLanguage';
import { useDoctors } from '../hooks/useDoctors';
import { useEvents } from '../hooks/useEvents';
import { useNoticeTicker } from '../hooks/useNoticeTicker';

export function HomePage() {
  const { lang, t } = useLanguage();
  const location = useLocation();
  const { doctors, loading: loadingDoctors } = useDoctors();
  const { events, pastEvents, currentEvents, upcomingEvents, loading: loadingEvents } = useEvents();
  const { noticeSettings } = useNoticeTicker();

  // Show only verified doctors on the home page
  const verifiedDoctors = doctors.filter(
    (doc) => doc.isVerified || doc.verificationStatus === 'VERIFIED'
  );

  // Block members (assigned by admin)
  const blockMembers = verifiedDoctors.filter((doc) => doc.isBlockMember);

  const [eventTab, setEventTab] = useState('ALL'); // ALL | CURRENT | UPCOMING | PAST
  const [selectedGalleryEvent, setSelectedGalleryEvent] = useState(null);

  // Auto-scroll when landed on page with hash like /#about or /#services
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const timer = setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [location.hash]);

  const displayedEvents = eventTab === 'CURRENT'
    ? currentEvents
    : eventTab === 'UPCOMING'
    ? upcomingEvents
    : eventTab === 'PAST'
    ? pastEvents
    : events.slice(0, 4);

  const stateList = [
    {
      name: lang === 'bn' ? 'পশ্চিমবঙ্গ' : lang === 'hi' ? 'पश्चिम बंगाल' : 'West Bengal',
      key: 'West Bengal',
    },
    {
      name: lang === 'bn' ? 'উত্তরপ্রদেশ' : lang === 'hi' ? 'उत्तर प्रदेश' : 'Uttar Pradesh',
      key: 'Uttar Pradesh',
    },
    {
      name: lang === 'bn' ? 'মহারাষ্ট্র' : lang === 'hi' ? 'महाराष्ट्र' : 'Maharashtra',
      key: 'Maharashtra',
    },
    {
      name: lang === 'bn' ? 'বিহার' : lang === 'hi' ? 'बिहार' : 'Bihar',
      key: 'Bihar',
    },
    {
      name: lang === 'bn' ? 'দিল্লি' : lang === 'hi' ? 'दिल्ली' : 'Delhi',
      key: 'Delhi',
    },
    {
      name: lang === 'bn' ? 'গুজরাট' : lang === 'hi' ? 'गुजरात' : 'Gujarat',
      key: 'Gujarat',
    },
    {
      name: lang === 'bn' ? 'রাজস্থান' : lang === 'hi' ? 'राजस्थान' : 'Rajasthan',
      key: 'Rajasthan',
    },
    {
      name: lang === 'bn' ? 'অন্যান্য রাজ্য' : lang === 'hi' ? 'अन्य राज्य' : 'Others',
      key: 'Others',
    },
  ];

  return (
    <div className="w-full overflow-x-hidden">
      {/* Scrolling Notice Bar */}
      {noticeSettings?.isActive && noticeSettings?.text?.trim() && (
        <div className="w-full bg-gradient-to-r from-[#123b5d] via-[#176b87] to-[#159a87] text-white border-b border-white/15">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center gap-3 overflow-hidden">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white/15 text-[#f2b84b] text-[10px] sm:text-xs font-black uppercase tracking-wider shrink-0">
              <Megaphone className="w-3.5 h-3.5" />
              <span>Notice</span>
            </span>
            <div className="flex-1 overflow-hidden">
              <div className="animate-notice-marquee text-xs sm:text-sm font-semibold whitespace-nowrap">
                {[0, 1].map((half) => (
                  <div key={half} className="flex shrink-0 items-center" aria-hidden={half === 1}>
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="pr-12">
                        {noticeSettings.text}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. Hero Banner Slider */}
      <HeroSlider />

      {/* Block Members Section */}
      <section id="members" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-16 bg-white border-b border-[#dce8ec]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                {t('members')}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123b5d] mt-1">
                {t('blockMembersTitle')}
              </h2>
            </div>

            <Link to="/members" className="w-full sm:w-auto">
              <Button variant="outline" size="md" icon={Users} className="w-full sm:w-auto">
                {t('viewAllMembers')} →
              </Button>
            </Link>
          </div>

          {loadingDoctors ? (
            <Loader size="md" />
          ) : blockMembers.length === 0 ? (
            <div className="text-center py-10 px-4 bg-[#fbfdfd] rounded-3xl border border-[#dce8ec] text-[#607586]">
              <Users className="w-8 h-8 mx-auto text-[#159a87]/50 mb-2" />
              <p className="text-sm font-semibold text-[#123b5d]">{t('noMembersFound')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {blockMembers.slice(0, 6).map((doc) => {
                const displayName = doc.getDisplayName ? doc.getDisplayName(lang) : doc.displayName;
                const locationParts = [doc.assignedBlock, doc.district, doc.state].filter(Boolean).join(', ');

                return (
                  <div
                    key={doc.id}
                    className="bg-[#fbfdfd] rounded-2xl border border-[#dce8ec] p-5 shadow-2xs hover:shadow-md hover:border-[#159a87]/40 transition-all flex flex-col items-center text-center gap-3"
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
                      <h3 className="text-sm sm:text-base font-bold text-[#123b5d] line-clamp-1">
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
      </section>

      {/* 2. About Section (Mission & Principles) */}
      <section id="about" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          {/* Left Text */}
          <div className="space-y-5 sm:space-y-6">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                {t('aboutKicker')}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#123b5d] mt-2">
                {t('aboutTitle')}
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#526b7b] leading-relaxed">
              {t('aboutText')}
            </p>

            <ul className="space-y-3 pt-2">
              {[t('about1'), t('about2'), t('about3'), t('about4')].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-[#38566b] font-medium">
                  <span className="w-5 h-5 rounded-full bg-[#d9f0eb] text-[#087865] flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-3 flex flex-wrap gap-3">
              <Link to="/register-doctor" className="w-full sm:w-auto">
                <Button variant="primary" size="md" icon={Stethoscope} className="w-full sm:w-auto">
                  {t('registerDoctorNow')}
                </Button>
              </Link>
              <Link to="/doctors" className="w-full sm:w-auto">
                <Button variant="outline" size="md" className="w-full sm:w-auto">
                  {t('doctors')}
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Panel: Our Commitments */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#dce8ec] shadow-xl space-y-6">
            <div>
              <h3 className="text-xl font-bold text-[#123b5d]">
                {t('principles')}
              </h3>
              <p className="text-xs sm:text-sm text-[#607586] mt-1 leading-relaxed">
                {t('principlesText')}
              </p>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#eef7f8] border border-[#dce8ec]/80">
                <div className="w-10 h-10 rounded-xl bg-white text-[#159a87] font-black flex items-center justify-center shadow-xs shrink-0 text-sm">
                  01
                </div>
                <div>
                  <strong className="block text-sm font-bold text-[#123b5d]">
                    {t('principle1')}
                  </strong>
                  <small className="block text-xs text-[#607586] mt-0.5">
                    {t('principle1d')}
                  </small>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#eef7f8] border border-[#dce8ec]/80">
                <div className="w-10 h-10 rounded-xl bg-white text-[#159a87] font-black flex items-center justify-center shadow-xs shrink-0 text-sm">
                  02
                </div>
                <div>
                  <strong className="block text-sm font-bold text-[#123b5d]">
                    {t('principle2')}
                  </strong>
                  <small className="block text-xs text-[#607586] mt-0.5">
                    {t('principle2d')}
                  </small>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#eef7f8] border border-[#dce8ec]/80">
                <div className="w-10 h-10 rounded-xl bg-white text-[#159a87] font-black flex items-center justify-center shadow-xs shrink-0 text-sm">
                  03
                </div>
                <div>
                  <strong className="block text-sm font-bold text-[#123b5d]">
                    {t('principle3')}
                  </strong>
                  <small className="block text-xs text-[#607586] mt-0.5">
                    {t('principle3d')}
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Digital Features & Services (Cards Grid) */}
      <section id="services" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-20 bg-[#eef7f8]/60 border-y border-[#dce8ec]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
              {t('featureKicker')}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#123b5d] mt-2">
              {t('featureTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-[#607586] mt-2">
              {t('featureText')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-[#dce8ec] shadow-xs hover:shadow-xl hover:border-[#159a87]/50 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-[#e5f5f1] text-[#159a87] flex items-center justify-center text-xl font-bold mb-4">
                🩺
              </div>
              <h3 className="text-lg font-bold text-[#123b5d] mb-2">{t('f1')}</h3>
              <p className="text-xs sm:text-sm text-[#607586] leading-relaxed">{t('f1d')}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#dce8ec] shadow-xs hover:shadow-xl hover:border-[#159a87]/50 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-[#e5f5f1] text-[#159a87] flex items-center justify-center text-xl font-bold mb-4">
                ▣
              </div>
              <h3 className="text-lg font-bold text-[#123b5d] mb-2">{t('f2')}</h3>
              <p className="text-xs sm:text-sm text-[#607586] leading-relaxed">{t('f2d')}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#dce8ec] shadow-xs hover:shadow-xl hover:border-[#159a87]/50 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-[#e5f5f1] text-[#159a87] flex items-center justify-center text-xl font-bold mb-4">
                ▤
              </div>
              <h3 className="text-lg font-bold text-[#123b5d] mb-2">{t('f3')}</h3>
              <p className="text-xs sm:text-sm text-[#607586] leading-relaxed">{t('f3d')}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#dce8ec] shadow-xs hover:shadow-xl hover:border-[#159a87]/50 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-[#e5f5f1] text-[#159a87] flex items-center justify-center text-xl font-bold mb-4">
                🎓
              </div>
              <h3 className="text-lg font-bold text-[#123b5d] mb-2">{t('f4')}</h3>
              <p className="text-xs sm:text-sm text-[#607586] leading-relaxed">{t('f4d')}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#dce8ec] shadow-xs hover:shadow-xl hover:border-[#159a87]/50 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-[#e5f5f1] text-[#159a87] flex items-center justify-center text-xl font-bold mb-4">
                📢
              </div>
              <h3 className="text-lg font-bold text-[#123b5d] mb-2">{t('f5')}</h3>
              <p className="text-xs sm:text-sm text-[#607586] leading-relaxed">{t('f5d')}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-[#dce8ec] shadow-xs hover:shadow-xl hover:border-[#159a87]/50 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-[#e5f5f1] text-[#159a87] flex items-center justify-center text-xl font-bold mb-4">
                🤝
              </div>
              <h3 className="text-lg font-bold text-[#123b5d] mb-2">{t('f6')}</h3>
              <p className="text-xs sm:text-sm text-[#607586] leading-relaxed">{t('f6d')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Past & Future Events Showcase */}
      <section id="events" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
              {t('events')}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#123b5d] mt-2">
              {t('eventsTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-[#607586] mt-1">
              {t('eventsSubtitle')}
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="inline-flex p-1 bg-[#eef7f8] rounded-xl border border-[#dce8ec] self-start md:self-auto overflow-x-auto max-w-full">
            <button
              onClick={() => setEventTab('ALL')}
              className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                eventTab === 'ALL'
                  ? 'bg-white text-[#123b5d] shadow-xs'
                  : 'text-[#607586] hover:text-[#123b5d]'
              }`}
            >
              {t('allEvents')}
            </button>
            <button
              onClick={() => setEventTab('CURRENT')}
              className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                eventTab === 'CURRENT'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-[#607586] hover:text-[#123b5d]'
              }`}
            >
              {t('currentTab') || 'Current Events'} ({currentEvents.length})
            </button>
            <button
              onClick={() => setEventTab('UPCOMING')}
              className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                eventTab === 'UPCOMING'
                  ? 'bg-[#159a87] text-white shadow-xs'
                  : 'text-[#607586] hover:text-[#123b5d]'
              }`}
            >
              {t('upcomingTab')} ({upcomingEvents.length})
            </button>
            <button
              onClick={() => setEventTab('PAST')}
              className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                eventTab === 'PAST'
                  ? 'bg-[#123b5d] text-white shadow-xs'
                  : 'text-[#607586] hover:text-[#123b5d]'
              }`}
            >
              {t('pastTab')} ({pastEvents.length})
            </button>
          </div>
        </div>

        {/* Events Grid */}
        {loadingEvents ? (
          <Loader size="lg" text={lang === 'bn' ? 'কর্মসূচি ও শিবিরের তথ্য লোড হচ্ছে...' : lang === 'hi' ? 'कार्यक्रम और शिविर लोड हो रहे हैं...' : 'Loading health camps & events...'} />
        ) : displayedEvents.length === 0 ? (
          <div className="text-center py-12 px-4 bg-white rounded-3xl border border-[#dce8ec] text-[#607586]">
            <p className="text-sm font-medium">
              {lang === 'bn'
                ? 'বর্তমানে কোন কর্মসূচি বা শিবির তালিকাভুক্ত নেই। শীঘ্রই নতুন তালিকা প্রকাশিত হবে।'
                : lang === 'hi'
                ? 'वर्तमान में कोई कार्यक्रम सूचीबद्ध नहीं है। जल्द ही नई जानकारी प्रकाशित की जाएगी।'
                : 'No camps or events are currently listed. Please check back soon.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedEvents.map((evt) => (
              <EventCard
                key={evt.id}
                event={evt}
                onPhotoClick={(item) => setSelectedGalleryEvent(item)}
              />
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link to="/events" className="inline-block">
            <Button variant="outline" size="md">
              {t('seeAllEvents')}
            </Button>
          </Link>
        </div>
      </section>

      {/* 6. Registered Local Doctors Directory Preview */}
      <section className="py-14 sm:py-20 bg-gradient-to-b from-[#eef7f8]/50 to-white border-t border-[#dce8ec]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-12">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                {t('doctors')}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#123b5d] mt-2">
                {t('registeredDoctorsTitle')}
              </h2>
              <p className="text-xs sm:text-sm text-[#607586] mt-1">
                {t('registeredDoctorsSub')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link to="/register-doctor" className="w-full sm:w-auto">
                <Button variant="primary" size="md" icon={Stethoscope} className="w-full sm:w-auto">
                  {t('registerDoctorNow')}
                </Button>
              </Link>
              <Link to="/doctors" className="w-full sm:w-auto">
                <Button variant="outline" size="md" className="w-full sm:w-auto">
                  {t('allDoctors')} →
                </Button>
              </Link>
            </div>
          </div>

          {loadingDoctors ? (
            <Loader size="lg" text={lang === 'bn' ? 'চিকিৎসক তালিকা লোড হচ্ছে...' : lang === 'hi' ? 'चिकित्सक सूची लोड हो रही है...' : 'Loading practitioner directory...'} />
          ) : verifiedDoctors.length === 0 ? (
            <div className="text-center py-12 px-4 bg-white rounded-3xl border border-[#dce8ec] text-[#607586] space-y-3">
              <p className="text-sm font-medium">
                {lang === 'bn'
                  ? 'চিকিৎসক তালিকাভুক্তিকরণ চলছে। আপনি কি একজন যোগ্য গ্রামীণ বা স্থানীয় চিকিৎসক?'
                  : lang === 'hi'
                  ? 'चिकित्सक पंजीकरण प्रगति पर है। क्या आप एक स्थानीय चिकित्सा व्यवसायी हैं?'
                  : 'Practitioner registrations are currently underway. Are you a local medical practitioner?'}
              </p>
              <Link to="/register-doctor" className="inline-block">
                <Button variant="primary" size="sm" icon={Stethoscope}>
                  {t('registerDoctorNow')}
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {verifiedDoctors.slice(0, 6).map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. State Committees & Organizational Network */}
      <section id="states" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
            {t('stateKicker')}
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#123b5d] mt-2">
            {t('stateTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-[#607586] mt-2">
            {t('stateText')}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-6">
          {stateList.map((st) => (
            <Link
              key={st.key}
              to={`/doctors?state=${encodeURIComponent(st.key)}`}
              className="bg-white border border-[#dce8ec] rounded-2xl p-4 sm:p-6 flex flex-col items-center justify-center text-center shadow-xs hover:border-[#159a87] hover:shadow-md hover:-translate-y-0.5 transition-all group"
            >
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center mb-2.5 sm:mb-3 group-hover:bg-[#159a87] group-hover:text-white transition-colors shadow-2xs">
                {st.key === 'Others' ? <Globe className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
              </div>
              <strong className="text-sm sm:text-base font-bold text-[#123b5d] group-hover:text-[#159a87] transition-colors">
                {st.name}
              </strong>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Notices & Member Support (Split Panel) */}
      <section id="notices" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-20 bg-[#eef7f8]/70 border-y border-[#dce8ec]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10">
            {/* Notices Panel */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#dce8ec] shadow-xl space-y-6">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                  {t('noticeKicker')}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#123b5d] mt-1">
                  {t('noticeTitle')}
                </h3>
                <p className="text-xs text-[#607586] mt-1">{t('noticeText')}</p>
              </div>

              <div className="space-y-3.5">
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#fbfdfd] border border-[#dce8ec]">
                  <div className="bg-[#e5f5f1] text-[#087865] rounded-xl px-2.5 py-1 text-xs font-extrabold shrink-0">
                    INFO
                  </div>
                  <div>
                    <strong className="block text-sm font-bold text-[#123b5d]">
                      {t('notice1')}
                    </strong>
                    <small className="block text-xs text-[#607586] mt-0.5">
                      {t('notice1d')}
                    </small>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#fbfdfd] border border-[#dce8ec]">
                  <div className="bg-[#e5f5f1] text-[#087865] rounded-xl px-2.5 py-1 text-xs font-extrabold shrink-0">
                    INFO
                  </div>
                  <div>
                    <strong className="block text-sm font-bold text-[#123b5d]">
                      {t('notice2')}
                    </strong>
                    <small className="block text-xs text-[#607586] mt-0.5">
                      {t('notice2d')}
                    </small>
                  </div>
                </div>
              </div>
            </div>

            {/* Support & Practitioner Desk */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#dce8ec] shadow-xl flex flex-col justify-between">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#123b5d]">
                  {t('quickTitle')}
                </h3>
                <p className="text-xs sm:text-sm text-[#526b7b] mt-3 leading-relaxed">
                  {t('quickText')}
                </p>
                <div className="mt-5 p-4 rounded-2xl bg-[#eef7f8] border border-[#dce8ec] space-y-2 text-xs text-[#38566b]">
                  <p>
                    <strong>{t('centralHelpline')}</strong> +91 33 2456 7890 {t('helplineHours')}
                  </p>
                  <p>
                    <strong>{t('emailLabel')}:</strong> arogyabhartiindia@gmail.com
                  </p>
                </div>
              </div>

              <div className="pt-6 flex flex-col sm:flex-row gap-3">
                <Link to="/register-doctor" className="w-full">
                  <Button variant="primary" size="md" icon={Stethoscope} className="w-full justify-center">
                    {t('doctorRegister')}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Call to Action Banner (Dedicated to Doctor Registration) */}
      <section id="contact" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#123b5d] via-[#176b87] to-[#123b5d] text-white rounded-3xl p-6 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8 shadow-2xl">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black">
              {t('ctaTitle')}
            </h2>
            <p className="text-xs sm:text-base text-[#d6e9ef] max-w-xl">
              {t('ctaText')}
            </p>
          </div>
          <div className="shrink-0 flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Link to="/register-doctor" className="w-full sm:w-auto">
              <Button
                variant="gold"
                size="lg"
                icon={Stethoscope}
                className="w-full sm:w-auto"
              >
                {t('doctorRegister')}
              </Button>
            </Link>
            <Link to="/doctors" className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto bg-transparent text-white border-white/40 hover:bg-white/10 hover:border-white"
              >
                {t('allDoctors')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Lightbox Photo Gallery Modal for Past Events */}
      <PhotoGalleryModal
        isOpen={Boolean(selectedGalleryEvent)}
        onClose={() => setSelectedGalleryEvent(null)}
        event={selectedGalleryEvent}
      />
    </div>
  );
}
