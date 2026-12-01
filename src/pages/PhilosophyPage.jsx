import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  BookOpen,
  HeartHandshake,
  Scale,
  ArrowRight,
  ScrollText,
  Stethoscope,
  Globe,
  AlertTriangle,
  Award,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { Button } from '../components/Button';
import {
  oathContent,
  bethuneContent,
  perspectivesContent,
  getLocalizedContent,
} from '../data/orgContent';

export function PhilosophyPage() {
  const { lang, t } = useLanguage();
  const location = useLocation();

  const oath = getLocalizedContent(oathContent, lang);
  const bethune = getLocalizedContent(bethuneContent, lang);
  const perspectives = getLocalizedContent(perspectivesContent, lang);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const timer = setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [location.hash]);

  const navPills = [
    {
      href: '#oath',
      label: lang === 'bn' ? '১০ দফা শপথ' : lang === 'hi' ? '10-सूत्रीय शपथ' : '10-Point Oath',
    },
    {
      href: '#bethune',
      label: lang === 'bn' ? 'ডা. নরম্যান বেথুন' : lang === 'hi' ? 'डॉ. नॉर्मन बेथ्यून' : 'Dr. Norman Bethune',
    },
    {
      href: '#perspectives',
      label: lang === 'bn' ? 'WHO ও IMA দৃষ্টিভঙ্গি' : lang === 'hi' ? 'WHO और IMA दृष्टिकोण' : 'WHO & IMA Perspectives',
    },
    {
      href: '#charter',
      label: lang === 'bn' ? 'সাংগঠনিক সনদ' : lang === 'hi' ? 'संगठनात्मक चार्टर' : 'Ethical Charter',
    },
  ];

  const charterItems = [
    {
      icon: ShieldCheck,
      title:
        lang === 'bn'
          ? 'নৈতিক ও আইনি দায়বদ্ধতা'
          : lang === 'hi'
          ? 'नैतिक और कानूनी उत्तरदायित्व'
          : 'Ethical & Legal Compliance',
      desc:
        lang === 'bn'
          ? 'সংগঠনের সমস্ত কার্যক্রম প্রযোজ্য আইন এবং স্বীকৃত যোগ্যতার সীমার মধ্যে পরিচালিত হয়। সদস্যপদ কোনো সরকারি লাইসেন্সের বিকল্প নয়।'
          : lang === 'hi'
          ? 'संगठन की सभी गतिविधियाँ लागू कानूनों और मान्यता प्राप्त योग्यता की सीमा के भीतर संचालित होती हैं।'
          : 'All organizational activities operate strictly within applicable healthcare laws and recognized qualification boundaries.',
    },
    {
      icon: HeartHandshake,
      title:
        lang === 'bn'
          ? 'সেবা ও সহমর্মিতা'
          : lang === 'hi'
          ? 'सेवा और संवेदनशीलता'
          : 'Community Service First',
      desc:
        lang === 'bn'
          ? 'প্রান্তিক ও গ্রামীণ মানুষের কাছে সঠিক স্বাস্থ্যতথ্য, প্রাথমিক সচেতনতা এবং সময়মতো সরকারি হাসপাতালে রেফারেল পৌঁছে দেওয়া।'
          : lang === 'hi'
          ? 'ग्रामीण और वंचित समुदायों तक सही स्वास्थ्य जानकारी, प्राथमिक जागरूकता और समय पर रेफरल पहुँचाना।'
          : 'Reaching underserved rural communities with accurate health awareness, preventive guidance, and timely institutional referrals.',
    },
    {
      icon: BookOpen,
      title:
        lang === 'bn'
          ? 'নিরবচ্ছিন্ন শিক্ষা ও প্রশিক্ষণ'
          : lang === 'hi'
          ? 'निरंतर शिक्षा एवं प्रशिक्षण'
          : 'Continuous Learning',
      desc:
        lang === 'bn'
          ? 'স্বাস্থ্যকর্মীদের নিয়মিত কর্মশালা, প্রাথমিক ট্রমা কেয়ার, পুষ্টি এবং জনস্বাস্থ্য সচেতনতা বিষয়ে প্রশিক্ষণ প্রদান।'
          : lang === 'hi'
          ? 'स्वास्थ्य कर्मियों को नियमित कार्यशालाओं, प्राथमिक देखभाल, पोषण और जनस्वास्थ्य जागरूकता का प्रशिक्षण।'
          : 'Empowering rural health workers through structured workshops on hygiene, nutrition, first aid, and public health.',
    },
    {
      icon: Scale,
      title:
        lang === 'bn'
          ? 'স্বচ্ছতা ও ডিজিটাল পরিচয়'
          : lang === 'hi'
          ? 'पारदर्शिता और डिजिटल पहचान'
          : 'Transparency & Accountability',
      desc:
        lang === 'bn'
          ? 'প্রতিটি নিবন্ধিত সদস্যের তথ্য যাচাইকরণ, QR কোড যুক্ত ডিজিটাল পরিচয়পত্র এবং উন্মুক্ত রাজ্য ও জেলা তালিকা।'
          : lang === 'hi'
          ? 'प्रत्येक पंजीकृत सदस्य का सत्यापन, QR कोड युक्त डिजिटल पहचान पत्र और पारदर्शी राज्य एवं जिला सूची।'
          : 'Verified member records, QR-verifiable digital IDs, and transparent state and district organizational directories.',
    },
  ];

  return (
    <div className="w-full">
      {/* Banner */}
      <section className="bg-gradient-to-br from-[#123b5d] via-[#154d73] to-[#176b87] text-white py-12 sm:py-16 border-b border-[#0d2d46]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            <ScrollText className="w-3.5 h-3.5" />
            <span>{t('principles')}</span>
          </span>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black mt-3 max-w-4xl leading-tight">
            {t('navPhilosophy')}
          </h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-3 max-w-3xl leading-relaxed">
            {t('principlesText')}
          </p>

          {/* Quick section jump pills */}
          <div className="mt-6 flex flex-wrap gap-2">
            {navPills.map((pill) => (
              <a
                key={pill.href}
                href={pill.href}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-[#159a87] border border-white/15 text-xs font-bold text-white transition-colors"
              >
                {pill.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* ================================================================= */}
        {/* 1. OUR 10-POINT ETHICAL OATH                                      */}
        {/* ================================================================= */}
        <section id="oath" className="scroll-mt-24">
          <div className="bg-white rounded-3xl border border-[#dce8ec] shadow-sm overflow-hidden">
            {/* Oath Header */}
            <div className="bg-gradient-to-r from-[#123b5d] to-[#176b87] text-white p-6 sm:p-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{oath.kicker}</span>
              </span>
              <h2 className="text-xl sm:text-3xl font-black mt-3 leading-snug">
                {oath.title}
              </h2>
              <p className="text-sm sm:text-base text-[#d5e5ed] mt-2 font-medium">
                {oath.lead}
              </p>
            </div>

            {/* 10 Oath Points */}
            <div className="p-6 sm:p-10 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {oath.points.map((point, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#fbfdfd] border border-[#dce8ec] hover:border-[#159a87]/60 transition-colors"
                  >
                    <span className="w-7 h-7 rounded-xl bg-[#eef7f8] text-[#159a87] border border-[#159a87]/20 text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-[#183247] leading-relaxed font-medium">
                      {point}
                    </p>
                  </div>
                ))}
              </div>

              {/* Closing Oath Statement & Motto */}
              <div className="rounded-2xl bg-gradient-to-br from-[#eef7f8] to-[#e5f5f1] border border-[#b2e2d7] p-6 sm:p-8 space-y-4">
                <p className="text-sm sm:text-base font-bold text-[#123b5d] leading-relaxed">
                  {oath.closingBelief}
                </p>
                <p className="text-xs sm:text-sm text-[#38566b] leading-relaxed">
                  {oath.closingAction}
                </p>

                <div className="pt-4 border-t border-[#159a87]/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#159a87]">
                      {oath.pledgeTitle}
                    </span>
                    <div className="mt-1 space-y-0.5">
                      {oath.pledgeLines.map((line, i) => (
                        <p key={i} className="text-sm sm:text-base font-black text-[#123b5d]">
                          {line}
                        </p>
                      ))}
                    </div>
                    <p className="text-xs text-[#526b7b] mt-2">{oath.pledgeFooter}</p>
                  </div>

                  <div className="shrink-0 bg-white rounded-xl border border-[#dce8ec] px-4 py-3 text-left md:text-right shadow-2xs">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#607586]">
                      {oath.signatoryLabel}
                    </span>
                    <strong className="block text-xs sm:text-sm font-black text-[#123b5d] mt-0.5">
                      {oath.signatoryName}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2. DR. HENRY NORMAN BETHUNE — OUR GUIDING IDEAL                   */}
        {/* ================================================================= */}
        <section id="bethune" className="scroll-mt-24">
          <div className="bg-white rounded-3xl border border-[#dce8ec] p-6 sm:p-10 shadow-xs space-y-8">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 border-b border-[#dce8ec] pb-6">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eef7f8] text-[#159a87] text-xs font-black uppercase tracking-wider">
                  <Award className="w-3.5 h-3.5" />
                  <span>{bethune.kicker}</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#123b5d] mt-3">
                  {bethune.title}
                </h2>
                <p className="text-xs sm:text-sm font-bold text-[#176b87] mt-1">
                  {bethune.subtitle}
                </p>
                <p className="text-sm text-[#38566b] mt-4 leading-relaxed">
                  {bethune.intro}
                </p>
              </div>

              <div className="shrink-0 rounded-2xl bg-[#0d2d46] text-white p-5 lg:w-72 space-y-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#f2b84b]">
                  {lang === 'bn'
                    ? 'সংক্ষিপ্ত পরিচিতি'
                    : lang === 'hi'
                    ? 'संक्षिप्त परिचय'
                    : 'Key Milestones'}
                </span>
                <ul className="text-xs text-[#d5e5ed] space-y-1.5 pt-1">
                  <li>
                    <strong className="text-white">1890:</strong>{' '}
                    {lang === 'bn'
                      ? 'গ্রেভেনহার্স্ট, অন্টারিও, কানাডায় জন্ম'
                      : lang === 'hi'
                      ? 'ग्रेवेनहर्स्ट, ओंटारियो, कनाडा में जन्म'
                      : 'Born in Gravenhurst, Ontario, Canada'}
                  </li>
                  <li>
                    <strong className="text-white">1936–37:</strong>{' '}
                    {lang === 'bn'
                      ? 'স্পেনে বিশ্বের প্রথম ভ্রাম্যমাণ ব্লাড ট্রান্সফিউশন ইউনিট'
                      : lang === 'hi'
                      ? 'स्पेन में विश्व की पहली मोबाइल ब्लड ट्रांसफ्यूजन सेवा'
                      : 'World’s 1st Mobile Blood Transfusion Service (Spain)'}
                  </li>
                  <li>
                    <strong className="text-white">1938–39:</strong>{' '}
                    {lang === 'bn'
                      ? 'চীনে যুদ্ধক্ষেত্রের কাছে ভ্রাম্যমাণ হাসপাতাল ও চিকিৎসা প্রশিক্ষণ'
                      : lang === 'hi'
                      ? 'चीन में मोबाइल अस्पताल व चिकित्सा प्रशिक्षण'
                      : 'Mobile hospitals & medical training in China'}
                  </li>
                  <li>
                    <strong className="text-white">1939:</strong>{' '}
                    {lang === 'bn'
                      ? 'হেবেই, চীনে মানবসেবায় আত্মত্যাগ (৪৯ বছর বয়সে)'
                      : lang === 'hi'
                      ? 'हेबेई, चीन में 49 वर्ष की आयु में बलिदान'
                      : 'Passed away in Hebei, China at age 49'}
                  </li>
                </ul>
              </div>
            </div>

            {/* Contributions & War-Zone Service */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {bethune.sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[#fbfdfd] border border-[#dce8ec] p-6 space-y-4"
                >
                  <h3 className="text-lg font-black text-[#123b5d] flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-[#159a87] shrink-0" />
                    <span>{sec.heading}</span>
                  </h3>
                  <div className="space-y-4">
                    {sec.items.map((item, iIdx) => (
                      <div key={iIdx} className="space-y-1">
                        <h4 className="text-sm font-bold text-[#123b5d]">{item.label}</h4>
                        <p className="text-xs sm:text-sm text-[#38566b] leading-relaxed">
                          {item.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Death & Legacy */}
            <div className="rounded-2xl bg-[#eef7f8] border border-[#dce8ec] p-6">
              <h3 className="text-base sm:text-lg font-black text-[#123b5d] mb-2">
                {bethune.legacyTitle}
              </h3>
              <p className="text-xs sm:text-sm text-[#38566b] leading-relaxed">
                {bethune.legacyText}
              </p>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 3. WHO & IMA PERSPECTIVES ON RURAL HEALTHCARE WORKERS             */}
        {/* ================================================================= */}
        <section id="perspectives" className="scroll-mt-24 space-y-6">
          <div className="max-w-3xl">
            <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
              {perspectives.kicker}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#123b5d] mt-1">
              {perspectives.title}
            </h2>
            <p className="text-sm text-[#607586] mt-1.5 leading-relaxed">
              {perspectives.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* WHO Column */}
            <div className="bg-white rounded-3xl border border-[#dce8ec] p-6 sm:p-8 shadow-xs flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e5f5f1] text-[#087865] text-xs font-black uppercase tracking-wider">
                  <Globe className="w-3.5 h-3.5" />
                  <span>{perspectives.who.badge}</span>
                </span>
                <h3 className="text-lg sm:text-xl font-black text-[#123b5d]">
                  {perspectives.who.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#38566b] leading-relaxed">
                  {perspectives.who.summary}
                </p>

                <div className="space-y-3 pt-2">
                  {perspectives.who.points.map((pt, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-[#fbfdfd] border border-[#dce8ec] space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#159a87] shrink-0" />
                        <h4 className="text-sm font-bold text-[#123b5d]">{pt.title}</h4>
                      </div>
                      <p className="text-xs sm:text-sm text-[#526b7b] leading-relaxed pl-6">
                        {pt.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* IMA Column */}
            <div className="bg-white rounded-3xl border border-[#dce8ec] p-6 sm:p-8 shadow-xs flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-black uppercase tracking-wider">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{perspectives.ima.badge}</span>
                </span>
                <h3 className="text-lg sm:text-xl font-black text-[#123b5d]">
                  {perspectives.ima.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#38566b] leading-relaxed">
                  {perspectives.ima.summary}
                </p>

                <div className="space-y-3 pt-2">
                  {perspectives.ima.points.map((pt, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-[#fbfdfd] border border-[#dce8ec] space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#123b5d] shrink-0" />
                        <h4 className="text-sm font-bold text-[#123b5d]">{pt.title}</h4>
                      </div>
                      <p className="text-xs sm:text-sm text-[#526b7b] leading-relaxed pl-6">
                        {pt.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Harmonization Bridge Banner */}
          <div className="rounded-2xl bg-[#0d2d46] text-white p-6 sm:p-8 shadow-md">
            <h3 className="text-base sm:text-lg font-black text-[#f2b84b] mb-2">
              {perspectives.bridgeTitle}
            </h3>
            <p className="text-xs sm:text-sm text-[#d5e5ed] leading-relaxed">
              {perspectives.bridgeText}
            </p>
          </div>
        </section>

        {/* ================================================================= */}
        {/* 4. ORGANIZATIONAL CHARTER & DISCLAIMER                            */}
        {/* ================================================================= */}
        <section id="charter" className="scroll-mt-24 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {charterItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl border border-[#dce8ec] p-6 sm:p-7 shadow-xs hover:border-[#159a87] transition-all"
                >
                  <div className="flex items-center gap-3.5 mb-3">
                    <div className="w-11 h-11 rounded-xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h2 className="text-lg font-black text-[#123b5d]">{item.title}</h2>
                  </div>
                  <p className="text-sm text-[#38566b] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Legal & Ethical Notice Box */}
          <div className="rounded-2xl bg-[#eef7f8] border border-[#dce8ec] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-3xl">
              <h3 className="text-base sm:text-lg font-black text-[#123b5d] mb-2">
                {lang === 'bn'
                  ? 'সাংগঠনিক ঘোষণাপত্র'
                  : lang === 'hi'
                  ? 'संगठनात्मक घोषणा'
                  : 'Organizational Charter Note'}
              </h3>
              <p className="text-xs sm:text-sm text-[#38566b] leading-relaxed">{t('disclaimer')}</p>
            </div>
            <Link to="/about" className="shrink-0">
              <Button variant="primary" size="md" icon={ArrowRight}>
                {t('navAboutOrg')}
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
