import { Link } from 'react-router-dom';
import { Award, Quote, Users, ArrowRight } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { Button } from '../components/Button';

export function LeadershipPage() {
  const { lang, t } = useLanguage();

  const messageTitle =
    lang === 'bn'
      ? 'জাতীয় সভাপতির বার্তা'
      : lang === 'hi'
      ? 'राष्ट्रीय अध्यक्ष का संदेश'
      : "National President's Message";

  const messageParagraphs =
    lang === 'bn'
      ? [
          'ভারতের গ্রামীণ স্বাস্থ্যব্যবস্থায় স্থানীয় স্বাস্থ্যপরিষেবকদের ভূমিকা অত্যন্ত গুরুত্বপূর্ণ। আমাদের লক্ষ্য হলো সারা দেশের গ্রামীণ চিকিৎসকদের একটি স্বচ্ছ, নৈতিক এবং সংগঠিত ডিজিটাল মঞ্চের অধীনে নিয়ে আসা।',
          'আরোগ্য ভারতী গ্রামীণ স্বাস্থ্য পরিসেবকের মাধ্যমে আমরা নিয়মিত প্রশিক্ষণ, জনস্বাস্থ্য সচেতনতা, এবং রাজ্য-জেলা-ব্লক স্তরের সমন্বয়কে আরও শক্তিশালী করছি যাতে প্রান্তিক মানুষের দোরগোড়ায় সঠিক স্বাস্থ্যতথ্য ও প্রাথমিক সহায়তা পৌঁছে দেওয়া যায়।',
        ]
      : lang === 'hi'
      ? [
          'भारत की ग्रामीण स्वास्थ्य प्रणाली में स्थानीय स्वास्थ्य कार्यकर्ताओं की भूमिका अत्यंत महत्वपूर्ण है। हमारा उद्देश्य देश भर के ग्रामीण चिकित्सकों को एक पारदर्शी, नैतिक और संगठित डिजिटल मंच के अंतर्गत लाना है।',
          'आरोग्य भारती ग्रामीण स्वास्थ्य परिसेवक के माध्यम से हम नियमित प्रशिक्षण, जनस्वास्थ्य जागरूकता और राज्य-जिला-ब्लॉक स्तर के समन्वय को सशक्त कर रहे हैं ताकि अंतिम व्यक्ति तक सही स्वास्थ्य जानकारी पहुँच सके।',
        ]
      : [
          'Local healthcare workers form the backbone of primary health awareness in rural India. Our mission is to unite rural practitioners across the country under a transparent, ethical, and well-coordinated digital platform.',
          'Through Arogya Bharti Grameen Swasthya Parisheba, we are strengthening continuous training, preventive health camps, and state-district-block coordination so accurate health guidance and timely referrals reach every village.',
        ];

  const leadershipRoles = [
    {
      role:
        lang === 'bn'
          ? 'জাতীয় কার্যনির্বাহী পর্ষদ'
          : lang === 'hi'
          ? 'राष्ट्रीय कार्यकारिणी परिषद'
          : 'National Executive Council',
      desc:
        lang === 'bn'
          ? 'জাতীয় স্তরের নীতি নির্ধারণ, রাজ্য কমিটি অনুমোদন এবং সর্বভারতীয় স্বাস্থ্য কর্মসূচির তত্ত্বাবধান।'
          : lang === 'hi'
          ? 'राष्ट्रीय स्तर की नीति निर्धारण, राज्य समितियों का अनुमोदन और अखिल भारतीय स्वास्थ्य कार्यक्रमों का संचालन।'
          : 'National policy guidance, state committee oversight, and nationwide health camp coordination.',
    },
    {
      role:
        lang === 'bn'
          ? 'রাজ্য ও জেলা সমন্বয়কারী'
          : lang === 'hi'
          ? 'राज्य एवं जिला समन्वयक'
          : 'State & District Coordinators',
      desc:
        lang === 'bn'
          ? 'প্রতিটি রাজ্য ও জেলায় চিকিৎসক যাচাইকরণ, স্থানীয় শিবির আয়োজন এবং সদস্য সহায়তা ডেস্ক পরিচালনা।'
          : lang === 'hi'
          ? 'प्रत्येक राज्य और जिले में चिकित्सक सत्यापन, स्थानीय शिविर आयोजन और सदस्य सहायता डेस्क का संचालन।'
          : 'Managing practitioner verification, regional health camps, and local support desks in every state and district.',
    },
    {
      role:
        lang === 'bn'
          ? 'ব্লক প্রতিনিধি দল'
          : lang === 'hi'
          ? 'ब्लॉक प्रतिनिधि दल'
          : 'Block Representatives',
      desc:
        lang === 'bn'
          ? 'গ্রামীণ পর্যায়ে সরাসরি জনসচেতনতা, মা ও শিশু স্বাস্থ্য অভিযান এবং জরুরি রেফারেল সহায়তা।'
          : lang === 'hi'
          ? 'ग्रामीण स्तर पर प्रत्यक्ष जन-जागरूकता, मातृ एवं शिशु स्वास्थ्य अभियान और आपातकालीन रेफरल सहायता।'
          : 'Grassroots outreach, maternal and child health awareness, and direct community referral support.',
    },
  ];

  return (
    <div className="w-full">
      <section className="bg-gradient-to-br from-[#123b5d] to-[#176b87] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            {t('navOrganisation')}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mt-3">{t('navLeadership')}</h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-2 max-w-2xl">
            {t('topline')}
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* President's Message Card */}
        <div className="bg-white rounded-2xl border border-[#dce8ec] p-6 sm:p-10 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0">
              <Quote className="w-6 h-6" />
            </div>
            <div className="space-y-4">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
                  {t('org')}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-[#123b5d] mt-1">
                  {messageTitle}
                </h2>
              </div>
              {messageParagraphs.map((p, idx) => (
                <p key={idx} className="text-sm sm:text-base text-[#38566b] leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Governance Tiers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {leadershipRoles.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-[#dce8ec] p-6 hover:border-[#159a87] transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-[#123b5d] text-[#f2b84b] flex items-center justify-center mb-4">
                {idx === 0 ? <Award className="w-5 h-5" /> : <Users className="w-5 h-5" />}
              </div>
              <h3 className="text-lg font-black text-[#123b5d]">{item.role}</h3>
              <p className="text-sm text-[#607586] mt-2 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/organisation/national-committee">
            <Button variant="primary" size="md" icon={ArrowRight}>
              {t('navNationalCommittee')}
            </Button>
          </Link>
          <Link to="/organisation/state-committees">
            <Button variant="outline" size="md">
              {t('navStateCommittees')}
            </Button>
          </Link>
          <Link to="/organisation/district-committees">
            <Button variant="outline" size="md">
              {t('navDistrictCommittees')}
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
