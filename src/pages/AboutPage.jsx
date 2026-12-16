import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Stethoscope,
  Users,
  Globe,
  Award,
  HeartPulse,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Lock,
  BookOpen,
  ScrollText,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/Button';
import { aboutUsContent, getLocalizedContent } from '../data/orgContent';

export function AboutPage() {
  const { lang, t } = useLanguage();
  const { currentUser, currentDoctor } = useAuth();
  const isLoggedIn = Boolean(currentUser || currentDoctor);
  const content = getLocalizedContent(aboutUsContent, lang);

  const visionIcons = [HeartPulse, BookOpen, Lock];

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
          : 'Accessible information in English, Bengali, and Hindi with QR-enabled digital verification.',
    },
  ];

  return (
    <div className="w-full">
      {/* Page Banner */}
      <section className="bg-gradient-to-br from-[#123b5d] via-[#154d73] to-[#176b87] text-white py-12 sm:py-16 border-b border-[#0d2d46]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            {content.badge}
          </span>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black mt-3 leading-tight max-w-3xl">
            {t('navAboutOrg')}
          </h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-3 max-w-3xl leading-relaxed">
            {content.intro}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {content.values.map((val) => (
              <span
                key={val}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-[#d9f0eb]"
              >
                <Sparkles className="w-3 h-3 text-[#f2b84b]" />
                {val}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Aims & Objectives + Commitment */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Overview & 7 Aims */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#dce8ec] p-6 sm:p-8 shadow-xs">
            <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
              {content.aimsTitle}
            </span>
            <h2 className="text-xl sm:text-3xl font-black text-[#123b5d] mt-1.5">
              {content.headline}
            </h2>
            <p className="text-sm sm:text-base text-[#38566b] mt-3 leading-relaxed">
              {content.belief}
            </p>
            <p className="text-xs font-semibold text-[#607586] mt-4 uppercase tracking-wider">
              {content.aimsSubtitle}
            </p>

            <div className="mt-4 space-y-3">
              {content.aims.map((point, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-[#eef7f8] border border-[#dce8ec]"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#159a87] text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-semibold text-[#123b5d] leading-relaxed">
                    {point}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Our Commitment & Motto */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#0d2d46] text-white rounded-2xl p-6 sm:p-8 shadow-md space-y-5">
              <div className="flex items-center gap-2 text-[#f2b84b]">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <span className="text-xs font-black uppercase tracking-wider">
                  {content.commitmentTitle}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-black leading-snug">
                {content.mottoHeadline}
              </h3>
              <p className="text-sm font-bold text-[#f2b84b] -mt-3">
                {content.mottoSub}
              </p>

              <div className="space-y-3 pt-2 border-t border-white/10">
                {content.commitmentParagraphs.map((para, idx) => (
                  <p key={idx} className="text-xs sm:text-sm text-[#d5e5ed] leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>

              <div className="pt-2 space-y-2.5 border-t border-white/10 text-xs sm:text-sm text-[#d5e5ed]">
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
                <Link to="/philosophy">
                  <Button variant="primary" size="sm" icon={ScrollText}>
                    {t('navPhilosophy')}
                  </Button>
                </Link>
                {!isLoggedIn && (
                  <Link to="/register-doctor">
                    <Button variant="outline" size="sm" icon={Stethoscope} className="bg-white">
                      {t('doctorRegister')}
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-[#eef7f8] border border-[#dce8ec] p-5 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#159a87] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-bold text-[#123b5d] leading-relaxed">
                {content.closingLine}
              </p>
            </div>
          </div>
        </div>

        {/* Vision, Integrated Wellness & Transparent Governance */}
        <div className="pt-4">
          <div className="max-w-3xl mb-6">
            <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
              {t('principles')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#123b5d] mt-1">
              {content.visionTitle}
            </h2>
            <p className="text-sm text-[#607586] mt-1.5">{content.visionSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {content.visionPillars.map((pillar, idx) => {
              const Icon = visionIcons[idx % visionIcons.length];
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-[#dce8ec] p-6 shadow-xs hover:border-[#159a87] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-base sm:text-lg font-black text-[#123b5d]">
                        {pillar.title}
                      </h3>
                    </div>
                    <ul className="space-y-3">
                      {pillar.points.map((pt, pIdx) => (
                        <li
                          key={pIdx}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-[#38566b] leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#159a87] shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4 Core Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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

        {/* Bottom Navigation Bar */}
        <div className="rounded-2xl bg-white border border-[#dce8ec] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-[#123b5d]">{t('navPhilosophy')}</h3>
            <p className="text-xs sm:text-sm text-[#607586] mt-0.5">
              {lang === 'bn'
                ? 'আমাদের ১০ দফা নৈতিক শপথ, ডা. নরম্যান বেথুনের আদর্শ এবং WHO ও IMA দৃষ্টিভঙ্গি পড়ুন।'
                : lang === 'hi'
                ? 'हमारी 10-सूत्रीय नैतिक शपथ, डॉ. नॉर्मन बेथ्यून के आदर्श और WHO व IMA दृष्टिकोण पढ़ें।'
                : 'Read our 10-Point Ethical Oath, Dr. Norman Bethune’s inspiring legacy, and WHO & IMA perspectives.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/philosophy">
              <Button variant="primary" size="sm" icon={ArrowRight}>
                {t('navPhilosophy')}
              </Button>
            </Link>
            <Link to="/organisation/national-committee">
              <Button variant="outline" size="sm">
                {t('navOrganisation')}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
