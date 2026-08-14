import React, { useState } from 'react';
import { MovieFile, LanguageCode, MovieReview } from '../types';
import { getText } from '../lib/translations';

interface MovieDetailsModalProps {
  movie: MovieFile | null;
  allMovies?: MovieFile[];
  currentLang: LanguageCode;
  userId: string;
  userName: string;
  isUnlocked: boolean;
  isWatchlisted?: boolean;
  onToggleWatchlist?: (id: string) => void;
  adProgress: number;
  requiredAds: number;
  isAdLoading: boolean;
  adCountdown: number | null;
  onClose: () => void;
  onWatchAdToUnlock: () => void;
  onWatchTrailer: (movie: MovieFile) => void;
  onSaveReview: (rating: number, text: string) => void;
  onDeleteReview: (userId: string) => void;
  onOpenImageViewer: (src: string) => void;
  onSelectMovie?: (movie: MovieFile) => void;
}

export const MovieDetailsModal: React.FC<MovieDetailsModalProps> = ({
  movie,
  allMovies = [],
  currentLang,
  userId,
  userName,
  isUnlocked,
  isWatchlisted = false,
  onToggleWatchlist,
  adProgress,
  requiredAds,
  isAdLoading,
  adCountdown,
  onClose,
  onWatchAdToUnlock,
  onWatchTrailer,
  onSaveReview,
  onDeleteReview,
  onOpenImageViewer,
  onSelectMovie
}) => {
  const [userRating, setUserRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);

  if (!movie) return null;

  const reviews = movie.reviews || [];
  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : (movie.rating ? String(movie.rating) : '8.5');

  const myReview = reviews.find(r => r.userId === userId);

  const handleStarClick = (val: number) => {
    setUserRating(val);
  };

  const handleEditClick = (r: MovieReview) => {
    setUserRating(r.rating);
    setReviewText(r.text);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setUserRating(0);
    setReviewText('');
    setIsEditing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userRating === 0) return;
    onSaveReview(userRating, reviewText);
    setUserRating(0);
    setReviewText('');
    setIsEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-100 dark:bg-[#0A0A0B] text-slate-900 dark:text-[#E5E7EB] flex flex-col overflow-hidden animate-fadeIn">
      
      {/* Top Fixed Navigation Header */}
      <div className="sticky top-0 z-30 bg-white dark:bg-[#0F0F10] border-b border-gray-200 dark:border-white/5 px-4 py-3 flex items-center justify-between shadow-sm dark:shadow-none">
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-[#141414] dark:hover:bg-[#1a1a1e] text-slate-700 dark:text-gray-300 hover:text-slate-900 dark:hover:text-white text-xs font-bold border border-gray-200 dark:border-white/10 transition-colors"
        >
          <i className="fas fa-arrow-left"></i>
          <span>{currentLang === 'bn' ? 'ফিরে যান' : 'Back to Movies'}</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          {onToggleWatchlist && (
            <button
              onClick={() => onToggleWatchlist(movie.id)}
              className={`px-3 py-1.5 rounded-full border text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 ${
                isWatchlisted
                  ? 'bg-red-500/10 text-[#E50914] border-[#E50914]'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-[#141414] dark:hover:bg-[#1a1a1e] text-slate-700 dark:text-gray-300 border-slate-200 dark:border-white/10'
              }`}
            >
              <i className={isWatchlisted ? 'fas fa-bookmark text-[#E50914]' : 'far fa-bookmark'}></i>
              <span className="hidden sm:inline">{isWatchlisted ? getText(currentLang, 'in_watchlist') : getText(currentLang, 'add_watchlist')}</span>
            </button>
          )}

          <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-[#E50914]/20 text-[#E50914] border border-[#E50914]/30 hidden sm:inline-block">
            {movie.quality || '4K Ultra HD'}
          </span>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-[#141414] dark:hover:bg-[#1a1a1e] text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center border border-gray-200 dark:border-white/10"
          >
            <i className="fas fa-times text-xs"></i>
          </button>
        </div>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto pb-32">
        
        {/* Hero Backdrop Banner Section */}
        <div className="relative w-full h-64 sm:h-80 md:h-[380px] bg-slate-900 dark:bg-[#0A0A0B] overflow-hidden">
          <img
            src={movie.backdropUrl || movie.thumbnailUrl}
            alt={movie.title}
            className="w-full h-full object-cover brightness-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-100 dark:from-[#0A0A0B] via-slate-100/40 dark:via-[#0A0A0B]/60 to-transparent"></div>
          
          {/* Quick Play Trailer Overlay Button */}
          {movie.trailerUrl && (
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                onClick={() => onWatchTrailer(movie)}
                className="group flex items-center gap-3 px-5 py-3 rounded-full bg-black/80 hover:bg-[#E50914] text-white font-extrabold text-xs uppercase tracking-wider border border-white/10 shadow-2xl backdrop-blur-md transition-all transform active:scale-95"
              >
                <i className="fas fa-play text-[#E50914] group-hover:text-white text-base"></i>
                <span>{getText(currentLang, 'watch_trailer')}</span>
              </button>
            </div>
          )}
        </div>

        {/* Movie Main Metadata Header Card */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-20 relative z-20">
          <div className="bg-white dark:bg-[#141414] border border-gray-200 dark:border-white/5 rounded-2xl p-5 sm:p-8 shadow-xl dark:shadow-2xl backdrop-blur-xl">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              
              {/* Poster Thumbnail */}
              <div 
                onClick={() => onOpenImageViewer(movie.thumbnailUrl)}
                className="w-32 sm:w-44 aspect-[2/3] rounded-lg overflow-hidden bg-slate-200 dark:bg-[#0A0A0B] border border-gray-300 dark:border-white/10 shadow-xl shrink-0 cursor-pointer group"
              >
                <img
                  src={movie.thumbnailUrl}
                  alt={movie.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Specs & Title */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-2 py-0.5 text-xs font-bold rounded bg-[#E50914] text-white uppercase">
                    {movie.category || 'Movie'}
                  </span>
                  <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-gray-300 border border-gray-200 dark:border-white/10">
                    {movie.year || '2024'}
                  </span>
                  <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-gray-300 border border-gray-200 dark:border-white/10">
                    {movie.duration || '2h 15m'}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight mb-3">
                  {movie.title}
                </h1>

                {/* Key Specs Row Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4 bg-slate-50 dark:bg-[#0A0A0B] p-3 sm:p-4 rounded-xl border border-gray-200 dark:border-white/5">
                  <div className="text-center">
                    <span className="text-[10px] uppercase text-slate-500 dark:text-gray-400 font-bold tracking-wider block">IMDb Rating</span>
                    <span className="text-sm sm:text-base font-extrabold text-amber-500 dark:text-amber-400 flex items-center justify-center gap-1 mt-0.5">
                      <i className="fas fa-star text-xs"></i> {avgRating}
                    </span>
                  </div>
                  <div className="text-center border-l border-gray-200 dark:border-white/5">
                    <span className="text-[10px] uppercase text-slate-500 dark:text-gray-400 font-bold tracking-wider block">Downloads</span>
                    <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white mt-0.5 block">
                      {movie.downloads || 0}
                    </span>
                  </div>
                  <div className="text-center border-l border-gray-200 dark:border-white/5">
                    <span className="text-[10px] uppercase text-slate-500 dark:text-gray-400 font-bold tracking-wider block">File Size</span>
                    <span className="text-sm sm:text-base font-extrabold text-slate-700 dark:text-gray-300 mt-0.5 block">
                      {movie.fileSize || '2.4 GB'}
                    </span>
                  </div>
                  <div className="text-center border-l border-gray-200 dark:border-white/5">
                    <span className="text-[10px] uppercase text-slate-500 dark:text-gray-400 font-bold tracking-wider block">Audio</span>
                    <span className="text-xs sm:text-sm font-bold text-[#E50914] mt-0.5 block truncate px-1">
                      {movie.language || 'Bengali / Hindi'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Synopsis Section */}
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-white/5">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2 uppercase tracking-wide">
                <i className="fas fa-align-left text-[#E50914]"></i>
                <span>{getText(currentLang, 'about_app')}</span>
              </h3>
              <p className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed whitespace-pre-line font-normal">
                {movie.description || 'Full movie storyline and high quality 4K download details.'}
              </p>
            </div>

            {/* Screenshots Gallery Section */}
            {movie.screenshots && movie.screenshots.length > 0 && (
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-white/5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2 uppercase tracking-wide">
                  <i className="fas fa-images text-[#E50914]"></i>
                  <span>{getText(currentLang, 'screenshots')}</span>
                </h3>
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                  {movie.screenshots.map((img, i) => (
                    <div
                      key={i}
                      onClick={() => onOpenImageViewer(img)}
                      className="shrink-0 w-52 sm:w-64 aspect-video rounded-lg overflow-hidden border border-gray-200 dark:border-white/10 cursor-pointer hover:border-[#E50914] transition-colors"
                    >
                      <img src={img} alt={`Still ${i}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Audience Reviews & Rating Section */}
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-white/5">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2 uppercase tracking-wide">
                <i className="fas fa-comments text-[#E50914]"></i>
                <span>{getText(currentLang, 'reviews')}</span>
              </h3>

              {/* Submit / Edit Review Form */}
              <div className="bg-slate-50 dark:bg-[#0A0A0B] p-4 sm:p-5 rounded-xl border border-gray-200 dark:border-white/5 mb-6">
                <h4 className="text-xs font-bold text-slate-700 dark:text-gray-300 mb-2 uppercase tracking-wider">
                  {getText(currentLang, 'rate_this')}
                </h4>
                
                {/* 5-Star Selector */}
                <div className="flex items-center gap-2 mb-3">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleStarClick(val)}
                      className="text-2xl hover:scale-125 transition-transform focus:outline-none"
                    >
                      <i
                        className={`fas fa-star ${
                          val <= userRating ? 'text-amber-500' : 'text-slate-300 dark:text-gray-800'
                        }`}
                      ></i>
                    </button>
                  ))}
                  <span className="ml-2 text-xs text-slate-600 dark:text-gray-400 font-bold">
                    {userRating > 0 ? `${userRating} / 5 Stars` : ''}
                  </span>
                </div>

                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder={currentLang === 'bn' ? 'সিনেমাটি কেমন লেগেছে লিখুন...' : 'Write your experience...'}
                  rows={2}
                  className="w-full p-3 text-xs rounded-lg bg-white dark:bg-[#141414] border border-gray-300 dark:border-white/10 text-slate-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#E50914] resize-none"
                ></textarea>

                <div className="flex gap-2 mt-3">
                  {isEditing && (
                    <button
                      onClick={handleCancelEdit}
                      className="flex-1 py-2 rounded-md bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-slate-700 dark:text-gray-300 font-bold text-xs"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    onClick={handleSubmit}
                    className="flex-1 py-2 rounded-md bg-[#E50914] hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider shadow-md"
                  >
                    {isEditing ? getText(currentLang, 'update_review') : getText(currentLang, 'submit_review')}
                  </button>
                </div>
              </div>

              {/* Reviews List */}
              <div className="space-y-3">
                {reviews.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-gray-500 text-center py-4 italic">
                    {getText(currentLang, 'no_reviews')}
                  </p>
                ) : (
                  reviews.map((rev, idx) => {
                    const isOwner = rev.userId === userId;
                    return (
                      <div
                        key={idx}
                        className="bg-slate-50 dark:bg-[#0A0A0B] p-3.5 rounded-lg border border-gray-200 dark:border-white/5 relative group"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-[#E50914]/20 text-[#E50914] font-bold text-xs flex items-center justify-center border border-[#E50914]/30">
                              {rev.user ? rev.user.charAt(0).toUpperCase() : 'U'}
                            </div>
                            <div>
                              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                {rev.user}
                                {isOwner && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#E50914]/30 text-[#E50914] font-bold">
                                    You
                                  </span>
                                )}
                              </span>
                              <span className="text-[10px] text-slate-500 dark:text-gray-500 block">
                                {new Date(rev.timestamp).toLocaleDateString()}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 text-xs text-amber-500 dark:text-amber-400">
                            {[...Array(5)].map((_, i) => (
                              <i
                                key={i}
                                className={`fas fa-star ${
                                  i < rev.rating ? 'text-amber-500 dark:text-amber-400' : 'text-slate-300 dark:text-gray-800'
                                }`}
                              ></i>
                            ))}
                          </div>
                        </div>

                        <p className="text-xs text-slate-700 dark:text-gray-300 leading-relaxed">
                          {rev.text}
                        </p>

                        {isOwner && (
                          <div className="mt-2 flex gap-3 text-xs">
                            <button
                              onClick={() => handleEditClick(rev)}
                              className="text-[#E50914] hover:underline font-semibold"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => onDeleteReview(rev.userId)}
                              className="text-red-500 hover:underline font-semibold"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Similar Movies Section */}
            {allMovies && allMovies.length > 1 && (
              <div className="mt-8 pt-6 border-t border-gray-200 dark:border-white/5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2 uppercase tracking-wide">
                  <i className="fas fa-[#E50914] fa-compact-disc text-[#E50914]"></i>
                  <span>{getText(currentLang, 'similar_movies')}</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {allMovies
                    .filter(m => m.id !== movie.id && (m.category === movie.category || m.language === movie.language))
                    .slice(0, 4)
                    .map((simMovie) => (
                      <div
                        key={simMovie.id}
                        onClick={() => {
                          if (onSelectMovie) onSelectMovie(simMovie);
                        }}
                        className="bg-slate-50 dark:bg-[#0A0A0B] rounded-lg border border-gray-200 dark:border-white/5 overflow-hidden p-2 cursor-pointer hover:border-[#E50914] transition-all group"
                      >
                        <div className="aspect-[2/3] rounded overflow-hidden mb-2 relative">
                          <img
                            src={simMovie.thumbnailUrl}
                            alt={simMovie.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <span className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 rounded text-[9px] text-amber-400 font-bold">
                            <i className="fas fa-star text-[8px]"></i> {simMovie.rating || '8.5'}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-[#E50914] transition-colors">
                          {simMovie.title}
                        </h4>
                        <span className="text-[10px] text-slate-500 dark:text-gray-400 font-medium">
                          {simMovie.year} • {simMovie.quality || '4K'}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Fixed Bottom Action Floating Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0F0F10]/95 border-t border-gray-200 dark:border-white/5 p-4 shadow-2xl backdrop-blur-xl">
        <div className="max-w-3xl mx-auto">
          {isUnlocked ? (
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={movie.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs uppercase tracking-wider text-center shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <i className="fas fa-download text-xs"></i>
                <span>{movie.btnName1 || (currentLang === 'bn' ? '৪কে ডাউনলোড সার্ভার ১' : 'Download 4K Link 1')}</span>
              </a>

              {movie.downloadUrl2 && (
                <a
                  href={movie.downloadUrl2}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 px-4 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-extrabold text-xs uppercase tracking-wider text-center shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <i className="fas fa-link text-xs"></i>
                  <span>{movie.btnName2 || (currentLang === 'bn' ? '১০৮০পি ডাউনলোড সার্ভার ২' : 'Download 1080p Link 2')}</span>
                </a>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <button
                disabled={isAdLoading || adCountdown !== null}
                onClick={onWatchAdToUnlock}
                className="w-full py-3.5 px-5 rounded-lg bg-[#E50914] hover:bg-red-700 text-white font-extrabold text-xs uppercase tracking-wider text-center shadow-xl flex items-center justify-center gap-2 transition-all transform active:scale-95 disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {isAdLoading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    <span>{getText(currentLang, 'loading_ad')}</span>
                  </>
                ) : adCountdown !== null ? (
                  <>
                    <i className="fas fa-hourglass-half text-amber-300 animate-pulse"></i>
                    <span>{getText(currentLang, 'wait_text', { cd: adCountdown })}</span>
                  </>
                ) : (
                  <>
                    <i className="fas fa-lock-open text-amber-300"></i>
                    <span>
                      {getText(currentLang, 'unlock_btn')} ({adProgress}/{requiredAds})
                    </span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-[11px] text-gray-400 font-semibold px-1">
                <span>Watch {requiredAds} short video ads to unlock full 4K download link</span>
                <span className="text-[#E50914]">{adProgress} / {requiredAds} Completed</span>
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
