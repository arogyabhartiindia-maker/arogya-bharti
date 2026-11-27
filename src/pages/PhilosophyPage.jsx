import { Link } from 'react-router-dom';
import { ShieldCheck, BookOpen, HeartHandshake, Scale, ArrowRight } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { Button } from '../components/Button';

export function PhilosophyPage() {
  const { lang, t } = useLanguage();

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
      <section className="bg-gradient-to-br from-[#123b5d] to-[#176b87] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            {t('principles')}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mt-3">{t('navPhilosophy')}</h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-3 max-w-2xl leading-relaxed">
            {t('principlesText')}
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
        <div className="mt-10 rounded-2xl bg-[#eef7f8] border border-[#dce8ec] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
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
  );
}
