import React, { useState, useEffect } from 'react';
import { SliderItem, MovieFile, LanguageCode } from '../types';
import { getText } from '../lib/translations';

interface MovieHeroBannerProps {
  sliders: SliderItem[];
  movies: MovieFile[];
  currentLang: LanguageCode;
  onOpenMovieDetails: (movieId: string) => void;
  onWatchTrailer: (movie: MovieFile) => void;
}

export const MovieHeroBanner: React.FC<MovieHeroBannerProps> = ({
  sliders,
  movies,
  currentLang,
  onOpenMovieDetails,
  onWatchTrailer
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Combine custom sliders or top 5 most downloaded movies into hero slides
  const slides: SliderItem[] = sliders && sliders.length > 0 
    ? sliders 
    : [...movies]
        .sort((a, b) => (b.downloads || 0) - (a.downloads || 0))
        .slice(0, 5)
        .map(m => ({
          id: m.id,
          title: m.title,
          subtitle: m.description,
          imageUrl: m.backdropUrl || m.thumbnailUrl,
          movieId: m.id
        }));

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) return null;

  const safeIndex = currentIndex >= slides.length ? 0 : currentIndex;
  const currentSlide = slides[safeIndex] || slides[0];
  const matchedMovie = movies.find(m => m.id === currentSlide.movieId || m.title === currentSlide.title) || movies[0];
  const isAutoTopDownloaded = !sliders || sliders.length === 0;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden mb-8 border border-slate-200/80 dark:border-white/10 bg-slate-950 dark:bg-[#0A0A0C] shadow-2xl group transition-all">
      {/* Background Backdrop Image */}
      <div className="relative h-80 sm:h-96 md:h-[440px] w-full overflow-hidden">
        <img
          key={currentSlide.imageUrl || safeIndex}
          src={currentSlide.imageUrl}
          alt={currentSlide.title || 'Movie Hero'}
          className="w-full h-full object-cover object-center scale-105 group-hover:scale-100 transition-transform duration-700 brightness-90 animate-fadeIn"
        />

        {/* Multi-stage cinematic gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/70 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0C] via-[#0A0A0C]/80 to-transparent w-full md:w-3/4"></div>

        {/* Previous & Next Navigation Arrows */}
        {slides.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/50 hover:bg-[#E50914] text-white flex items-center justify-center border border-white/20 backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 hover:scale-110 shadow-lg"
              title="Previous Slide"
            >
              <i className="fas fa-chevron-left text-xs"></i>
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/50 hover:bg-[#E50914] text-white flex items-center justify-center border border-white/20 backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 hover:scale-110 shadow-lg"
              title="Next Slide"
            >
              <i className="fas fa-chevron-right text-xs"></i>
            </button>
          </>
        )}
        
        {/* Content Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 md:p-10 z-10 flex flex-col justify-end max-w-4xl">
          
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {isAutoTopDownloaded ? (
              <span className="px-3 py-1 text-[10px] font-black rounded-md bg-[#E50914] text-white uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-red-950/50">
                <i className="fas fa-fire text-amber-300"></i>
                <span>
                  {currentLang === 'bn' ? `সর্বোচ্চ ডাউনলোড #${safeIndex + 1}` : currentLang === 'hi' ? `शीर्ष डाउनलोड #${safeIndex + 1}` : `#${safeIndex + 1} Top Downloaded`}
                </span>
              </span>
            ) : (
              <span className="px-3 py-1 text-[10px] font-black rounded-md bg-[#E50914] text-white uppercase tracking-wider flex items-center gap-1.5 shadow-lg">
                <i className="fas fa-star text-amber-300"></i>
                <span>{currentLang === 'bn' ? 'বিশেষ ছবি' : 'Featured'}</span>
              </span>
            )}

            {matchedMovie?.downloads !== undefined && matchedMovie.downloads > 0 && (
              <span className="px-2.5 py-1 text-[10px] font-bold rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 backdrop-blur-md flex items-center gap-1">
                <i className="fas fa-download text-[9px]"></i> {matchedMovie.downloads.toLocaleString()} downloads
              </span>
            )}

            {matchedMovie?.quality && (
              <span className="px-2.5 py-1 text-[10px] font-bold rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 backdrop-blur-md">
                {matchedMovie.quality}
              </span>
            )}

            {matchedMovie?.rating && (
              <span className="px-2.5 py-1 text-[10px] font-extrabold rounded-md bg-white/10 text-amber-400 border border-white/10 backdrop-blur-md flex items-center gap-1">
                <i className="fas fa-star text-xs"></i> {matchedMovie.rating} IMDb
              </span>
            )}

            {matchedMovie?.year && (
              <span className="px-2.5 py-1 text-[10px] font-medium rounded-md bg-white/10 text-gray-300 border border-white/10 backdrop-blur-md">
                {matchedMovie.year}
              </span>
            )}
          </div>

          {/* Title */}
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-none mb-2.5 font-['Outfit'] drop-shadow-lg">
            {currentSlide.title || matchedMovie?.title}
          </h2>

          {/* Subtitle / Synopsis */}
          <p className="text-xs sm:text-sm text-gray-300 line-clamp-2 max-w-xl mb-6 font-normal leading-relaxed">
            {currentSlide.subtitle || matchedMovie?.description}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => matchedMovie && onOpenMovieDetails(matchedMovie.id)}
              className="px-6 py-3 rounded-xl bg-[#E50914] hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-red-950/60 transition-all transform active:scale-95 flex items-center gap-2.5"
            >
              <i className="fas fa-download text-xs"></i>
              <span>{getText(currentLang, 'unlock_btn')}</span>
            </button>

            {matchedMovie?.trailerUrl && (
              <button
                onClick={() => onWatchTrailer(matchedMovie)}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-extrabold text-xs uppercase tracking-wider backdrop-blur-md transition-all active:scale-95 flex items-center gap-2 shadow-lg"
              >
                <i className="fas fa-circle-play text-[#E50914] text-base"></i>
                <span>{getText(currentLang, 'watch_trailer')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Carousel Indicators */}
        {slides.length > 1 && (
          <div className="absolute top-4 right-4 z-20 flex items-center gap-2 bg-[#0A0A0C]/80 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/10 shadow-xl">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === safeIndex ? 'w-7 bg-[#E50914]' : 'w-2 bg-gray-600 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

