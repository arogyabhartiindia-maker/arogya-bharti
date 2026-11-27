import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Video, Calendar, MapPin, ArrowRight } from 'lucide-react';
import { useEvents } from '../hooks/useEvents';
import { useLanguage } from '../hooks/useLanguage';
import { getYouTubeEmbedUrl } from '../utils/youtubeUtils';
import { Loader } from '../components/Loader';

export function VideoGalleryPage() {
  const { lang, t } = useLanguage();
  const { events, loading } = useEvents();

  const videoEvents = useMemo(() => {
    const items = [];
    events.forEach((ev) => {
      const urls =
        Array.isArray(ev.youtubeUrls) && ev.youtubeUrls.length > 0
          ? ev.youtubeUrls
          : [ev.youtubeUrl || ev.videoUrl].filter(Boolean);
      urls.forEach((url, idx) => {
        const embedUrl = getYouTubeEmbedUrl(url);
        if (embedUrl) {
          items.push({ key: `${ev.id}-${idx}`, event: ev, embedUrl });
        }
      });
    });
    return items;
  }, [events]);

  return (
    <div className="w-full">
      <section className="bg-gradient-to-br from-[#123b5d] to-[#176b87] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            <Video className="w-3.5 h-3.5" />
            <span>{t('navMediaCoverage')}</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mt-3">{t('navVideoGallery')}</h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-2 max-w-2xl">
            {t('eventsSubtitle')}
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <Loader />
        ) : videoEvents.length === 0 ? (
          <div className="bg-[#eef7f8] border border-[#dce8ec] rounded-2xl p-10 text-center space-y-3">
            <Video className="w-10 h-10 text-[#159a87] mx-auto" />
            <p className="text-sm font-semibold text-[#38566b]">
              {lang === 'bn'
                ? 'এই মুহূর্তে কোনো ভিডিও উপলব্ধ নেই। আমাদের কর্মসূচি ও ইভেন্ট পেজ দেখুন।'
                : lang === 'hi'
                ? 'इस समय कोई वीडियो उपलब्ध नहीं है। हमारे कार्यक्रम और ईवेंट पृष्ठ देखें।'
                : 'No videos are published yet. Explore our upcoming and past health camps.'}
            </p>
            <Link
              to="/events"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#159a87] hover:underline"
            >
              <span>{t('events')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {videoEvents.map(({ key, event: ev, embedUrl }) => {
              const title = ev.getTitle ? ev.getTitle(lang) : ev.title;
              const dateStr =
                ev.date ||
                (ev.eventDate instanceof Date && !isNaN(ev.eventDate.getTime())
                  ? ev.eventDate.toLocaleDateString(
                      lang === 'bn' ? 'bn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN',
                      { day: 'numeric', month: 'short', year: 'numeric' }
                    )
                  : '');
              return (
                <div
                  key={key}
                  className="bg-white rounded-2xl border border-[#dce8ec] overflow-hidden shadow-xs"
                >
                  <div className="aspect-video bg-slate-900">
                    <iframe
                      src={embedUrl}
                      title={title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="p-5">
                    <h2 className="text-base sm:text-lg font-black text-[#123b5d]">{title}</h2>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#607586]">
                      {dateStr && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#159a87]" />
                          {dateStr}
                        </span>
                      )}
                      {ev.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#159a87]" />
                          {ev.location}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
