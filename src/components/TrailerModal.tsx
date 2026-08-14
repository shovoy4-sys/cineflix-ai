import React from 'react';
import { MovieFile, LanguageCode } from '../types';

interface TrailerModalProps {
  movie: MovieFile | null;
  onClose: () => void;
  currentLang: LanguageCode;
}

export const TrailerModal: React.FC<TrailerModalProps> = ({
  movie,
  onClose,
  currentLang
}) => {
  if (!movie) return null;

  // Convert watch link to embed format if needed
  let embedUrl = movie.trailerUrl || 'https://www.youtube.com/embed/dQw4w9WgXcQ';
  if (embedUrl.includes('watch?v=')) {
    embedUrl = embedUrl.replace('watch?v=', 'embed/');
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 dark:bg-black/90 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-white dark:bg-[#141414] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 px-6 border-b border-gray-200 dark:border-white/5 bg-slate-50 dark:bg-[#0F0F10]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#E50914]/20 text-[#E50914] flex items-center justify-center">
              <i className="fas fa-film text-sm"></i>
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white line-clamp-1">
                {movie.title} - Official Trailer
              </h3>
              <p className="text-xs text-slate-500 dark:text-gray-400">
                {movie.quality} • {movie.language}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors"
          >
            <i className="fas fa-times text-xs"></i>
          </button>
        </div>

        {/* Video Player Container */}
        <div className="relative aspect-video w-full bg-black">
          <iframe
            src={`${embedUrl}?autoplay=1`}
            title={`${movie.title} Trailer`}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>

        {/* Footer info */}
        <div className="p-4 px-6 bg-[#0F0F10] border-t border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-400">
          <p className="line-clamp-1 max-w-xl">
            {movie.description}
          </p>
          <span className="text-[#E50914] font-bold flex items-center gap-1">
            <i className="fas fa-star text-amber-400"></i> {movie.rating || '8.5'} IMDb
          </span>
        </div>
      </div>
    </div>
  );
};
