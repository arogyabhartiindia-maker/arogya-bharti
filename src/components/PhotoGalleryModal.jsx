import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Camera } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

export function PhotoGalleryModal({ isOpen, onClose, event }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const { lang, t } = useLanguage();

  if (!isOpen || !event || !event.photos || event.photos.length === 0) return null;

  const total = event.photos.length;
  const currentPhoto = event.photos[activeIndex];
  const currentPhotoUrl = typeof currentPhoto === 'string' ? currentPhoto : currentPhoto?.url || '';
  const currentPhotoCaption = typeof currentPhoto === 'string' ? '' : currentPhoto?.caption || '';
  const eventTitle = event.getTitle ? event.getTitle(lang) : event.title;

  const next = () => setActiveIndex((prev) => (prev + 1) % total);
  const prev = () => setActiveIndex((prev) => (prev - 1 + total) % total);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-[#0d2d46] text-white rounded-2xl overflow-hidden shadow-2xl relative flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Topbar */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-white/10 bg-[#123b5d]">
          <div className="flex items-center gap-2 pr-4 min-w-0">
            <Camera className="w-4 h-4 text-[#159a87] shrink-0" />
            <h3 className="text-xs sm:text-sm font-bold truncate">
              {eventTitle} - {t('galleryTitle')} ({activeIndex + 1}/{total})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Main image stage */}
        <div className="relative aspect-16/10 sm:aspect-16/9 bg-black flex items-center justify-center overflow-hidden">
          <img
            src={currentPhotoUrl}
            alt={currentPhotoCaption || eventTitle}
            className="w-full h-full object-contain"
          />

          {total > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white transition-all cursor-pointer"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
              <button
                onClick={next}
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white transition-all cursor-pointer"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </>
          )}
        </div>

        {/* Caption & thumbnails */}
        <div className="p-3 sm:p-4 bg-[#0d2d46] border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[#d5e5ed] font-medium text-center sm:text-left line-clamp-2">
            {currentPhotoCaption || eventTitle}
          </p>

          {/* Thumbnail list */}
          <div className="flex items-center gap-2 overflow-x-auto py-1 max-w-full">
            {event.photos.map((p, idx) => {
              const pUrl = typeof p === 'string' ? p : p?.url;
              return (
                <button
                  key={p.fileId || idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    activeIndex === idx ? 'border-[#159a87] scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={pUrl} alt="" className="w-full h-full object-cover" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
