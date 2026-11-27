import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Image as ImageIcon, Calendar, MapPin, ArrowRight } from 'lucide-react';
import { useEvents } from '../hooks/useEvents';
import { useLanguage } from '../hooks/useLanguage';
import { PhotoGalleryModal } from '../components/PhotoGalleryModal';
import { Loader } from '../components/Loader';

export function MediaGalleryPage() {
  const { lang, t } = useLanguage();
  const { events, loading } = useEvents();
  const [selectedEvent, setSelectedEvent] = useState(null);

  const galleryEvents = useMemo(() => {
    return events.filter(
      (ev) => (Array.isArray(ev.photos) && ev.photos.length > 0) || ev.bannerUrl || ev.coverImage || ev.imageUrl
    );
  }, [events]);

  const formatEventDate = (dateVal) => {
    if (!dateVal) return '';
    const d = dateVal instanceof Date ? dateVal : new Date(dateVal);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString(lang === 'bn' ? 'bn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="w-full">
      <section className="bg-gradient-to-br from-[#123b5d] to-[#176b87] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#f2b84b] text-xs font-black uppercase tracking-wider">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>{t('navMediaCoverage')}</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-black mt-3">{t('navMediaGallery')}</h1>
          <p className="text-sm sm:text-base text-[#d5e5ed] mt-2 max-w-2xl">
            {t('eventsSubtitle')}
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          <Loader />
        ) : galleryEvents.length === 0 ? (
          <div className="bg-[#eef7f8] border border-[#dce8ec] rounded-2xl p-10 text-center space-y-3">
            <ImageIcon className="w-10 h-10 text-[#159a87] mx-auto" />
            <p className="text-sm font-semibold text-[#38566b]">
              {lang === 'bn'
                ? 'এই মুহূর্তে কোনো গ্যালারি ছবি পাওয়া যায়নি।'
                : lang === 'hi'
                ? 'इस समय कोई गैलरी फ़ोटो उपलब्ध नहीं है।'
                : 'No gallery photos available at the moment.'}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {galleryEvents.map((ev) => {
              const title = ev.getTitle ? ev.getTitle(lang) : ev.title;
              const firstPhoto = Array.isArray(ev.photos) ? ev.photos[0] : null;
              const thumb =
                (typeof firstPhoto === 'string' ? firstPhoto : firstPhoto?.url) ||
                ev.bannerUrl ||
                ev.coverImage ||
                ev.imageUrl ||
                '/logo.png';
              const photoCount = Array.isArray(ev.photos) && ev.photos.length > 0 ? ev.photos.length : 1;
              const formattedDate = ev.date || formatEventDate(ev.eventDate);

              return (
                <button
                  type="button"
                  key={ev.id}
                  onClick={() => setSelectedEvent(ev)}
                  className="text-left group bg-white rounded-2xl border border-[#dce8ec] overflow-hidden shadow-xs hover:border-[#159a87] hover:shadow-md transition-all cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-video bg-[#eef7f8] overflow-hidden w-full">
                    <img
                      src={thumb}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-[#123b5d]/85 text-white text-[11px] font-bold">
                      {photoCount}{' '}
                      {lang === 'bn' ? 'টি ছবি' : lang === 'hi' ? 'फ़ोटो' : 'Photos'}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between w-full">
                    <div>
                      <h2 className="text-base font-black text-[#123b5d] group-hover:text-[#159a87] transition-colors line-clamp-2">
                        {title}
                      </h2>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#607586]">
                        {formattedDate && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#159a87]" />
                            {formattedDate}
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
                </button>
              );
            })}
          </div>
        )}
      </section>

      <PhotoGalleryModal
        isOpen={Boolean(selectedEvent)}
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
}
