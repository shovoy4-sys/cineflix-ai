import React from 'react';
import { SortOption, QualityFilterOption, LanguageCode } from '../types';
import { getText } from '../lib/translations';

interface MovieGridControlsProps {
  totalCount: number;
  currentLang: LanguageCode;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  qualityFilter: QualityFilterOption;
  onQualityFilterChange: (quality: QualityFilterOption) => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
}

export const MovieGridControls: React.FC<MovieGridControlsProps> = ({
  totalCount,
  currentLang,
  sortBy,
  onSortChange,
  qualityFilter,
  onQualityFilterChange,
  viewMode,
  onViewModeChange,
}) => {
  const qualities: { id: QualityFilterOption; label: string }[] = [
    { id: 'all', label: getText(currentLang, 'quality_all') },
    { id: '4K Ultra HD', label: '4K Ultra HD' },
    { id: '1080p FHD', label: '1080p FHD' },
    { id: '3D HDR', label: '3D HDR' },
  ];

  return (
    <div className="bg-white/80 dark:bg-[#12131A]/80 border border-slate-200/80 dark:border-white/10 rounded-xl p-3 sm:p-4 mb-6 backdrop-blur-md shadow-sm dark:shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 transition-all">
      
      {/* Left: Total Movie Counter & Title */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#E50914]/10 text-[#E50914] flex items-center justify-center font-bold text-sm border border-[#E50914]/20">
          <i className="fas fa-film text-xs"></i>
        </div>
        <div>
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white uppercase tracking-wider leading-none flex items-center gap-2 font-['Outfit']">
            <span>{getText(currentLang, 'available_files')}</span>
          </h2>
          <span className="text-[11px] font-medium text-slate-500 dark:text-gray-400 mt-0.5 block">
            {totalCount} {currentLang === 'bn' ? 'টি সিনেমা উপলব্ধ' : currentLang === 'hi' ? 'फिल्में उपलब्ध' : 'Titles Ready for 4K Unlock'}
          </span>
        </div>
      </div>

      {/* Right Controls: Quality Pills, Sort Dropdown, View Mode Toggle */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        
        {/* Quality Filter Chips */}
        <div className="flex items-center bg-slate-100 dark:bg-[#0A0A0C] p-1 rounded-lg border border-slate-200 dark:border-white/10 overflow-x-auto no-scrollbar max-w-full">
          {qualities.map((q) => (
            <button
              key={q.id}
              onClick={() => onQualityFilterChange(q.id)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-md whitespace-nowrap transition-all ${
                qualityFilter === q.id
                  ? 'bg-[#E50914] text-white shadow-sm'
                  : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>

        {/* Sort Select Dropdown */}
        <div className="relative flex items-center">
          <i className="fas fa-arrow-down-wide-short absolute left-3 text-slate-400 dark:text-gray-500 text-xs pointer-events-none z-10"></i>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="pl-8 pr-7 py-1.5 text-xs font-bold rounded-lg bg-slate-100 dark:bg-[#0A0A0C] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-gray-200 focus:outline-none focus:border-[#E50914] appearance-none cursor-pointer shadow-sm"
          >
            <option value="downloads">{getText(currentLang, 'sort_popular')}</option>
            <option value="rating">{getText(currentLang, 'sort_rating')}</option>
            <option value="year">{getText(currentLang, 'sort_year')}</option>
            <option value="title">{getText(currentLang, 'sort_title')}</option>
          </select>
          <i className="fas fa-chevron-down absolute right-2.5 text-slate-400 dark:text-gray-500 text-[10px] pointer-events-none"></i>
        </div>

        {/* View Mode Toggle Button */}
        <div className="flex items-center bg-slate-100 dark:bg-[#0A0A0C] p-1 rounded-lg border border-slate-200 dark:border-white/10">
          <button
            onClick={() => onViewModeChange('grid')}
            className={`w-7 h-7 rounded flex items-center justify-center text-xs transition-colors ${
              viewMode === 'grid'
                ? 'bg-[#E50914] text-white shadow'
                : 'text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            title={getText(currentLang, 'view_grid')}
          >
            <i className="fas fa-grid-2 text-[11px]"></i>
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={`w-7 h-7 rounded flex items-center justify-center text-xs transition-colors ${
              viewMode === 'list'
                ? 'bg-[#E50914] text-white shadow'
                : 'text-slate-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            title={getText(currentLang, 'view_list')}
          >
            <i className="fas fa-list-ul text-[11px]"></i>
          </button>
        </div>

      </div>

    </div>
  );
};
