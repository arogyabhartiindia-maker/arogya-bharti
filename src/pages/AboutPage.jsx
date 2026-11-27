import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Stethoscope,
  Users,
  Globe,
  Award,
  HeartPulse,
  ArrowRight,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { Button } from '../components/Button';

export function AboutPage() {
  const { lang, t } = useLanguage();

  const missionPoints = [t('about1'), t('about2'), t('about3'), t('about4')];

  const pillars = [
    {
      icon: HeartPulse,
      title:
        lang === 'bn'
          ? 'প্রতিরোধমূলক স্বাস্থ্যসেবা'
          : lang === 'hi'
          ? 'निवारक स्वास्थ्य सेवा'
          : 'Preventive Healthcare',
      desc:
        lang === 'bn'
          ? 'গ্রামীণ পর্যায়ে নিয়মিত স্বাস্থ্য শিবির, স্ক্রিনিং এবং প্রাথমিক রোগ প্রতিরোধ সম্পর্কে জনসচেতনতা।'
          : lang === 'hi'
          ? 'ग्रामीण स्तर पर नियमित स्वास्थ्य शिविर, स्क्रीनिंग और प्राथमिक रोग रोकथाम के प्रति जन-जागरूकता।'
          : 'Regular health camps, basic screening, and community awareness for early prevention at the village level.',
    },
    {
      icon: Users,
      title:
        lang === 'bn'
          ? 'সংগঠিত চিকিৎসক নেটওয়ার্ক'
          : lang === 'hi'
          ? 'संगठित चिकित्सक नेटवर्क'
          : 'Unified Practitioner Network',
      desc:
        lang === 'bn'
          ? 'জাতীয়, রাজ্য, জেলা ও ব্লক স্তরের কমিটির মাধ্যমে গ্রামীণ চিকিৎসকদের একত্রিত ও স্বচ্ছ সমন্বয়।'
          : lang === 'hi'
          ? 'राष्ट्रीय, राज्य, जिला और ब्लॉक स्तर की समितियों के माध्यम से ग्रामीण चिकित्सकों का संगठित समन्वय।'
          : 'Structured coordination across National, State, District, and Block committees for rural health workers.',
    },
    {
      icon: Award,
      title:
        lang === 'bn'
          ? 'দক্ষতা উন্নয়ন ও প্রশিক্ষণ'
          : lang === 'hi'
          ? 'कौशल विकास एवं प्रशिक्षण'
          : 'Training & Capacity Building',
      desc:
        lang === 'bn'
          ? 'অনুমোদিত কর্মশালা, প্রাথমিক চিকিৎসা নির্দেশিকা এবং জরুরি রেফারেল প্রোটোকল বিষয়ে নিয়মিত শিক্ষা।'
          : lang === 'hi'
          ? 'मान्यता प्राप्त कार्यशालाओं, प्राथमिक उपचार दिशानिर्देशों और आपातकालीन रेफरल प्रोटोकॉल पर नियमित शिक्षा।'
          : 'Continuous workshops, first-aid orientation, and timely institutional referral protocols.',
    },
    {
      icon: Globe,
      title:
        lang === 'bn'
          ? 'বহুভাষিক ডিজিটাল পোর্টাল'
          : lang === 'hi'
          ? 'बहुभाषी डिजिटल पोर्टल'
          : 'Multilingual Digital Portal',
      desc:
        lang === 'bn'
          ? 'বাংলা, হিন্দি ও ইংরেজিতে সহজলভ্য তথ্য, QR-ভিত্তিক ডিজিটাল পরিচয় এবং স্বচ্ছ যাচাই ব্যবস্থা।'
          : lang === 'hi'
          ? 'बांग्ला, हिंदी और अंग्रेजी में सुलभ जानकारी, QR-आधारित डिजिटल पहचान और पारदर्शी सत्यापन।'
          : 'Accessible information in Bengali, Hindi, and English with QR-enabled digital verification.',
    },
  ];

  return (
    <div className="w-full">
      {/* Page Banner */}
      <section className="bg-gradient-to-br from-[#123b5d] via-[#154d73] to-[#176b87] text-white py-12 sm:py-16 border-b border-[#0d2d46]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            {t('aboutKicker')}
          </span>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black mt-3 leading-tight max-w-3xl">
            {t('navAboutOrg')}
          </h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-3 max-w-2xl leading-relaxed">
            {t('aboutText')}
          </p>
        </div>
      </section>

      {/* Mission & Overview */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#dce8ec] p-6 sm:p-8 shadow-xs">
            <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
              {t('aboutTitle')}
            </span>
            <h2 className="text-xl sm:text-3xl font-black text-[#123b5d] mt-1.5">
              {t('org')}
            </h2>
            <p className="text-sm sm:text-base text-[#38566b] mt-4 leading-relaxed">
              {t('heroText')}
            </p>
            <div className="mt-6 space-y-3">
              {missionPoints.map((point, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-xl bg-[#eef7f8] border border-[#dce8ec]"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#159a87] shrink-0 mt-0.5" />
                  <span className="text-sm font-semibold text-[#123b5d]">{point}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0d2d46] text-white rounded-2xl p-6 sm:p-8 shadow-md space-y-5">
            <span className="text-xs font-black uppercase tracking-wider text-[#f2b84b]">
              {t('principles')}
            </span>
            <h3 className="text-xl sm:text-2xl font-black leading-snug">
              {t('principle1')} • {t('principle2')} • {t('principle3')}
            </h3>
            <p className="text-sm text-[#bfd1dc] leading-relaxed">{t('principlesText')}</p>
            <div className="pt-2 space-y-3 border-t border-white/10 text-xs sm:text-sm text-[#d5e5ed]">
              <div>
                <strong className="text-white">{t('principle1')}:</strong> {t('principle1d')}
              </div>
              <div>
                <strong className="text-white">{t('principle2')}:</strong> {t('principle2d')}
              </div>
              <div>
                <strong className="text-white">{t('principle3')}:</strong> {t('principle3d')}
              </div>
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/organisation/national-committee">
                <Button variant="primary" size="sm" icon={ArrowRight}>
                  {t('navOrganisation')}
                </Button>
              </Link>
              <Link to="/register-doctor">
                <Button variant="outline" size="sm" icon={Stethoscope} className="bg-white">
                  {t('doctorRegister')}
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Core Pillars */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#dce8ec] p-5 hover:border-[#159a87] hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-black text-[#123b5d]">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#607586] mt-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
