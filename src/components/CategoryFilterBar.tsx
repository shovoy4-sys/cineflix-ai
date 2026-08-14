import React from 'react';
import { LanguageCode } from '../types';

export interface CategoryItem {
  id: string;
  label: string | { en: string; bn?: string; hi?: string };
  icon?: string;
}

interface CategoryFilterBarProps {
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  currentLang: LanguageCode;
  categories?: CategoryItem[];
}

const DEFAULT_CATEGORY_ICONS: Record<string, string> = {
  all: 'fa-film',
  trending: 'fa-fire',
  bengali: 'fa-clapperboard',
  hollywood: 'fa-globe',
  bollywood: 'fa-masks-theater',
  action: 'fa-explosion',
  scifi: 'fa-meteor',
  horror: 'fa-ghost',
  animation: 'fa-wand-magic-sparkles',
  drama: 'fa-masks-theater',
  comedy: 'fa-[#E50914] fa-[#FFCA28] fa-laugh-beam',
  thriller: 'fa-user-ninja'
};

export const CategoryFilterBar: React.FC<CategoryFilterBarProps> = ({
  selectedCategory,
  onSelectCategory,
  currentLang,
  categories = []
}) => {
  if (categories.length === 0) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 tracking-wide uppercase">
          <i className="fas fa-layer-group text-[#E50914]"></i>
          <span>
            {currentLang === 'bn' ? 'ক্যাটাগরি ফিল্টার' : currentLang === 'hi' ? 'श्रेणियाँ' : 'Categories'}
          </span>
        </h3>
        <span className="text-xs text-slate-500 dark:text-gray-400 font-medium">
          {categories.length} {currentLang === 'bn' ? 'টি ক্যাটাগরি' : 'Categories'}
        </span>
      </div>

      {/* Scrollable pill container */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 pt-1 -mx-2 px-2 scroll-smooth">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          
          let displayLabel = cat.id;
          if (typeof cat.label === 'string') {
            displayLabel = cat.label;
          } else if (typeof cat.label === 'object' && cat.label) {
            displayLabel = cat.label[currentLang] || cat.label['en'] || cat.id;
          }

          const iconClass = cat.icon || DEFAULT_CATEGORY_ICONS[cat.id.toLowerCase()] || 'fa-tag';

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 shrink-0 border ${
                isSelected
                  ? 'bg-[#E50914] text-white border-[#E50914] shadow-md shadow-red-950/50'
                  : 'bg-white hover:bg-slate-200/60 text-slate-700 border-gray-200 dark:bg-[#141414] dark:hover:bg-[#1a1a1e] dark:text-gray-300 dark:border-white/10 dark:hover:border-white/20'
              }`}
            >
              <i className={`fas ${iconClass} ${isSelected ? 'text-white' : 'text-[#E50914]'}`}></i>
              <span className="capitalize">{displayLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

