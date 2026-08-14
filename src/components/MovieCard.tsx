import React from 'react';
import { MovieFile, LanguageCode } from '../types';
import { getText } from '../lib/translations';

interface MovieCardProps {
  movie: MovieFile;
  currentLang: LanguageCode;
  isUnlocked: boolean;
  isWatchlisted?: boolean;
  onToggleWatchlist?: (id: string, e: React.MouseEvent) => void;
  onOpenDetails: (id: string) => void;
  onWatchTrailer?: (movie: MovieFile) => void;
  viewMode?: 'grid' | 'list';
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  currentLang,
  isUnlocked,
  isWatchlisted = false,
  onToggleWatchlist,
  onOpenDetails,
  onWatchTrailer,
  viewMode = 'grid'
}) => {
  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M+';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K+';
    return num || 0;
  };

  if (viewMode === 'list') {
    return (
      <div className="bg-white/80 dark:bg-[#12131A]/90 rounded-xl border border-slate-200/80 dark:border-white/10 hover:border-[#E50914]/50 dark:hover:border-red-500/50 p-3 sm:p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between group transition-all duration-300 hover:shadow-lg dark:hover:shadow-2xl">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div 
            onClick={() => onOpenDetails(movie.id)}
            className="relative w-20 sm:w-24 aspect-[2/3] rounded-lg overflow-hidden bg-slate-200 dark:bg-[#0A0A0C] shrink-0 cursor-pointer group/img shadow-md"
          >
            <img
              src={movie.thumbnailUrl}
              alt={movie.title}
              className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-300"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black/20 group-hover/img:bg-black/0 transition-colors"></div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2 py-0.5 text-[9px] font-extrabold rounded bg-[#E50914] text-white uppercase">
                {movie.category || 'Movie'}
              </span>
              <span className="px-2 py-0.5 text-[9px] font-bold rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">
                {movie.quality || '4K Ultra HD'}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-gray-400 font-medium">
                {movie.year || '2024'} • {movie.duration || '2h 15m'}
              </span>
            </div>

            <h3 
              onClick={() => onOpenDetails(movie.id)}
              className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white group-hover:text-[#E50914] transition-colors cursor-pointer line-clamp-1"
            >
              {movie.title}
            </h3>

            <p className="text-xs text-slate-600 dark:text-gray-400 line-clamp-2 mt-1">
              {movie.description || 'Watch full movie trailer and download 4K HD version.'}
            </p>

            <div className="flex items-center gap-4 mt-2 text-xs font-semibold text-slate-500 dark:text-gray-400">
              <span className="flex items-center gap-1 text-amber-500">
                <i className="fas fa-star text-xs"></i> {movie.rating || '8.5'}
              </span>
              <span className="flex items-center gap-1">
                <i className="fas fa-download text-[11px] text-[#E50914]"></i> {formatNumber(movie.downloads)} downloads
              </span>
              <span className="text-[#E50914] font-bold">
                {movie.language}
              </span>
            </div>
          </div>
        </div>

        <div className="flex sm:flex-col items-center gap-2 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 dark:border-white/5">
          <button
            onClick={() => onOpenDetails(movie.id)}
            className={`w-full sm:w-36 py-2 px-3 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md ${
              isUnlocked
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/40'
                : 'bg-[#E50914] hover:bg-red-700 text-white shadow-red-950/40'
            }`}
          >
            <i className={isUnlocked ? 'fas fa-check-circle' : 'fas fa-download text-[10px]'}></i>
            <span>
              {isUnlocked
                ? (currentLang === 'bn' ? 'মুভি ডাউনলোড' : 'Download')
                : getText(currentLang, 'download_default')}
            </span>
          </button>

          {onToggleWatchlist && (
            <button
              onClick={(e) => onToggleWatchlist(movie.id, e)}
              className={`w-full sm:w-36 py-1.5 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border ${
                isWatchlisted
                  ? 'bg-red-500/10 text-[#E50914] border-[#E50914]/40'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-gray-300 border-slate-200 dark:border-white/10'
              }`}
            >
              <i className={isWatchlisted ? 'fas fa-bookmark text-[#E50914]' : 'far fa-bookmark'}></i>
              <span className="text-[11px]">{isWatchlisted ? getText(currentLang, 'in_watchlist') : getText(currentLang, 'add_watchlist')}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/90 dark:bg-[#12131A] rounded-xl border border-slate-200/80 dark:border-white/10 hover:border-[#E50914]/60 dark:hover:border-red-500/50 overflow-hidden flex flex-col group transition-all duration-300 hover:shadow-xl dark:hover:shadow-2xl hover:-translate-y-1">
      
      {/* Poster Image Wrapper */}
      <div 
        onClick={() => onOpenDetails(movie.id)}
        className="relative aspect-[2/3] w-full bg-slate-200 dark:bg-[#0A0A0C] overflow-hidden cursor-pointer group/img"
      >
        <img
          src={movie.thumbnailUrl}
          alt={movie.title}
          className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Cinematic Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent opacity-80 group-hover/img:opacity-60 transition-opacity"></div>

        {/* Top Badges: Quality & Watchlist Toggle */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 z-10">
          <span className="px-2 py-0.5 text-[9px] font-extrabold rounded-md bg-[#0A0A0C]/85 text-amber-400 border border-amber-500/30 backdrop-blur-md shadow-md">
            {movie.quality || 'HD 1080p'}
          </span>

          {onToggleWatchlist ? (
            <button
              onClick={(e) => onToggleWatchlist(movie.id, e)}
              className={`w-7 h-7 rounded-full flex items-center justify-center backdrop-blur-md border shadow-md transition-all active:scale-90 ${
                isWatchlisted
                  ? 'bg-[#E50914] text-white border-[#E50914]'
                  : 'bg-black/60 hover:bg-[#E50914] text-white border-white/20'
              }`}
              title={isWatchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
            >
              <i className={`text-xs ${isWatchlisted ? 'fas fa-bookmark' : 'far fa-bookmark'}`}></i>
            </button>
          ) : (
            isUnlocked ? (
              <span className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-emerald-600/90 text-white backdrop-blur-md flex items-center gap-1 shadow-md">
                <i className="fas fa-check-circle text-[8px]"></i> Unlocked
              </span>
            ) : (
              <span className="px-2 py-0.5 text-[9px] font-bold rounded-md bg-[#E50914] text-white backdrop-blur-md flex items-center gap-1 shadow-md">
                <i className="fas fa-play text-[7px]"></i> {movie.requiredAds || 3} Ads
              </span>
            )
          )}
        </div>

        {/* Center Hover Play Icon */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity bg-black/40 backdrop-blur-[2px]">
          <div className="w-12 h-12 rounded-full bg-[#E50914] text-white flex items-center justify-center shadow-xl transform scale-75 group-hover/img:scale-100 transition-transform">
            <i className="fas fa-play text-lg ml-0.5"></i>
          </div>
        </div>

        {/* Bottom Poster Info (IMDb & Downloads) */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-xs text-gray-200 font-medium z-10">
          <span className="flex items-center gap-1 bg-[#0A0A0C]/85 px-2 py-0.5 rounded-md text-[10px] border border-white/10 text-amber-400 font-extrabold backdrop-blur-sm">
            <i className="fas fa-star text-[9px]"></i> {movie.rating || '8.5'}
          </span>
          <span className="flex items-center gap-1 bg-[#0A0A0C]/85 px-2 py-0.5 rounded-md text-[9px] border border-white/10 text-gray-300 font-bold backdrop-blur-sm">
            <i className="fas fa-download text-[8px] text-[#E50914]"></i> {formatNumber(movie.downloads)}
          </span>
        </div>
      </div>

      {/* Card Details */}
      <div className="p-3.5 flex flex-col flex-1 justify-between gap-2.5">
        <div>
          {/* Year & Language */}
          <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-gray-400 font-bold mb-1">
            <span>{movie.year || '2024'}</span>
            <span className="truncate max-w-[110px] text-[#E50914] font-extrabold uppercase tracking-tight">{movie.language || 'Bengali / Hindi'}</span>
          </div>

          {/* Movie Title */}
          <h4 
            onClick={() => onOpenDetails(movie.id)}
            className="font-extrabold text-sm text-slate-900 dark:text-white group-hover:text-[#E50914] line-clamp-1 cursor-pointer transition-colors tracking-tight font-['Outfit']"
          >
            {movie.title}
          </h4>

          {/* Short Description */}
          <p className="text-[11px] text-slate-600 dark:text-gray-400 line-clamp-2 mt-1 leading-snug font-normal">
            {movie.description || 'Watch full movie trailer and download 4K HD version.'}
          </p>
        </div>

        {/* Download / Unlock CTA */}
        <div className="pt-1">
          <button
            onClick={() => onOpenDetails(movie.id)}
            className={`w-full py-2 px-3 rounded-lg font-extrabold text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md ${
              isUnlocked
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-950/40'
                : 'bg-[#E50914] hover:bg-red-700 text-white shadow-red-950/40'
            }`}
          >
            <i className={isUnlocked ? 'fas fa-check-circle text-xs' : 'fas fa-download text-[10px]'}></i>
            <span>
              {isUnlocked
                ? (currentLang === 'bn' ? 'মুভি ডাউনলোড' : 'Watch / Download')
                : getText(currentLang, 'download_default')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

