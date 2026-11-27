import { Mail, MapPin, Clock, Phone, MessageCircle, Globe, Share2 } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

export function ContactPage() {
  const { lang, t } = useLanguage();

  const socialLinks = [
    {
      name: 'Facebook',
      handle: '@ArogyaBhartiIndia',
      href: 'https://facebook.com',
      color: 'bg-[#1877F2]',
    },
    {
      name: 'YouTube',
      handle: 'Arogya Bharti Official',
      href: 'https://youtube.com',
      color: 'bg-[#FF0000]',
    },
    {
      name: 'Instagram',
      handle: '@arogyabharti.india',
      href: 'https://instagram.com',
      color: 'bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af]',
    },
    {
      name: 'X (Twitter)',
      handle: '@ArogyaBhartiIN',
      href: 'https://x.com',
      color: 'bg-[#0f172a]',
    },
  ];

  return (
    <div className="w-full">
      <section className="bg-gradient-to-br from-[#123b5d] to-[#176b87] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            <Phone className="w-3.5 h-3.5" />
            <span>{t('topright')}</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mt-3">{t('contact')}</h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-2 max-w-2xl">
            {t('quickText')}
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Direct Contact Channels: Email, Phone, WhatsApp */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Email */}
          <a
            href="mailto:arogyabhartiindia@gmail.com"
            className="group bg-white rounded-2xl border border-[#dce8ec] p-6 shadow-xs hover:border-[#159a87] hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center mb-4 group-hover:bg-[#159a87] group-hover:text-white transition-colors">
                <Mail className="w-6 h-6" />
              </div>
              <p className="text-xs font-black uppercase tracking-wider text-[#607586]">
                {lang === 'bn' ? 'ইমেইল সহায়তা' : lang === 'hi' ? 'ईमेल सहायता' : 'Email Support'}
              </p>
              <h2 className="text-base sm:text-lg font-black text-[#123b5d] mt-1 break-all">
                arogyabhartiindia@gmail.com
              </h2>
            </div>
            <p className="text-xs font-bold text-[#159a87] mt-4">
              {lang === 'bn' ? 'ইমেইল পাঠান →' : lang === 'hi' ? 'ईमेल भेजें →' : 'Send Email →'}
            </p>
          </a>

          {/* Phone Helpline */}
          <div className="bg-white rounded-2xl border border-[#dce8ec] p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#eef7f8] text-[#123b5d] flex items-center justify-center mb-4">
                <Phone className="w-6 h-6" />
              </div>
              <p className="text-xs font-black uppercase tracking-wider text-[#607586]">
                {t('centralHelpline')}
              </p>
              <h2 className="text-base sm:text-lg font-black text-[#123b5d] mt-1">
                {t('topright')}
              </h2>
            </div>
            <p className="text-xs font-semibold text-[#607586] mt-4 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#159a87] shrink-0" />
              <span>{t('helplineHours')}</span>
            </p>
          </div>

          {/* WhatsApp */}
          <a
            href="https://wa.me/"
            target="_blank"
            rel="noopener noreferrer"
            className="group bg-white rounded-2xl border border-[#dce8ec] p-6 shadow-xs hover:border-[#25D366] hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-[#25D366]/15 text-[#128C7E] flex items-center justify-center mb-4 group-hover:bg-[#25D366] group-hover:text-white transition-colors">
                <MessageCircle className="w-6 h-6" />
              </div>
              <p className="text-xs font-black uppercase tracking-wider text-[#607586]">
                WhatsApp
              </p>
              <h2 className="text-base sm:text-lg font-black text-[#123b5d] mt-1">
                {lang === 'bn'
                  ? 'হোয়াটসঅ্যাপ সহায়তা ডেস্ক'
                  : lang === 'hi'
                  ? 'व्हाट्सएप सहायता डेस्क'
                  : 'WhatsApp Support Desk'}
              </h2>
            </div>
            <p className="text-xs font-bold text-[#128C7E] mt-4">
              {lang === 'bn'
                ? 'হোয়াটসঅ্যাপে চ্যাট করুন →'
                : lang === 'hi'
                ? 'व्हाट्सएप पर जुड़ें →'
                : 'Chat on WhatsApp →'}
            </p>
          </a>
        </div>

        {/* Office Address & Social Media */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Office & Regional Desks */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#dce8ec] p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-5 h-5 text-[#159a87]" />
              <h2 className="text-lg font-black text-[#123b5d]">
                {lang === 'bn'
                  ? 'কেন্দ্রীয় কার্যালয় ও রাজ্য ডেস্ক'
                  : lang === 'hi'
                  ? 'केंद्रीय कार्यालय एवं राज्य डेस्क'
                  : 'Central Office & Regional Desks'}
              </h2>
            </div>
            <p className="text-sm font-semibold text-[#123b5d]">{t('addressPlaceholder')}</p>
            <p className="text-xs sm:text-sm text-[#607586] leading-relaxed">
              {t('footerOffices')}
            </p>
          </div>

          {/* All Social Media */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#dce8ec] p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-4">
              <Share2 className="w-5 h-5 text-[#159a87]" />
              <h2 className="text-lg font-black text-[#123b5d]">{t('followUs')}</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {socialLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 p-4 rounded-xl bg-[#fbfdfd] border border-[#dce8ec] hover:border-[#159a87] hover:bg-[#eef7f8]/60 transition-all"
                >
                  <div
                    className={`w-10 h-10 rounded-xl ${item.color} text-white flex items-center justify-center shrink-0 font-black text-sm`}
                  >
                    <Globe className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-black text-[#123b5d]">{item.name}</p>
                    <p className="text-xs text-[#607586] truncate">{item.handle}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
