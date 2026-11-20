import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Camera,
  ArrowLeft,
  Share2,
  Video,
  Play,
  ExternalLink,
} from 'lucide-react';
import { useEvents } from '../hooks/useEvents';
import { useLanguage } from '../hooks/useLanguage';
import { PhotoGalleryModal } from '../components/PhotoGalleryModal';
import { Button } from '../components/Button';
import { Loader } from '../components/Loader';
import {
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
  extractYouTubeId,
} from '../utils/youtubeUtils';

export function EventDetailPage() {
  const { id } = useParams();
  const { lang, t } = useLanguage();
  const { getEventById, loading } = useEvents();
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);

  const event = getEventById(id);

  if (loading && !event) {
    return (
      <Loader
        fullScreen
        size="lg"
        text={lang === 'bn' ? 'কর্মসূচির বিস্তারিত লোড হচ্ছে...' : lang === 'hi' ? 'कार्यक्रम का विवरण लोड हो रहा है...' : 'Loading event details...'}
      />
    );
  }

  if (!event) {
    return (
      <div className="py-24 max-w-lg mx-auto text-center px-4">
        <h2 className="text-2xl font-bold text-[#123b5d]">{t('notFoundTitle')}</h2>
        <p className="text-sm text-[#607586] mt-2 mb-6">
          {t('notFoundDesc')}
        </p>
        <Link to="/events">
          <Button variant="primary" size="md">
            {t('allEvents')}
          </Button>
        </Link>
      </div>
    );
  }

  const title = event.getTitle ? event.getTitle(lang) : event.title;
  const description = event.getDescription ? event.getDescription(lang) : event.description;
  const location = event.getLocation ? event.getLocation(lang) : event.location;
  const formattedDate = event.getFormattedDate ? event.getFormattedDate(lang) : event.formattedDate;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title,
        text: description,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert(`${t('shareProfile')} link copied to clipboard!`);
    }
  };

  return (
    <div className="py-6 sm:py-12 max-w-4xl mx-auto px-3 sm:px-6">
      {/* Back button and share */}
      <div className="flex items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-5">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#159a87] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('events')}</span>
        </Link>
        <Button variant="outline" size="sm" icon={Share2} onClick={handleShare}>
          {t('shareProfile')}
        </Button>
      </div>

      {/* Main Event Card (Minimal details: Title, Date, Location, Brief Overview & Photos) */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#dce8ec] shadow-lg overflow-hidden">
        {/* Banner with clean gradient */}
        <div className="relative aspect-16/9 sm:aspect-21/9 bg-slate-900 overflow-hidden">
          <img
            src={event.primaryImage}
            alt={title}
            className="w-full h-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-4 sm:p-8 text-white">
            <span
              className={`self-start px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg text-[10px] sm:text-xs font-bold uppercase mb-1.5 sm:mb-2 flex items-center gap-1.5 ${
                event.isCurrent
                  ? 'bg-amber-500 text-white shadow-md ring-2 ring-white/50'
                  : event.isPast
                  ? 'bg-[#123b5d]'
                  : 'bg-[#159a87]'
              }`}
            >
              {event.isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />}
              {event.isCurrent
                ? (t('currentBadge') || 'Current Event')
                : event.isPast
                ? t('pastBadge')
                : t('upcomingBadge')}
            </span>
            <h1 className="text-base sm:text-2xl md:text-3xl font-black text-white leading-tight">
              {title}
            </h1>
          </div>
        </div>

        {/* Content Body: Minimum Details */}
        <div className="p-4 sm:p-8 space-y-4 sm:space-y-5">
          {/* Minimum Date & Location Strip */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-6 p-3 sm:p-4 rounded-xl bg-[#eef7f8] border border-[#dce8ec] text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Calendar className="w-4 h-4 text-[#159a87] shrink-0" />
              <strong className="text-[#123b5d]">{formattedDate}</strong>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <MapPin className="w-4 h-4 text-[#159a87] shrink-0" />
              <span className="text-[#38566b] font-medium">{location}</span>
            </div>
          </div>

          {/* Clean Overview */}
          <div>
            <p className="text-sm sm:text-base text-[#526b7b] leading-relaxed">
              {description}
            </p>
          </div>

          {/* YouTube Videos Embed Player (if available) */}
          {event.youtubeUrls && event.youtubeUrls.length > 0 && (
            <div className="pt-4 border-t border-[#dce8ec] space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <h3 className="text-sm sm:text-base font-bold text-[#123b5d] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-rose-100 flex items-center justify-center text-rose-600">
                    <Video className="w-3.5 h-3.5" />
                  </span>
                  <span>
                    {lang === 'bn'
                      ? 'কর্মসূচির ভিডিও প্রতিবেদন'
                      : lang === 'hi'
                      ? 'कार्यक्रम वीडियो रिपोर्ट'
                      : 'Event Video & YouTube Highlights'}{' '}
                    ({event.youtubeUrls.length})
                  </span>
                </h3>

                {event.youtubeUrls[selectedVideoIndex] && (
                  <a
                    href={getYouTubeWatchUrl(event.youtubeUrls[selectedVideoIndex])}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline"
                  >
                    <span>{lang === 'bn' ? 'ইউটিউবে দেখুন' : lang === 'hi' ? 'यूट्यूब पर देखें' : 'Watch on YouTube'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {/* Main YouTube Embed Player */}
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-lg border border-[#dce8ec]">
                <iframe
                  src={getYouTubeEmbedUrl(event.youtubeUrls[selectedVideoIndex] || event.youtubeUrls[0])}
                  title={`${title} - Video ${selectedVideoIndex + 1}`}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  loading="lazy"
                />
              </div>

              {/* Multiple Videos Playlist / Selector */}
              {event.youtubeUrls.length > 1 && (
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-[#607586]">
                    {lang === 'bn' ? 'অন্যান্য ভিডিও নির্বাচন করুন:' : lang === 'hi' ? 'अन्य वीडियो चुनें:' : 'Select video to play:'}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {event.youtubeUrls.map((videoUrl, vIdx) => {
                      const isSelected = selectedVideoIndex === vIdx;
                      const thumb = getYouTubeThumbnailUrl(videoUrl, 'mqdefault');

                      return (
                        <button
                          key={vIdx}
                          type="button"
                          onClick={() => setSelectedVideoIndex(vIdx)}
                          title={`Watch video #${vIdx + 1} (${extractYouTubeId(videoUrl) || ''})`}
                          className={`relative aspect-video rounded-xl overflow-hidden border-2 transition-all p-0 text-left group cursor-pointer shadow-2xs ${
                            isSelected
                              ? 'border-rose-600 ring-2 ring-rose-500/30 scale-[1.02]'
                              : 'border-[#dce8ec] opacity-75 hover:opacity-100 hover:border-rose-400'
                          }`}
                        >
                          <img
                            src={thumb}
                            alt=""
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                            <span className="w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-md">
                              <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
                            </span>
                          </div>
                          <span className="absolute bottom-1 left-1.5 px-1.5 py-0.5 rounded-md bg-black/80 text-white text-[9px] font-bold">
                            Video #{vIdx + 1}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Photos (if available) */}
          {event.photos && event.photos.length > 0 && (
            <div className="pt-4 border-t border-[#dce8ec]">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm sm:text-base font-bold text-[#123b5d] flex items-center gap-2">
                  <Camera className="w-4 h-4 text-[#159a87]" />
                  <span>{t('galleryTitle')} ({event.photos.length})</span>
                </h3>
                <button
                  onClick={() => setGalleryOpen(true)}
                  className="text-xs font-bold text-[#159a87] hover:underline cursor-pointer"
                >
                  {t('viewFullscreen')}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {event.photos.map((p, idx) => {
                  const pUrl = typeof p === 'string' ? p : p?.url;
                  return (
                    <div
                      key={p.fileId || idx}
                      onClick={() => setGalleryOpen(true)}
                      className="relative aspect-4/3 rounded-xl overflow-hidden border border-[#dce8ec] group cursor-pointer shadow-xs"
                    >
                      <img
                        src={pUrl}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <PhotoGalleryModal
        isOpen={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        event={event}
      />
    </div>
  );
}
