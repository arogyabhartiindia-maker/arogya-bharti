import { Link } from 'react-router-dom';
import { FileText, CreditCard, ShieldCheck, Stethoscope, ArrowRight } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/Button';

export function DownloadsPage() {
  const { lang, t } = useLanguage();
  const { currentUser, currentDoctor } = useAuth();
  const isLoggedIn = Boolean(currentUser || currentDoctor);

  const resources = [
    {
      icon: Stethoscope,
      title:
        lang === 'bn'
          ? 'চিকিৎসক অনলাইন নিবন্ধন নির্দেশিকা'
          : lang === 'hi'
          ? 'चिकित्सक ऑनलाइन पंजीकरण मार्गदर्शिका'
          : 'Doctor Registration Guide',
      desc:
        lang === 'bn'
          ? 'প্রয়োজনীয় নথিপত্র, ছবি, ঠিকানা এবং যাচাইকরণ প্রক্রিয়া সম্পর্কে সম্পূর্ণ তথ্য।'
          : lang === 'hi'
          ? 'आवश्यक दस्तावेज़, फोटो, पता और सत्यापन प्रक्रिया की पूरी जानकारी।'
          : 'Step-by-step instructions on required documents, photo upload, and verification workflow.',
      actionLabel: isLoggedIn ? null : t('doctorRegister'),
      to: isLoggedIn ? null : '/register-doctor',
    },
    {
      icon: CreditCard,
      title:
        lang === 'bn'
          ? 'ডিজিটাল পরিচয়পত্র ও QR কার্ড'
          : lang === 'hi'
          ? 'डिजिटल पहचान पत्र एवं QR कार्ड'
          : 'Digital Member ID & QR Card',
      desc:
        lang === 'bn'
          ? 'যাচাইকৃত সদস্যরা প্রোফাইলে লগইন করে তাৎক্ষণিক ডিজিটাল পরিচয়পত্র প্রিন্ট বা সংরক্ষণ করতে পারবেন।'
          : lang === 'hi'
          ? 'सत्यापित सदस्य अपने प्रोफ़ाइल में लॉगिन करके डिजिटल पहचान पत्र प्रिंट या सहेज सकते हैं।'
          : 'Verified practitioners can log in to their profile to view and print their official CR80 Digital ID Card.',
      actionLabel: currentDoctor ? t('myProfile') : isLoggedIn ? null : t('signIn'),
      to: currentDoctor ? `/doctors/${currentDoctor.id}` : isLoggedIn ? null : '/login',
    },
    {
      icon: ShieldCheck,
      title:
        lang === 'bn'
          ? 'আমাদের ১০ দফা নৈতিক শপথ ও আদর্শ'
          : lang === 'hi'
          ? 'हमारी 10-सूत्रीय नैतिक शपथ एवं आदर्श'
          : '10-Point Ethical Oath & Guiding Ideals',
      desc:
        lang === 'bn'
          ? 'ডা. নরম্যান বেথুনের জীবনাদর্শ, WHO ও IMA দৃষ্টিভঙ্গির সমন্বয় এবং সদস্যদের পালনীয় ১০ দফা নৈতিক শপথ ও পেশাগত সীমারেখা।'
          : lang === 'hi'
          ? 'डॉ. नॉर्मन बेथ्यून के आदर्श, WHO व IMA दृष्टिकोण और सदस्यों के लिए 10-सूत्रीय नैतिक शपथ व आचार संहिता।'
          : 'Our 10-Point Ethical Oath, Dr. Henry Norman Bethune’s humanitarian legacy, and WHO & IMA statutory scope guidelines.',
      actionLabel: t('navPhilosophy'),
      to: '/philosophy#oath',
    },
    {
      icon: FileText,
      title:
        lang === 'bn'
          ? 'রাজ্য ও জেলা কমিটি তালিকা'
          : lang === 'hi'
          ? 'राज्य एवं जिला समिति सूची'
          : 'State & District Directory',
      desc:
        lang === 'bn'
          ? 'রাজ্য ও জেলা ভিত্তিক সাংগঠনিক ইউনিট এবং যাচাইকৃত সদস্যদের তথ্য দেখুন।'
          : lang === 'hi'
          ? 'राज्य और जिला स्तर की संगठनात्मक इकाइयों और सत्यापित सदस्यों की जानकारी देखें।'
          : 'Browse covered states, districts, blocks, and verified practitioners across India.',
      actionLabel: t('navStateCommittees'),
      to: '/organisation/state-committees',
    },
  ];

  return (
    <div className="w-full">
      <section className="bg-gradient-to-br from-[#123b5d] to-[#176b87] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            <span>{t('org')}</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mt-3">{t('navDownloads')}</h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-2 max-w-2xl">
            {t('featureText')}
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {resources.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#dce8ec] p-6 sm:p-7 shadow-xs hover:border-[#159a87] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-black text-[#123b5d]">{item.title}</h2>
                  <p className="text-sm text-[#607586] mt-2 leading-relaxed">{item.desc}</p>
                </div>
                {item.to && item.actionLabel && (
                  <div className="mt-6 pt-4 border-t border-[#dce8ec]">
                    <Link to={item.to}>
                      <Button variant="outline" size="sm" icon={ArrowRight}>
                        {item.actionLabel}
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
