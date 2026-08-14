import React from 'react';
import { MovieFile, LanguageCode } from '../types';
import { MovieCard } from './MovieCard';
import { getText } from '../lib/translations';

interface WatchlistViewProps {
  watchlistIds: string[];
  allMovies: MovieFile[];
  unlockedMovieIds: string[];
  currentLang: LanguageCode;
  onOpenMovieDetails: (id: string) => void;
  onToggleWatchlist: (id: string, e: React.MouseEvent) => void;
  onWatchTrailer?: (movie: MovieFile) => void;
  onNavigateHome: () => void;
}

export const WatchlistView: React.FC<WatchlistViewProps> = ({
  watchlistIds,
  allMovies,
  unlockedMovieIds,
  currentLang,
  onOpenMovieDetails,
  onToggleWatchlist,
  onWatchTrailer,
  onNavigateHome
}) => {
  const watchlistedMovies = allMovies.filter(m => watchlistIds.includes(m.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-950/40 via-slate-900 to-slate-900 border border-slate-200/80 dark:border-white/10 rounded-2xl p-6 sm:p-8 mb-8 relative overflow-hidden shadow-xl">
        <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-red-600/10 to-transparent pointer-events-none"></div>
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E50914]/20 border border-[#E50914]/30 text-[#E50914] text-xs font-black uppercase tracking-wider mb-3">
            <i className="fas fa-bookmark text-xs"></i>
            <span>{getText(currentLang, 'nav_watchlist')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white font-['Outfit'] tracking-tight">
            {getText(currentLang, 'watchlist_title')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400 mt-1 max-w-xl font-medium">
            {getText(currentLang, 'watchlist_subtitle')}
          </p>
        </div>
      </div>

      {watchlistedMovies.length === 0 ? (
        <div className="bg-white/80 dark:bg-[#12131A]/80 rounded-2xl border border-slate-200/80 dark:border-white/10 p-12 text-center max-w-md mx-auto my-12 backdrop-blur-md shadow-lg">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-[#E50914] flex items-center justify-center text-2xl mx-auto mb-4 border border-red-500/20">
            <i className="far fa-bookmark"></i>
          </div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2 font-['Outfit']">
            {getText(currentLang, 'empty_watchlist')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mb-6">
            Explore movies and click the bookmark icon to save titles for later.
          </p>
          <button
            onClick={onNavigateHome}
            className="px-6 py-2.5 rounded-xl bg-[#E50914] hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-red-950/50 transition-all active:scale-95"
          >
            <i className="fas fa-compass mr-2"></i> Browse Movies
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
          {watchlistedMovies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              currentLang={currentLang}
              isUnlocked={unlockedMovieIds.includes(movie.id)}
              isWatchlisted={true}
              onToggleWatchlist={onToggleWatchlist}
              onOpenDetails={onOpenMovieDetails}
              onWatchTrailer={onWatchTrailer}
            />
          ))}
        </div>
      )}
    </div>
  );
};
