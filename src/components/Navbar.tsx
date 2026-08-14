import React from 'react';
import { LanguageCode } from '../types';
import { getText } from '../lib/translations';

interface NavbarProps {
  userName: string;
  currentLang: LanguageCode;
  onOpenLanguageModal: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  activeTab: 'home' | 'categories' | 'history' | 'watchlist';
  onTabChange: (tab: 'home' | 'categories' | 'history' | 'watchlist') => void;
  watchlistCount?: number;
  appTitle?: string;
  themeGradient?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  userName,
  currentLang,
  onOpenLanguageModal,
  isDarkMode,
  onToggleDarkMode,
  searchTerm,
  onSearchChange,
  activeTab,
  onTabChange,
  watchlistCount = 0,
  appTitle = 'CineFlix HD'
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0A0A0C]/90 border-b border-slate-200/80 dark:border-white/10 transition-all duration-300 backdrop-blur-xl shadow-sm dark:shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-6">
          
          {/* Logo & Title */}
          <div 
            onClick={() => onTabChange('home')} 
            className="flex items-center gap-2.5 cursor-pointer group shrink-0"
          >
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#E50914] to-red-800 text-white shadow-lg shadow-red-600/30 group-hover:scale-105 transition-transform">
              <i className="fas fa-play text-sm ml-0.5"></i>
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping"></span>
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-amber-400 rounded-full"></span>
            </div>
            
            <div className="flex flex-col">
              <div className="text-slate-900 dark:text-white font-black text-xl sm:text-2xl tracking-tight font-['Outfit'] flex items-center gap-1.5 leading-none">
                <span>{appTitle.toUpperCase().includes('CINEFLIX') ? appTitle : 'CINEFLIX'}</span>
                <span className="bg-gradient-to-r from-red-600 to-amber-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded tracking-widest uppercase hidden sm:inline-block shadow-sm">
                  ULTRA 4K
                </span>
              </div>
              <span className="text-[10px] text-slate-500 dark:text-gray-400 font-medium tracking-wide hidden sm:block">
                Streaming & Downloads
              </span>
            </div>
          </div>

          {/* Desktop Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-4 relative">
            <div className="relative w-full">
              <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500 text-xs"></i>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={getText(currentLang, 'search_placeholder')}
                className="w-full pl-10 pr-12 py-2 text-xs rounded-full bg-slate-100 dark:bg-[#14151C] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#E5E7EB] placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#E50914] dark:focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all shadow-inner"
              />
              {searchTerm ? (
                <button 
                  onClick={() => onSearchChange('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <i className="fas fa-times-circle text-xs"></i>
                </button>
              ) : (
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400 dark:text-gray-600 bg-slate-200 dark:bg-white/5 px-1.5 py-0.5 rounded border border-slate-300 dark:border-white/5 pointer-events-none">
                  ⌘K
                </span>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            
            {/* Watchlist Quick Button */}
            <button
              onClick={() => onTabChange('watchlist')}
              className={`relative px-3 py-1.5 rounded-full border text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 ${
                activeTab === 'watchlist'
                  ? 'bg-red-500/10 dark:bg-red-500/20 text-[#E50914] border-[#E50914]'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-[#14151C] dark:hover:bg-[#1C1D27] text-slate-700 dark:text-gray-300 border-slate-200 dark:border-white/10'
              }`}
              title="My Saved Watchlist"
            >
              <i className="fas fa-bookmark text-xs text-[#E50914]"></i>
              <span className="hidden sm:inline">{getText(currentLang, 'nav_watchlist')}</span>
              {watchlistCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[#E50914] text-white text-[10px] font-black">
                  {watchlistCount}
                </span>
              )}
            </button>

            {/* Language Switcher */}
            <button
              onClick={onOpenLanguageModal}
              className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-[#14151C] dark:hover:bg-[#1C1D27] border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-gray-300 flex items-center gap-1.5 transition-colors"
              title="Change Language"
            >
              <i className="fas fa-globe text-[#E50914] text-xs"></i>
              <span className="uppercase font-mono text-[11px]">{currentLang}</span>
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={onToggleDarkMode}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-[#14151C] dark:hover:bg-[#1C1D27] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-gray-300 flex items-center justify-center transition-colors"
              title="Toggle Theme"
            >
              <i className={isDarkMode ? 'fas fa-sun text-amber-400 text-xs' : 'fas fa-moon text-slate-700 text-xs'}></i>
            </button>

            {/* User badge */}
            <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-gray-300">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-red-600 via-purple-600 to-blue-600 text-white flex items-center justify-center text-[10px] font-black shadow">
                {userName.substring(0, 2).toUpperCase()}
              </div>
              <span className="max-w-[100px] truncate font-bold text-xs">{userName}</span>
            </div>

          </div>
        </div>

        {/* Mobile Search Input */}
        <div className="md:hidden pb-3 pt-1">
          <div className="relative w-full">
            <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500 text-xs"></i>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={getText(currentLang, 'search_placeholder')}
              className="w-full pl-10 pr-9 py-2 text-xs rounded-full bg-slate-100 dark:bg-[#14151C] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#E5E7EB] placeholder-slate-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#E50914] transition-all"
            />
            {searchTerm && (
              <button 
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500 hover:text-slate-900 dark:hover:text-white"
              >
                <i className="fas fa-times-circle text-xs"></i>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

