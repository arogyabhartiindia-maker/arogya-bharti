import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Stethoscope, MapPin, Globe, Users, Calendar, Phone, Mail, Award, Building2, Layers, ArrowRight, ScrollText, ShieldCheck } from 'lucide-react';
import {
  WhatsAppIcon,
  SOCIAL_LINKS,
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
  GMAIL_COMPOSE_URL,
  WHATSAPP_URL,
} from '../components/SocialIcons';
import { HeroSlider } from '../components/HeroSlider';
import { EventCard } from '../components/EventCard';
import { DoctorCard } from '../components/DoctorCard';
import { CommitteeMemberCard } from '../components/CommitteeMemberCard';
import { PhotoGalleryModal } from '../components/PhotoGalleryModal';
import { Button } from '../components/Button';
import { Loader } from '../components/Loader';
import { useLanguage } from '../hooks/useLanguage';
import { fetchLatestDoctors } from '../hooks/useDoctors';
import { useEvents } from '../hooks/useEvents';
import { useNoticeSection, normalizeNoticeSectionItems, formatNoticePublishDate } from '../hooks/useNoticeSection';
import { homeHighlightsContent, getLocalizedContent } from '../data/orgContent';

export function HomePage() {
  const { lang, t } = useLanguage();
  const homeHighlights = getLocalizedContent(homeHighlightsContent, lang);
  const location = useLocation();
  const { events, pastEvents, currentEvents, upcomingEvents, loading: loadingEvents } = useEvents();
  const { noticeSection } = useNoticeSection();
  const noticeSectionItems = normalizeNoticeSectionItems(noticeSection);

  const [verifiedDoctors, setVerifiedDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [latestMembers, setLatestMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  useEffect(() => {
    let active = true;
    setLoadingDoctors(true);
    setLoadingMembers(true);

    fetchLatestDoctors({ verificationStatus: 'VERIFIED', count: 10, orderByField: 'createdAt' })
      .then((list) => {
        if (active) setVerifiedDoctors(list);
      })
      .catch(() => {
        if (active) setVerifiedDoctors([]);
      })
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });

    fetchLatestDoctors({
      verificationStatus: 'VERIFIED',
      isBlockMember: true,
      count: 4,
      orderByField: 'memberAssignedAt',
    })
      .then(async (list) => {
        if (list.length > 0) return list;
        return fetchLatestDoctors({
          verificationStatus: 'VERIFIED',
          isBlockMember: true,
          count: 4,
          orderByField: 'createdAt',
        });
      })
      .then((list) => {
        if (active) setLatestMembers(list);
      })
      .catch(() => {
        if (active) setLatestMembers([]);
      })
      .finally(() => {
        if (active) setLoadingMembers(false);
      });

    return () => {
      active = false;
    };
  }, []);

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

  // Show the lastly added events (sorted newest first in useEvents)
  const displayedEvents = (
    eventTab === 'CURRENT'
      ? currentEvents
      : eventTab === 'UPCOMING'
      ? upcomingEvents
      : eventTab === 'PAST'
      ? pastEvents
      : events
  ).slice(0, 6);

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
      {/* 1. Hero Banner Slider */}
      <HeroSlider />

      {/* Notices & Doctor Support Desk (Split Panel) */}
      <section id="notices" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-20 bg-[#eef7f8]/70 border-y border-[#dce8ec]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10">
            {/* Notices Panel */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#dce8ec] shadow-xl flex flex-col justify-between gap-6">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                  {t('noticeKicker')}
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#123b5d] mt-1">
                  {t('noticeTitle')}
                </h3>

                <div className="mt-5 space-y-3 max-h-56 sm:max-h-60 overflow-y-auto pr-1">
                  {noticeSectionItems.length > 0 ? (
                    noticeSectionItems.map((item, idx) => {
                      const itemDate = formatNoticePublishDate(item, lang);
                      return (
                        <div
                          key={item.id || idx}
                          className="p-4 sm:p-5 rounded-2xl bg-[#fbfdfd] border border-[#dce8ec] space-y-1.5"
                        >
                          {itemDate && (
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#159a87]">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{itemDate}</span>
                            </div>
                          )}
                          <p className="text-xs sm:text-sm font-medium text-[#123b5d] leading-relaxed whitespace-pre-line">
                            {item.text}
                          </p>
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-4 sm:p-5 rounded-2xl bg-[#fbfdfd] border border-[#dce8ec]">
                      <p className="text-xs sm:text-sm text-[#607586]">
                        {t('noticeText')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Support & Practitioner Desk */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#dce8ec] shadow-xl flex flex-col justify-between gap-5">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#123b5d]">
                  {t('quickTitle')}
                </h3>
                <p className="text-xs sm:text-sm text-[#526b7b] mt-2 leading-relaxed">
                  {t('quickText')}
                </p>

                <div className="mt-4 p-4 rounded-2xl bg-[#eef7f8] border border-[#dce8ec] space-y-2.5 text-xs text-[#38566b]">
                  <p className="flex items-start gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#159a87] shrink-0 mt-0.5" />
                    <span>
                      <strong>{t('centralHelpline')}</strong> {SUPPORT_PHONE} {t('helplineHours')}
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#159a87] shrink-0 mt-0.5" />
                    <span>
                      <strong>{t('emailLabel')}:</strong>{' '}
                      <a
                        href={GMAIL_COMPOSE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#159a87] font-semibold hover:underline break-all"
                      >
                        {SUPPORT_EMAIL}
                      </a>
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <WhatsAppIcon className="w-3.5 h-3.5 text-[#128C7E] shrink-0 mt-0.5" />
                    <span>
                      <strong>WhatsApp:</strong>{' '}
                      <a
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#128C7E] font-semibold hover:underline"
                      >
                        {lang === 'bn'
                          ? 'হোয়াটসঅ্যাপ সহায়তা ডেস্ক'
                          : lang === 'hi'
                          ? 'व्हाट्सएप सहायता डेस्क'
                          : 'WhatsApp Support Desk'}
                      </a>
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#159a87] shrink-0 mt-0.5" />
                    <span>
                      <span>{t('addressPlaceholder')}</span>
                      <span className="block text-[11px] text-[#607586] mt-0.5">
                        {t('footerOffices')}
                      </span>
                    </span>
                  </p>
                </div>

                {/* Social Media Links */}
                <div className="mt-4">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[#607586] mb-2 text-center sm:text-left">
                    {t('followUs')}
                  </span>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                    {SOCIAL_LINKS.map(({ name, handle, href, color, Icon }) => (
                      <a
                        key={name}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={name}
                        title={`${name} (${handle})`}
                        className="inline-flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-[#fbfdfd] border border-[#dce8ec] hover:border-[#159a87] hover:bg-[#eef7f8]/70 transition-colors"
                      >
                        <span
                          className={`w-7 h-7 sm:w-6 sm:h-6 rounded-lg ${color} text-white flex items-center justify-center shrink-0`}
                        >
                          <Icon className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                        </span>
                        <span className="hidden sm:inline text-xs font-bold text-[#123b5d]">{name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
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

      {/* 2. Committees & Block Members Directory Links */}
      <section id="members" className="scroll-mt-16 sm:scroll-mt-20 py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 sm:mb-10">
            <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
              {t('navOrganisation')}
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#123b5d] mt-2">
              {lang === 'bn'
                ? 'কমিটি ও ব্লক সদস্যবৃন্দ'
                : lang === 'hi'
                ? 'समितियाँ एवं प्रखंड सदस्य'
                : 'Committees & Block Members'}
            </h2>
            <p className="text-xs sm:text-sm text-[#607586] mt-1">
              {lang === 'bn'
                ? 'জাতীয়, রাজ্য, জেলা কমিটি এবং ব্লক সদস্য তালিকা দেখুন'
                : lang === 'hi'
                ? 'राष्ट्रीय, राज्य, जिला समितियाँ और प्रखंड सदस्य देखें'
                : 'Visit National, State, District committees and Block Members'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                to: '/organisation/national-committee',
                title: t('navNationalCommittee'),
                desc:
                  lang === 'bn'
                    ? 'জাতীয় পর্যায়ের নেতৃত্ব ও পদাধিকারী'
                    : lang === 'hi'
                    ? 'राष्ट्रीय स्तर के पदाधिकारी'
                    : 'National leadership & office bearers',
                Icon: Award,
              },
              {
                to: '/organisation/state-committees',
                title: t('navStateCommittees'),
                desc:
                  lang === 'bn'
                    ? 'রাজ্যভিত্তিক কমিটি ও সদস্যবৃন্দ'
                    : lang === 'hi'
                    ? 'राज्यवार समितियाँ एवं सदस्य'
                    : 'State-level committees & members',
                Icon: Building2,
              },
              {
                to: '/organisation/district-committees',
                title: t('navDistrictCommittees'),
                desc:
                  lang === 'bn'
                    ? 'জেলাভিত্তিক কমিটি ও ব্লক সূচি'
                    : lang === 'hi'
                    ? 'जिलावार समितियाँ एवं ब्लॉक'
                    : 'District committees & covered blocks',
                Icon: Layers,
              },
              {
                to: '/members',
                title: t('navBlockMembers'),
                desc:
                  lang === 'bn'
                    ? 'ব্লক পর্যায়ের নিবন্ধিত সদস্যবৃন্দ'
                    : lang === 'hi'
                    ? 'प्रखंड स्तर के सत्यापित सदस्य'
                    : 'Verified block-level practitioners',
                Icon: Users,
              },
            ].map(({ to, title, desc, Icon }) => (
              <Link
                key={to}
                to={to}
                className="group bg-[#fbfdfd] rounded-2xl border border-[#dce8ec] p-5 sm:p-6 hover:bg-white hover:border-[#159a87] hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center mb-4 group-hover:bg-[#159a87] group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-[#123b5d] group-hover:text-[#159a87] transition-colors">
                    {title}
                  </h3>
                  <p className="text-xs text-[#607586] mt-1 leading-relaxed">{desc}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#dce8ec] flex items-center justify-between text-xs font-bold text-[#159a87]">
                  <span>
                    {lang === 'bn' ? 'দেখুন' : lang === 'hi' ? 'देखें' : 'Visit'}
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>

          {/* Latest Block Members Preview */}
          {!loadingMembers && latestMembers.length > 0 && (
            <div className="mt-10 sm:mt-12 pt-8 border-t border-[#dce8ec]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                    {t('navBlockMembers')}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#123b5d] mt-1">
                    {t('blockMembersTitle')}
                  </h3>
                </div>
                <Link to="/members" className="shrink-0">
                  <Button variant="outline" size="sm">
                    {t('viewAllMembers')} →
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                {latestMembers.map((doc) => {
                  const displayName = doc.getDisplayName ? doc.getDisplayName(lang) : doc.displayName;
                  const blockName = doc.assignedBlock || doc.block || '';
                  const address = doc.getFormattedPermanentAddress
                    ? doc.getFormattedPermanentAddress(lang)
                    : doc.formattedPermanentAddress;
                  return (
                    <CommitteeMemberCard
                      key={doc.id}
                      member={{
                        doctorId: doc.id,
                        name: displayName,
                        designation: `${blockName} ${t('blockMemberBadge')}`.trim(),
                        photo: doc.photo,
                        phone: doc.phone,
                        email: doc.email,
                        address,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Past & Future Events Showcase */}
      <section id="events" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-20 bg-[#fbfdfd] border-t border-[#dce8ec]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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

            <div className="flex flex-col items-start md:items-end gap-3 self-start md:self-auto max-w-full">
              <Link to="/events" className="hidden md:inline-block shrink-0">
                <Button variant="outline" size="md">
                  {t('seeAllEvents')}
                </Button>
              </Link>

              {/* Filter Tabs */}
              <div className="inline-flex p-1 bg-[#eef7f8] rounded-xl border border-[#dce8ec] overflow-x-auto max-w-full">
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

          <div className="mt-6 flex justify-center md:hidden">
            <Link to="/events" className="w-full sm:w-auto">
              <Button variant="outline" size="md" className="w-full sm:w-auto">
                {t('seeAllEvents')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Registered Local Doctors Directory Preview */}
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

            <div className="hidden md:flex md:flex-wrap md:items-center md:gap-3 shrink-0">
              <Link to="/register-doctor">
                <Button variant="primary" size="md" icon={Stethoscope}>
                  {t('registerDoctorNow')}
                </Button>
              </Link>
              <Link to="/doctors">
                <Button variant="outline" size="md">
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
            <div className="bg-white rounded-2xl border border-[#dce8ec] shadow-xs p-3.5 sm:p-5 w-full sm:w-fit sm:max-w-full">
              <div className="grid grid-cols-3 gap-2.5 sm:flex sm:flex-wrap sm:justify-start sm:gap-3.5">
                {verifiedDoctors.slice(0, 10).map((doctor) => (
                  <DoctorCard key={doctor.id} doctor={doctor} />
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap items-center gap-3 md:hidden">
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
      </section>

      {/* 5. State Committees & Organizational Network */}
      <section id="states" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-20 bg-white border-t border-[#dce8ec]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left sm:text-center max-w-2xl sm:mx-auto mb-10 sm:mb-12">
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
        </div>
      </section>

      {/* 6. About Section (Mission & Principles) */}
      <section id="about" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-20 border-t border-[#dce8ec]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
                <Link to="/about" className="w-full sm:w-auto">
                  <Button variant="outline" size="md" icon={ArrowRight} className="w-full sm:w-auto">
                    {t('navAboutOrg')}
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
        </div>
      </section>

      {/* 6B. Our Ideals, Ethical Oath & Global Perspectives */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-[#0d2d46] via-[#123b5d] to-[#176b87] text-white border-t border-[#0d2d46]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-8 sm:mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
              <ScrollText className="w-3.5 h-3.5" />
              <span>{homeHighlights.kicker}</span>
            </span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black mt-3 leading-tight">
              {homeHighlights.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#d5e5ed] mt-2 leading-relaxed">
              {homeHighlights.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {homeHighlights.cards.map((card, idx) => {
              const Icon = idx === 0 ? ScrollText : idx === 1 ? Award : ShieldCheck;
              return (
                <Link
                  key={card.to}
                  to={card.to}
                  className="group bg-white/10 backdrop-blur-xs rounded-2xl border border-white/15 p-6 hover:bg-white/15 hover:border-[#f2b84b]/60 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="px-2.5 py-1 rounded-full bg-[#159a87]/30 border border-[#159a87]/40 text-[#d9f0eb] text-[11px] font-bold uppercase tracking-wider">
                        {card.badge}
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-white/10 text-[#f2b84b] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="text-lg font-black text-white group-hover:text-[#f2b84b] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#d5e5ed] mt-2 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-white/15 flex items-center justify-between text-xs font-bold text-[#f2b84b]">
                    <span>{card.cta}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Digital Features & Services (Cards Grid) */}
      <section id="services" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-20 bg-[#eef7f8]/60 border-y border-[#dce8ec]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left sm:text-center max-w-2xl sm:mx-auto mb-10 sm:mb-12">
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

      {/* Call to Action Banner (Dedicated to Doctor Registration) */}
      <section id="contact" className="scroll-mt-16 sm:scroll-mt-20 py-12 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#123b5d] via-[#176b87] to-[#123b5d] text-white rounded-3xl p-6 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8 shadow-2xl">
          <div className="space-y-2 text-left">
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
