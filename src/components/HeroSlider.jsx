import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Stethoscope, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useBanners } from '../hooks/useBanners';
import { Button } from './Button';

export function HeroSlider() {
  const { t } = useLanguage();
  const { activeBanners } = useBanners();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slideTimer = useRef(null);

  const slides = activeBanners;
  const total = slides.length;

  const nextSlide = useCallback(() => {
    if (total <= 1) return;
    setCurrentSlide((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    if (total <= 1) return;
    setCurrentSlide((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Slide automatically every 3 seconds if multiple slides exist
  useEffect(() => {
    if (!isPaused && total > 1) {
      slideTimer.current = setInterval(nextSlide, 3000);
    }
    return () => {
      if (slideTimer.current) clearInterval(slideTimer.current);
    };
  }, [isPaused, nextSlide, total]);

  return (
    <section
      className="relative w-full flex flex-col justify-between overflow-hidden bg-radial from-[#f2b84b]/10 via-[#f7fbfc] to-[#eaf3f8] pt-3 sm:pt-4 pb-3 sm:pb-5 border-b border-[#dce8ec]"
      aria-label="Hero"
    >
      {/* ========================================================= */}
      {/* TOP: Clean Headline, Subtitle & Action Buttons            */}
      {/* ========================================================= */}
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center shrink-0">
        {/* Main Headline */}
        <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black text-[#123b5d] tracking-tight leading-tight max-w-3xl mx-auto">
          {t('heroTitle')}
        </h1>

        {/* Clean Subtitle */}
        <p className="mt-1.5 text-xs sm:text-sm text-[#526b7b] max-w-2xl mx-auto leading-normal font-normal">
          {t('heroText')}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-2.5 sm:mt-3">
          <Link to="/register-doctor">
            <Button variant="primary" size="sm" icon={Stethoscope} className="shadow-md shadow-[#159a87]/20 text-xs sm:text-sm">
              {t('doctorRegister')}
            </Button>
          </Link>
          <Link to="/doctors">
            <Button variant="outline" size="sm" icon={ShieldCheck} className="text-xs sm:text-sm">
              {t('doctors')}
            </Button>
          </Link>
        </div>
      </div>

      {/* ========================================================= */}
      {/* BELOW: Full-Size Clean Banner (Only if banners exist)    */}
      {/* ========================================================= */}
      {slides.length > 0 && (
        <div className="w-full max-w-6xl mx-auto px-2.5 sm:px-6 lg:px-8 mt-3 sm:mt-4">
          <div
            className="relative w-full h-[190px] xs:h-[220px] sm:h-[300px] md:h-[360px] lg:h-[400px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border-2 border-white/90 group select-none"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Sliding Track */}
            <div
              className="flex h-full w-full transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {slides.map((slide, idx) => (
                <div key={slide.id} className="relative w-full h-full shrink-0">
                  {/* Background Full-size Image */}
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                    loading={idx === 0 ? 'eager' : 'lazy'}
                  />

                  {/* Subtle Clean Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e273c]/90 via-[#0e273c]/30 to-transparent" />

                  {/* Clean Banner Content */}
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-6 lg:p-8 pb-4 sm:pb-7 flex flex-col justify-end text-white z-10 max-w-2xl">
                    {slide.badge && (
                      <span className="inline-block px-2 sm:px-2.5 py-0.5 rounded-full bg-[#159a87] text-white text-[9px] sm:text-xs font-bold uppercase tracking-wider self-start mb-1 sm:mb-1.5 shadow-sm">
                        {slide.badge}
                      </span>
                    )}
                    <h2 className="text-sm xs:text-base sm:text-xl md:text-2xl font-black text-white leading-tight drop-shadow-md line-clamp-2">
                      {slide.title}
                    </h2>
                  </div>
                </div>
              ))}
            </div>

            {/* If more than 1 slide, show progress bar and controls */}
            {slides.length > 1 && (
              <>
                {/* 3-Second Animated Progress Bar at Top */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-white/20 z-20 overflow-hidden">
                  <div
                    key={currentSlide}
                    className={`h-full bg-gradient-to-r from-[#159a87] via-[#f2b84b] to-[#159a87] ${
                      isPaused ? 'w-full' : 'animate-slide-progress'
                    }`}
                    style={{
                      animationPlayState: isPaused ? 'paused' : 'running',
                    }}
                  />
                </div>

                {/* Previous / Next Arrows */}
                <button
                  onClick={prevSlide}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-[#0e273c]/60 hover:bg-[#159a87] text-white border border-white/30 backdrop-blur-md flex items-center justify-center transition-all opacity-85 sm:opacity-0 group-hover:opacity-100 shadow-lg cursor-pointer active:scale-95"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6" />
                </button>
                <button
                  onClick={nextSlide}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-full bg-[#0e273c]/60 hover:bg-[#159a87] text-white border border-white/30 backdrop-blur-md flex items-center justify-center transition-all opacity-85 sm:opacity-0 group-hover:opacity-100 shadow-lg cursor-pointer active:scale-95"
                  aria-label="Next slide"
                >
                  <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6" />
                </button>

                {/* Bottom Dot Indicators */}
                <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-6 z-20 flex items-center gap-1.5 sm:gap-2 bg-[#0e273c]/60 backdrop-blur-md px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full border border-white/20">
                  {slides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSlide(idx)}
                      className={`transition-all duration-300 rounded-full cursor-pointer ${
                        currentSlide === idx
                          ? 'w-5 sm:w-7 h-1.5 sm:h-2 bg-[#159a87]'
                          : 'w-1.5 sm:w-2 h-1.5 sm:h-2 bg-white/50 hover:bg-white'
                      }`}
                      aria-label={`Jump to slide ${idx + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
