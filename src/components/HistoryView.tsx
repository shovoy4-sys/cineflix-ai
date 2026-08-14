import React from 'react';
import { MovieFile, LanguageCode } from '../types';
import { getText } from '../lib/translations';

interface HistoryViewProps {
  unlockedMovies: MovieFile[];
  currentLang: LanguageCode;
  onOpenDetails: (id: string) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  unlockedMovies,
  currentLang,
  onOpenDetails
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      
      {/* Header */}
      <div className="bg-white dark:bg-[#141414] border border-gray-200 dark:border-white/5 p-6 sm:p-8 rounded-2xl mb-8 text-center relative overflow-hidden shadow-md dark:shadow-xl">
        <div className="absolute top-0 right-0 opacity-5 text-[#E50914] text-9xl transform translate-x-8 -translate-y-8 pointer-events-none">
          <i className="fas fa-folder-open"></i>
        </div>
        <div className="relative z-10 max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-[#E50914]/20 text-[#E50914] flex items-center justify-center mx-auto mb-3 border border-[#E50914]/30">
            <i className="fas fa-unlock text-lg"></i>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-['Outfit'] tracking-tight">
            {getText(currentLang, 'history_title')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400 mt-1">
            {getText(currentLang, 'history_subtitle')}
          </p>
        </div>
      </div>

      {/* Grid or Empty State */}
      {unlockedMovies.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-[#141414] rounded-2xl border border-gray-200 dark:border-white/5">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-gray-600 flex items-center justify-center mx-auto mb-4 text-2xl border border-gray-200 dark:border-white/5">
            <i className="fas fa-film"></i>
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-gray-300 mb-1">
            {getText(currentLang, 'empty_history')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-500 max-w-sm mx-auto">
            {currentLang === 'bn'
              ? 'হোম পেজ থেকে যেকোনো সিনেমা পছন্দ করুন এবং অ্যাড দেখে আনলক করুন।'
              : 'Unlock movies by watching short video ads to save them here for instant 4K access.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {unlockedMovies.map((movie) => (
            <div
              key={movie.id}
              onClick={() => onOpenDetails(movie.id)}
              className="bg-white dark:bg-[#141414] border border-gray-200 dark:border-white/5 hover:border-emerald-500 rounded-xl p-3.5 flex gap-4 items-center cursor-pointer group transition-all duration-300 hover:shadow-xl"
            >
              <img
                src={movie.thumbnailUrl}
                alt={movie.title}
                className="w-16 h-24 rounded-lg object-cover bg-slate-200 dark:bg-[#0A0A0B] border border-gray-300 dark:border-white/10 shrink-0 group-hover:scale-105 transition-transform"
              />
              <div className="flex-1 min-w-0">
                <span className="px-2 py-0.5 text-[9px] font-bold rounded bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 inline-flex items-center gap-1 mb-1">
                  <i className="fas fa-check-circle"></i> Unlocked
                </span>
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {movie.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-gray-400 mt-0.5 line-clamp-1">
                  {movie.quality} • {movie.fileSize || '2.4 GB'}
                </p>
                
                <div className="mt-2.5 flex items-center gap-2">
                  <a
                    href={movie.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow"
                  >
                    <i className="fas fa-download text-[10px]"></i>
                    <span>Download</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
