import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Award, ShieldCheck, Users, MapPin, Building2, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useDoctors } from '../hooks/useDoctors';
import { Loader } from '../components/Loader';
import { Button } from '../components/Button';

export function NationalCommitteePage() {
  const { lang, t } = useLanguage();
  const { doctors, loading } = useDoctors();

  const verifiedDoctors = useMemo(
    () => doctors.filter((doc) => doc.isVerified || doc.verificationStatus === 'VERIFIED'),
    [doctors]
  );

  const featuredMembers = useMemo(() => {
    const blockLeaders = verifiedDoctors.filter((d) => d.isBlockMember);
    return (blockLeaders.length > 0 ? blockLeaders : verifiedDoctors).slice(0, 6);
  }, [verifiedDoctors]);

  const committeeWings = [
    {
      title:
        lang === 'bn'
          ? 'জাতীয় কার্যনির্বাহী কমিটি'
          : lang === 'hi'
          ? 'राष्ट्रीय कार्यकारिणी समिति'
          : 'National Executive Committee',
      role:
        lang === 'bn'
          ? 'কেন্দ্রীয় নীতি ও দিকনির্দেশনা'
          : lang === 'hi'
          ? 'केंद्रीय नीति एवं मार्गदर्शन'
          : 'Central Policy & Direction',
      desc:
        lang === 'bn'
          ? 'সর্বভারতীয় সাংগঠনিক কাঠামো পরিচালনা, রাজ্য কমিটি অনুমোদন এবং বার্ষিক স্বাস্থ্য কর্মসূচি নির্ধারণ।'
          : lang === 'hi'
          ? 'अखिल भारतीय संगठनात्मक ढांचे का संचालन, राज्य समितियों का अनुमोदन और वार्षिक स्वास्थ्य कार्यक्रम निर्धारण।'
          : 'Governs national organizational policy, state unit charters, and annual nationwide health camp calendars.',
    },
    {
      title:
        lang === 'bn'
          ? 'চিকিৎসক যাচাই ও শৃঙ্খলা পর্ষদ'
          : lang === 'hi'
          ? 'चिकित्सक सत्यापन एवं अनुशासन बोर्ड'
          : 'Verification & Ethics Board',
      role:
        lang === 'bn'
          ? 'ডিজিটাল পরিচয় ও নৈতিক মানদণ্ড'
          : lang === 'hi'
          ? 'डिजिटल पहचान एवं नैतिक मानदंड'
          : 'Digital Identity & Ethics',
      desc:
        lang === 'bn'
          ? 'নিবন্ধিত চিকিৎসকদের নথিপত্র যাচাই, QR পরিচয়পত্র অনুমোদন এবং পেশাগত নৈতিকতা তদারকি।'
          : lang === 'hi'
          ? 'पंजीकृत चिकित्सकों के दस्तावेज़ सत्यापन, QR पहचान पत्र अनुमोदन और नैतिक मानदंडों की निगरानी।'
          : 'Oversees practitioner credential verification, QR ID card issuance, and adherence to ethical guidelines.',
    },
    {
      title:
        lang === 'bn'
          ? 'জাতীয় প্রশিক্ষণ ও সচেতনতা সেল'
          : lang === 'hi'
          ? 'राष्ट्रीय प्रशिक्षण एवं जागरूकता प्रकोष्ठ'
          : 'National Training & Awareness Cell',
      role:
        lang === 'bn'
          ? 'দক্ষতা উন্নয়ন ও কর্মশালা'
          : lang === 'hi'
          ? 'कौशल विकास एवं कार्यशालाएं'
          : 'Workshops & Public Health',
      desc:
        lang === 'bn'
          ? 'প্রাথমিক চিকিৎসা, মা ও শিশু যত্ন এবং প্রতিরোধমূলক জনস্বাস্থ্য বিষয়ক প্রশিক্ষণ মডিউল তৈরি ও পরিচালনা।'
          : lang === 'hi'
          ? 'प्राथमिक उपचार, मातृ एवं शिशु देखभाल और निवारक जनस्वास्थ्य प्रशिक्षण मॉड्यूल का संचालन।'
          : 'Designs and coordinates training modules on first aid, maternal care, and preventive community health.',
    },
  ];

  return (
    <div className="w-full">
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-[#123b5d] to-[#176b87] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            <span>{t('navOrganisation')}</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mt-3">{t('navNationalCommittee')}</h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-2 max-w-2xl">
            {t('topline')} — {t('org')}
          </p>

          {/* Organisation Sub-Navigation Pills */}
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              to="/organisation/national-committee"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-[#159a87] text-white shadow-xs"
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

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* National Wings */}
        <div>
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                {t('org')}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#123b5d] mt-1">
                {lang === 'bn'
                  ? 'জাতীয় কমিটির শাখাসমূহ'
                  : lang === 'hi'
                  ? 'राष्ट्रीय समिति के प्रकोष्ठ'
                  : 'National Committee Wings'}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {committeeWings.map((wing, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#dce8ec] p-6 shadow-xs hover:border-[#159a87] transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center mb-4">
                  {idx === 0 ? (
                    <Building2 className="w-5 h-5" />
                  ) : idx === 1 ? (
                    <ShieldCheck className="w-5 h-5" />
                  ) : (
                    <Users className="w-5 h-5" />
                  )}
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#159a87]">
                  {wing.role}
                </span>
                <h3 className="text-lg font-black text-[#123b5d] mt-1">{wing.title}</h3>
                <p className="text-sm text-[#607586] mt-2 leading-relaxed">{wing.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Verified Representatives */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-[#dce8ec]">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                {t('navNationalCommittee')}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#123b5d] mt-1">
                {lang === 'bn'
                  ? 'যাচাইকৃত প্রতিনিধি ও সদস্যবৃন্দ'
                  : lang === 'hi'
                  ? 'सत्यापित प्रतिनिधि एवं सदस्य'
                  : 'Verified Representatives & Members'}
              </h2>
            </div>
            <Link to="/doctors">
              <Button variant="outline" size="sm" icon={ArrowRight}>
                {t('navDoctorsDirectory')}
              </Button>
            </Link>
          </div>

          {loading ? (
            <Loader />
          ) : featuredMembers.length === 0 ? (
            <div className="bg-[#eef7f8] border border-[#dce8ec] rounded-2xl p-8 text-center text-sm text-[#607586]">
              {t('noMembersFound')}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredMembers.map((doc) => {
                const name = doc.getDisplayName ? doc.getDisplayName(lang) : doc.fullName;
                return (
                  <Link
                    key={doc.id}
                    to={`/doctors/${doc.id}`}
                    className="bg-white rounded-2xl border border-[#dce8ec] p-5 hover:border-[#159a87] hover:shadow-md transition-all flex items-start gap-4"
                  >
                    <img
                      src={doc.photoUrl || '/logo.png'}
                      alt={name}
                      className="w-14 h-14 rounded-xl object-cover border border-[#dce8ec] shrink-0 bg-[#eef7f8]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm sm:text-base font-black text-[#123b5d] truncate">
                          {name}
                        </h3>
                        <CheckCircle2 className="w-4 h-4 text-[#159a87] shrink-0" />
                      </div>
                      <p className="text-xs font-semibold text-[#159a87] truncate mt-0.5">
                        {doc.specialization || t('blockMemberBadge')}
                      </p>
                      <p className="text-xs text-[#607586] flex items-center gap-1 mt-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-[#123b5d]" />
                        <span className="truncate">
                          {[doc.district, doc.state].filter(Boolean).join(', ')}
                        </span>
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
