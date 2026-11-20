import { Link } from 'react-router-dom';
import { Calendar, MapPin, ArrowRight, Camera, Video } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

export function EventCard({ event }) {
  const { lang, t } = useLanguage();

  const title = event.getTitle ? event.getTitle(lang) : event.title;
  const location = event.getLocation ? event.getLocation(lang) : event.location;
  const formattedDate = event.getFormattedDate ? event.getFormattedDate(lang) : event.formattedDate;

  return (
    <Link
      to={`/events/${event.id}`}
      className="bg-white rounded-2xl border border-[#dce8ec] overflow-hidden shadow-xs hover:shadow-lg hover:border-[#159a87]/40 transition-all duration-300 flex flex-col group"
    >
      {/* Event Photo with minimal status tag */}
      <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
        <img
          src={event.primaryImage}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 ${
            event.isCurrent
              ? 'bg-amber-500 text-white shadow-md ring-2 ring-white/60'
              : event.isPast
              ? 'bg-[#123b5d]/90 text-white'
              : 'bg-[#159a87] text-white'
          }`}
        >
          {event.isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />}
          {event.isCurrent
            ? (t('currentBadge') || 'Current Event')
            : event.isPast
            ? t('pastBadge')
            : t('upcomingBadge')}
        </span>

        {/* Media Badges (Photos / Videos) */}
        <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5">
          {event.photos && event.photos.length > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold flex items-center gap-1">
              <Camera className="w-3 h-3 text-[#159a87]" />
              <span>{event.photos.length}</span>
            </span>
          )}
          {event.youtubeUrls && event.youtubeUrls.length > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-rose-600/90 backdrop-blur-xs text-white text-[10px] font-bold flex items-center gap-1">
              <Video className="w-3 h-3" />
              <span>Video</span>
            </span>
          )}
        </div>
      </div>

      {/* Minimum Details: Date, Title, Location */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          {/* Date */}
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#159a87]">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>{formattedDate}</span>
          </div>

          {/* Title */}
          <h3 className="text-base font-bold text-[#123b5d] group-hover:text-[#159a87] transition-colors line-clamp-2 leading-snug">
            {title}
          </h3>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-xs text-[#607586] pt-0.5">
            <MapPin className="w-3.5 h-3.5 text-[#607586] shrink-0" />
            <span className="truncate">{location}</span>
          </div>
        </div>

        {/* Minimal Action Link */}
        <div className="pt-2 text-xs font-bold text-[#159a87] group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
          <span>{t('viewDetails')}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </Link>
  );
}
