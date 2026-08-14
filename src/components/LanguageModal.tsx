import React from 'react';
import { LanguageCode } from '../types';
import { getText } from '../lib/translations';

interface LanguageModalProps {
  isOpen: boolean;
  currentLang: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  onClose: () => void;
}

export const LanguageModal: React.FC<LanguageModalProps> = ({
  isOpen,
  currentLang,
  onSelectLanguage,
  onClose
}) => {
  if (!isOpen) return null;

  const languages: { code: LanguageCode; name: string; native: string; icon: string }[] = [
    { code: 'en', name: 'English', native: 'English', icon: '🇺🇸' },
    { code: 'bn', name: 'Bengali', native: 'বাংলা', icon: '🇧🇩' },
    { code: 'hi', name: 'Hindi', native: 'हिन्दी', icon: '🇮🇳' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-sm bg-white dark:bg-[#141414] border border-gray-200 dark:border-white/10 rounded-2xl p-6 shadow-2xl relative text-center">
        
        <div className="w-14 h-14 rounded-full bg-[#E50914]/20 text-[#E50914] flex items-center justify-center mx-auto mb-4 border border-[#E50914]/30">
          <i className="fas fa-language text-2xl"></i>
        </div>

        <h3 className="text-lg font-black text-slate-900 dark:text-white font-['Outfit'] mb-1">
          {getText(currentLang, 'select_language')}
        </h3>
        <p className="text-xs text-slate-600 dark:text-gray-400 mb-6">
          Choose your preferred language for movie titles and controls.
        </p>

        <div className="space-y-2.5">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => onSelectLanguage(lang.code)}
              className={`w-full py-3 px-4 rounded-lg font-bold text-xs uppercase tracking-wider flex items-center justify-between transition-all border ${
                currentLang === lang.code
                  ? 'bg-[#E50914] text-white border-[#E50914] shadow-lg shadow-red-950/50 scale-[1.02]'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-gray-200 dark:bg-[#0A0A0B] dark:hover:bg-white/5 dark:text-gray-200 dark:border-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{lang.icon}</span>
                <span className="font-extrabold normal-case text-sm">{lang.native}</span>
              </div>
              {currentLang === lang.code && (
                <i className="fas fa-check-circle text-white"></i>
              )}
            </button>
          ))}
        </div>

        <button
          onClick={onClose}
          className="mt-5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-gray-400 dark:hover:text-white transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
