import React, { useState, useEffect, useMemo } from 'react';
import { 
  MovieFile, 
  SliderItem, 
  LanguageCode, 
  AppSettings, 
  AdSettings,
  SortOption,
  QualityFilterOption
} from './types';
import { getText } from './lib/translations';
import { 
  db, 
  rtdb,
  auth, 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  updateDoc, 
  increment, 
  query, 
  orderBy, 
  onSnapshot,
  signInAnonymously,
  isFirebaseConfigured,
  getFirebaseConfig,
  ref,
  get
} from './lib/firebase';

import { Navbar } from './components/Navbar';
import { MovieHeroBanner } from './components/MovieHeroBanner';
import { CategoryFilterBar, CategoryItem } from './components/CategoryFilterBar';
import { MovieGridControls } from './components/MovieGridControls';
import { MovieCard } from './components/MovieCard';
import { MovieDetailsModal } from './components/MovieDetailsModal';
import { TrailerModal } from './components/TrailerModal';
import { HistoryView } from './components/HistoryView';
import { WatchlistView } from './components/WatchlistView';
import { LanguageModal } from './components/LanguageModal';
import { ImageViewerModal } from './components/ImageViewerModal';

declare global {
  interface Window {
    Telegram?: any;
    Adsgram?: any;
  }
}

export default function App() {
  // Navigation & UI States
  const [activeTab, setActiveTab] = useState<'home' | 'categories' | 'history' | 'watchlist'>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('downloads');
  const [qualityFilter, setQualityFilter] = useState<QualityFilterOption>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Watchlist State
  const [watchlistIds, setWatchlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('userWatchlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  
  // Settings & Theme
  const [currentLang, setCurrentLang] = useState<LanguageCode>('en');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [appSettings, setAppSettings] = useState<AppSettings>({
    appTitle: 'CineFlix HD',
    timerDuration: 10
  });
  const [adSettings, setAdSettings] = useState<AdSettings>({});

  // Data Collections (Starts strictly empty - zero hardcoded data)
  const [movies, setMovies] = useState<MovieFile[]>([]);
  const [sliders, setSliders] = useState<SliderItem[]>([]);
  const [firestoreCategories, setFirestoreCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Active Modals & Selected Item States
  const [activeMovieId, setActiveMovieId] = useState<string | null>(null);
  const [trailerMovie, setTrailerMovie] = useState<MovieFile | null>(null);
  const [isLangModalOpen, setIsLangModalOpen] = useState<boolean>(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Ad Unlock States
  const [isAdLoading, setIsAdLoading] = useState<boolean>(false);
  const [adCountdown, setAdCountdown] = useState<number | null>(null);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Telegram User Information
  const [tgUser, setTgUser] = useState<{ id: string; name: string }>({
    id: 'guest_user',
    name: 'Guest User'
  });

  // 1. Initialize Telegram User & Auth
  useEffect(() => {
    try {
      if (window.Telegram?.WebApp) {
        const tg = window.Telegram.WebApp;
        tg.expand();
        if (tg.initDataUnsafe?.user) {
          setTgUser({
            id: tg.initDataUnsafe.user.id.toString(),
            name: tg.initDataUnsafe.user.first_name || tg.initDataUnsafe.user.username || 'Telegram User'
          });
        }
      } else {
        let storedId = localStorage.getItem('guestUserId');
        if (!storedId) {
          storedId = 'guest_' + Math.random().toString(36).substring(2, 10);
          localStorage.setItem('guestUserId', storedId);
        }
        setTgUser({ id: storedId, name: 'CineFlix Guest' });
      }
    } catch (e) {
      console.warn('Telegram WebApp context error:', e);
    }

    // Anonymous sign in with Firebase Auth if configured
    if (isFirebaseConfigured) {
      signInAnonymously(auth).catch((err) => {
        console.warn('Firebase Auth notice:', err);
      });
    }

    // Check language preference
    const savedLang = localStorage.getItem('userLanguage') as LanguageCode;
    if (savedLang && ['en', 'bn', 'hi'].includes(savedLang)) {
      setCurrentLang(savedLang);
    } else {
      setIsLangModalOpen(true);
    }

    // Check dark mode preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    } else {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // 2. Fetch Data from Firebase (Firestore + Realtime Database)
  const loadData = async () => {
    setIsLoading(true);

    if (!isFirebaseConfigured) {
      setMovies([]);
      setSliders([]);
      setIsLoading(false);
      return;
    }

    let fetchedMovies: MovieFile[] = [];
    let fetchedSliders: SliderItem[] = [];
    let fetchedCats: CategoryItem[] = [];

    // --- 2a. Try Firestore Settings & Collections ---
    try {
      if (db) {
        // General Settings
        try {
          const generalSnap = await getDoc(doc(db, "settings", "general"));
          if (generalSnap.exists()) {
            const gData = generalSnap.data();
            setAppSettings({
              appTitle: gData.appTitle || 'CineFlix HD',
              timerDuration: gData.timerDuration || 10,
              themeColorFrom: gData.themeColorFrom,
              themeColorTo: gData.themeColorTo
            });
          }
        } catch (e) {
          console.warn('Firestore settings notice:', e);
        }

        // Ads Settings
        try {
          const adsSnap = await getDoc(doc(db, "settings", "ads"));
          if (adsSnap.exists()) {
            setAdSettings(adsSnap.data());
          }
        } catch (e) {
          console.warn('Firestore ads notice:', e);
        }

        // Categories
        try {
          const catSnap = await getDocs(collection(db, "categories"));
          catSnap.forEach(d => {
            const data = d.data();
            fetchedCats.push({
              id: d.id,
              label: data.label || data.name || d.id,
              icon: data.icon || 'fa-tag'
            });
          });
        } catch (e) {
          console.warn('Firestore categories notice:', e);
        }

        // Sliders
        try {
          const qS = query(collection(db, "sliders"), orderBy("createdAt", "desc"));
          const slidersSnap = await getDocs(qS);
          slidersSnap.forEach(d => {
            fetchedSliders.push({ id: d.id, ...d.data() } as SliderItem);
          });
        } catch (e) {
          console.warn('Firestore sliders notice:', e);
        }

        // Movies / Files Collection
        try {
          const filesSnap = await getDocs(collection(db, "files"));
          filesSnap.forEach(d => {
            const data = d.data();
            fetchedMovies.push({
              id: d.id,
              title: data.title || 'Untitled',
              description: data.description || '',
              thumbnailUrl: data.thumbnailUrl || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=800&auto=format&fit=crop',
              backdropUrl: data.backdropUrl || data.thumbnailUrl,
              category: data.category || 'general',
              categories: data.categories || [data.category || 'general'],
              rating: Number(data.rating) || 8.0,
              quality: data.quality || 'HD',
              year: String(data.year || '2024'),
              duration: data.duration || '',
              language: data.language || '',
              fileSize: data.fileSize || '',
              downloadUrl: data.downloadUrl || '#',
              downloadUrl2: data.downloadUrl2,
              btnName1: data.btnName1,
              btnName2: data.btnName2,
              requiredAds: Number(data.requiredAds) || 3,
              downloads: Number(data.downloads) || 0,
              screenshots: data.screenshots || [],
              reviews: data.reviews || []
            });
          });
        } catch (e) {
          console.warn('Firestore files notice:', e);
        }
      }
    } catch (err) {
      console.warn('Firestore general notice:', err);
    }

    // --- 2b. Fallback or Sync with Realtime Database (rtdb) ---
    if (rtdb) {
      try {
        // Check RTDB files / movies
        const rtdbFilesSnap = await get(ref(rtdb, 'files'));
        const rtdbMoviesSnap = !rtdbFilesSnap.exists() ? await get(ref(rtdb, 'movies')) : null;
        const rawFiles = rtdbFilesSnap.exists() ? rtdbFilesSnap.val() : (rtdbMoviesSnap?.exists() ? rtdbMoviesSnap.val() : null);

        if (rawFiles && typeof rawFiles === 'object') {
          const rtdbMovies: MovieFile[] = [];
          Object.keys(rawFiles).forEach(key => {
            const data = rawFiles[key];
            if (data && typeof data === 'object') {
              rtdbMovies.push({
                id: key,
                title: data.title || 'Untitled',
                description: data.description || '',
                thumbnailUrl: data.thumbnailUrl || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=800&auto=format&fit=crop',
                backdropUrl: data.backdropUrl || data.thumbnailUrl,
                category: data.category || 'general',
                categories: data.categories || [data.category || 'general'],
                rating: Number(data.rating) || 8.0,
                quality: data.quality || 'HD',
                year: String(data.year || '2024'),
                duration: data.duration || '',
                language: data.language || '',
                fileSize: data.fileSize || '',
                downloadUrl: data.downloadUrl || '#',
                downloadUrl2: data.downloadUrl2,
                btnName1: data.btnName1,
                btnName2: data.btnName2,
                requiredAds: Number(data.requiredAds) || 3,
                downloads: Number(data.downloads) || 0,
                screenshots: data.screenshots || [],
                reviews: data.reviews || []
              });
            }
          });

          if (rtdbMovies.length > 0) {
            // Combine / merge movies ensuring unique IDs
            const existingIds = new Set(fetchedMovies.map(m => m.id));
            rtdbMovies.forEach(m => {
              if (!existingIds.has(m.id)) {
                fetchedMovies.push(m);
              }
            });
          }
        }

        // Check RTDB sliders
        const rtdbSlidersSnap = await get(ref(rtdb, 'sliders'));
        if (rtdbSlidersSnap.exists() && fetchedSliders.length === 0) {
          const rawSliders = rtdbSlidersSnap.val();
          if (rawSliders && typeof rawSliders === 'object') {
            Object.keys(rawSliders).forEach(key => {
              fetchedSliders.push({ id: key, ...rawSliders[key] });
            });
          }
        }

        // Check RTDB categories
        const rtdbCatSnap = await get(ref(rtdb, 'categories'));
        if (rtdbCatSnap.exists() && fetchedCats.length === 0) {
          const rawCats = rtdbCatSnap.val();
          if (rawCats && typeof rawCats === 'object') {
            Object.keys(rawCats).forEach(key => {
              const cData = rawCats[key];
              fetchedCats.push({
                id: key,
                label: cData.label || cData.name || key,
                icon: cData.icon || 'fa-tag'
              });
            });
          }
        }
      } catch (e) {
        console.warn('Realtime Database fetch notice:', e);
      }
    }

    setFirestoreCategories(fetchedCats);
    setSliders(fetchedSliders);
    setMovies(fetchedMovies);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();

    // Attach real-time listeners for live updates from Admin Panel
    if (isFirebaseConfigured && db) {
      try {
        // Listen to movies collection updates
        const unsubMovies = onSnapshot(collection(db, "files"), (snapshot) => {
          const liveMovies: MovieFile[] = [];
          snapshot.forEach(d => {
            const data = d.data();
            liveMovies.push({
              id: d.id,
              title: data.title || 'Untitled',
              description: data.description || '',
              thumbnailUrl: data.thumbnailUrl || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=800&auto=format&fit=crop',
              backdropUrl: data.backdropUrl || data.thumbnailUrl,
              category: data.category || 'general',
              categories: data.categories || [data.category || 'general'],
              rating: Number(data.rating) || 8.0,
              quality: data.quality || 'HD',
              year: String(data.year || '2024'),
              duration: data.duration || '',
              language: data.language || '',
              fileSize: data.fileSize || '',
              downloadUrl: data.downloadUrl || '#',
              downloadUrl2: data.downloadUrl2,
              btnName1: data.btnName1,
              btnName2: data.btnName2,
              requiredAds: Number(data.requiredAds) || 3,
              downloads: Number(data.downloads) || 0,
              screenshots: data.screenshots || [],
              reviews: data.reviews || []
            });
          });
          if (liveMovies.length > 0) {
            setMovies(liveMovies);
            setIsLoading(false);
          }
        }, (err) => console.warn('Live movies snapshot notice:', err));

        // Listen to sliders
        const unsubSliders = onSnapshot(collection(db, "sliders"), (snapshot) => {
          const liveSliders: SliderItem[] = [];
          snapshot.forEach(d => {
            liveSliders.push({ id: d.id, ...d.data() } as SliderItem);
          });
          setSliders(liveSliders);
        }, (err) => console.warn('Live sliders notice:', err));

        // Listen to categories
        const unsubCategories = onSnapshot(collection(db, "categories"), (snapshot) => {
          const liveCats: CategoryItem[] = [];
          snapshot.forEach(d => {
            const data = d.data();
            liveCats.push({
              id: d.id,
              label: data.label || data.name || d.id,
              icon: data.icon || 'fa-tag'
            });
          });
          if (liveCats.length > 0) {
            setFirestoreCategories(liveCats);
          }
        }, (err) => console.warn('Live categories notice:', err));

        return () => {
          unsubMovies();
          unsubSliders();
          unsubCategories();
        };
      } catch (err) {
        console.warn('Realtime listeners notice:', err);
      }
    }
  }, []);

  // Compute dynamic category items from Firestore + extracted movie categories
  const categoriesList = useMemo(() => {
    const map = new Map<string, CategoryItem>();

    // Standard All option
    map.set('all', {
      id: 'all',
      label: { en: 'All Items', bn: 'সবকটি', hi: 'सभी' },
      icon: 'fa-film'
    });

    // Add Firestore collection categories
    firestoreCategories.forEach(c => {
      map.set(c.id, c);
    });

    // Add extracted categories from movies
    movies.forEach(m => {
      if (m.category && !map.has(m.category)) {
        map.set(m.category, { id: m.category, label: m.category, icon: 'fa-tag' });
      }
      if (m.categories && Array.isArray(m.categories)) {
        m.categories.forEach(c => {
          if (c && !map.has(c)) {
            map.set(c, { id: c, label: c, icon: 'fa-tag' });
          }
        });
      }
    });

    return Array.from(map.values());
  }, [firestoreCategories, movies]);

  // Show Toast Utility
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Toggle Dark Mode
  const handleToggleDarkMode = () => {
    const nextTheme = !isDarkMode;
    setIsDarkMode(nextTheme);
    localStorage.setItem('theme', nextTheme ? 'dark' : 'light');
    if (nextTheme) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Language Selection
  const handleSelectLanguage = (lang: LanguageCode) => {
    setCurrentLang(lang);
    localStorage.setItem('userLanguage', lang);
    setIsLangModalOpen(false);
  };

  // Unlocked Check Utility
  const checkIsUnlocked = (movie: MovieFile) => {
    const req = Number(movie.requiredAds) || 3;
    const count = Number(localStorage.getItem(`adCount_${movie.id}`)) || 0;
    return count >= req;
  };

  const getAdProgress = (movie: MovieFile) => {
    return Number(localStorage.getItem(`adCount_${movie.id}`)) || 0;
  };

  // Watchlist Toggle
  const handleToggleWatchlist = (movieId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setWatchlistIds(prev => {
      let updated: string[];
      if (prev.includes(movieId)) {
        updated = prev.filter(id => id !== movieId);
        showToast('Removed from Watchlist');
      } else {
        updated = [...prev, movieId];
        showToast('Added to Watchlist!');
      }
      localStorage.setItem('userWatchlist', JSON.stringify(updated));
      return updated;
    });
  };

  // Filtered and Sorted movies
  const filteredMovies = useMemo(() => {
    let list = movies.filter(movie => {
      // Category match
      let categoryMatch = true;
      if (selectedCategory !== 'all') {
        if (movie.category === selectedCategory) {
          categoryMatch = true;
        } else if (movie.categories && movie.categories.includes(selectedCategory)) {
          categoryMatch = true;
        } else {
          categoryMatch = false;
        }
      }

      // Quality match
      let qualityMatch = true;
      if (qualityFilter !== 'all') {
        qualityMatch = (movie.quality || '').toLowerCase().includes(qualityFilter.toLowerCase());
      }

      // Search match
      let searchMatch = true;
      if (searchTerm.trim()) {
        const queryStr = searchTerm.toLowerCase();
        searchMatch = 
          movie.title.toLowerCase().includes(queryStr) ||
          (movie.description && movie.description.toLowerCase().includes(queryStr)) ||
          (movie.category && movie.category.toLowerCase().includes(queryStr)) ||
          (movie.language && movie.language.toLowerCase().includes(queryStr));
      }

      return categoryMatch && qualityMatch && searchMatch;
    });

    // Apply Sorting
    list.sort((a, b) => {
      if (sortBy === 'rating') {
        return (b.rating || 0) - (a.rating || 0);
      }
      if (sortBy === 'year') {
        return parseInt(b.year || '0') - parseInt(a.year || '0');
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      // Default: downloads
      return (b.downloads || 0) - (a.downloads || 0);
    });

    return list;
  }, [movies, selectedCategory, qualityFilter, searchTerm, sortBy]);

  // Unlocked Movies for History View
  const unlockedMoviesList = useMemo(() => {
    return movies.filter(m => checkIsUnlocked(m));
  }, [movies]);

  // Active Movie Object
  const activeMovie = useMemo(() => {
    if (!activeMovieId) return null;
    return movies.find(m => m.id === activeMovieId) || null;
  }, [activeMovieId, movies]);

  // Helper to show Adsgram ad safely or fallback
  const showAdsgramAd = async (): Promise<boolean> => {
    try {
      const tg = window.Telegram?.WebApp;
      if (tg?.initData && window.Adsgram) {
        const AdController = window.Adsgram.init({ blockId: "20214" });
        await AdController.show();
        return true;
      }
    } catch (err) {
      console.warn('Adsgram show notice:', err);
    }
    return false;
  };

  // Unlock / Watch Ad Logic
  const handleWatchAdToUnlock = async () => {
    if (!activeMovie) return;
    const req = Number(activeMovie.requiredAds) || 3;
    let currentCount = getAdProgress(activeMovie);

    if (currentCount >= req) return;

    setIsAdLoading(true);

    try {
      const adShown = await showAdsgramAd();
      if (!adShown) {
        await new Promise(r => setTimeout(r, 1200));
      }

      currentCount++;
      localStorage.setItem(`adCount_${activeMovie.id}`, String(currentCount));

      if (currentCount >= req) {
        showToast(getText(currentLang, 'unlocked_msg'));
        
        let history = JSON.parse(localStorage.getItem('downloadHistory') || '[]');
        if (!history.includes(activeMovie.id)) {
          history.push(activeMovie.id);
          localStorage.setItem('downloadHistory', JSON.stringify(history));
        }

        if (isFirebaseConfigured) {
          try {
            const ref = doc(db, "files", activeMovie.id);
            await updateDoc(ref, { downloads: increment(1) });
          } catch (e) {
            console.warn('Notice updating downloads count:', e);
          }
        }

        setMovies(prev => prev.map(m => m.id === activeMovie.id ? { ...m, downloads: (m.downloads || 0) + 1 } : m));
      } else {
        showToast(getText(currentLang, 'progress_text', { count: currentCount, req }));

        let cd = appSettings.timerDuration || 10;
        setAdCountdown(cd);
        const interval = setInterval(() => {
          cd--;
          if (cd <= 0) {
            clearInterval(interval);
            setAdCountdown(null);
          } else {
            setAdCountdown(cd);
          }
        }, 1000);
      }
    } catch (e) {
      console.warn('Ad playback error:', e);
      showToast(getText(currentLang, 'ad_failed'));
    } finally {
      setIsAdLoading(false);
    }
  };

  // Save / Submit Review
  const handleSaveReview = async (rating: number, text: string) => {
    if (!activeMovie) return;

    const existingReviews = [...(activeMovie.reviews || [])];
    const userIndex = existingReviews.findIndex(r => r.userId === tgUser.id);

    const newRev = {
      userId: tgUser.id,
      user: tgUser.name,
      rating,
      text,
      timestamp: Date.now()
    };

    if (userIndex >= 0) {
      existingReviews[userIndex] = newRev;
    } else {
      existingReviews.push(newRev);
    }

    setMovies(prev => prev.map(m => m.id === activeMovie.id ? { ...m, reviews: existingReviews } : m));
    showToast('Review saved successfully!');

    if (isFirebaseConfigured) {
      try {
        const ref = doc(db, "files", activeMovie.id);
        await updateDoc(ref, { reviews: existingReviews });
      } catch (e) {
        console.warn('Firestore update review notice:', e);
      }
    }
  };

  // Delete Review
  const handleDeleteReview = async (reviewUserId: string) => {
    if (!activeMovie) return;

    const updatedReviews = (activeMovie.reviews || []).filter(r => r.userId !== reviewUserId);
    setMovies(prev => prev.map(m => m.id === activeMovie.id ? { ...m, reviews: updatedReviews } : m));
    showToast('Review deleted');

    if (isFirebaseConfigured) {
      try {
        const ref = doc(db, "files", activeMovie.id);
        await updateDoc(ref, { reviews: updatedReviews });
      } catch (e) {
        console.warn('Firestore delete review notice:', e);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#0A0A0B] text-slate-800 dark:text-[#E5E7EB] flex flex-col font-['Outfit'] pb-20 selection:bg-[#E50914] selection:text-white transition-colors duration-300">
      
      {/* Navbar Header */}
      <Navbar
        userName={tgUser.name}
        currentLang={currentLang}
        onOpenLanguageModal={() => setIsLangModalOpen(true)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        watchlistCount={watchlistIds.length}
        appTitle={appSettings.appTitle}
      />

      {/* Main View Container */}
      <main className="flex-1">

        {/* Ad Container Slot 1 */}
        {adSettings.adSlot1 && (
          <div 
            className="max-w-7xl mx-auto px-4 my-3 flex justify-center overflow-hidden" 
            dangerouslySetInnerHTML={{ __html: adSettings.adSlot1 }} 
          />
        )}

        {/* TAB 1: HOME VIEW */}
        {activeTab === 'home' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12">
            
            {/* Hero Featured Slider */}
            {sliders.length > 0 || movies.length > 0 ? (
              <MovieHeroBanner
                sliders={sliders}
                movies={movies}
                currentLang={currentLang}
                onOpenMovieDetails={(id) => setActiveMovieId(id)}
                onWatchTrailer={(m) => setTrailerMovie(m)}
              />
            ) : null}

            {/* Ad Container Slot 2 */}
            {adSettings.adSlot2 && (
              <div 
                className="my-6 flex justify-center overflow-hidden" 
                dangerouslySetInnerHTML={{ __html: adSettings.adSlot2 }} 
              />
            )}

            {/* Dynamic Category Pills Filter */}
            {categoriesList.length > 1 && (
              <CategoryFilterBar
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                currentLang={currentLang}
                categories={categoriesList}
              />
            )}

            {/* Grid Controls (Sorting, Quality Filter, View Mode Toggle) */}
            {movies.length > 0 && (
              <MovieGridControls
                totalCount={filteredMovies.length}
                currentLang={currentLang}
                sortBy={sortBy}
                onSortChange={setSortBy}
                qualityFilter={qualityFilter}
                onQualityFilterChange={setQualityFilter}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
              />
            )}

            {/* Skeleton Loading or Movies Grid/List */}
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 my-6">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="bg-white dark:bg-[#141414] rounded-lg overflow-hidden border border-gray-200 dark:border-white/5 flex flex-col">
                    <div className="aspect-[2/3] skeleton-shimmer w-full"></div>
                    <div className="p-3 space-y-2">
                      <div className="h-4 skeleton-shimmer rounded w-3/4"></div>
                      <div className="h-3 skeleton-shimmer rounded w-1/2"></div>
                      <div className="h-8 skeleton-shimmer rounded-md w-full mt-2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : movies.length === 0 ? (
              /* Completely Empty State when no items in Firestore */
              <div className="text-center py-20 px-4 bg-white dark:bg-[#12131A] rounded-3xl border border-slate-200 dark:border-white/10 my-8 shadow-xl max-w-2xl mx-auto">
                <div className="w-20 h-20 rounded-full bg-red-500/10 text-[#E50914] flex items-center justify-center mx-auto mb-5 border border-red-500/20 shadow-inner">
                  <i className="fas fa-film text-3xl"></i>
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                  {currentLang === 'bn' ? 'কোনো মুভি পাওয়া যায়নি' : 'No Movies Available'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400 max-w-md mx-auto mb-6 leading-relaxed">
                  {currentLang === 'bn' 
                    ? 'নতুন মুভি ও কনটেন্ট শীঘ্রই যুক্ত করা হবে। রিলোড দিতে নিচের বাটনে চাপ দিন।' 
                    : 'New movies and content will be updated soon. Click below to refresh.'}
                </p>

                <div className="flex justify-center">
                  <button
                    onClick={() => loadData()}
                    className="px-6 py-2.5 rounded-full bg-[#E50914] hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 transition-transform active:scale-95 shadow-lg shadow-red-900/30"
                  >
                    <i className="fas fa-rotate"></i>
                    <span>{currentLang === 'bn' ? 'রিফ্রেশ করুন' : 'Refresh Content'}</span>
                  </button>
                </div>
              </div>
            ) : filteredMovies.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-[#12131A] rounded-2xl border border-slate-200 dark:border-white/10 my-4 shadow-sm">
                <i className="fas fa-search-minus text-5xl text-slate-400 dark:text-gray-600 mb-3 block"></i>
                <h3 className="text-base font-bold text-slate-800 dark:text-gray-300">No matching movies found</h3>
                <p className="text-xs text-slate-500 dark:text-gray-500 mt-1">
                  Try clearing your search query or reset the filters.
                </p>
                <button
                  onClick={() => { setSelectedCategory('all'); setQualityFilter('all'); setSearchTerm(''); }}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#E50914] text-white font-bold text-xs shadow-md"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className={
                viewMode === 'list' 
                  ? "flex flex-col gap-3" 
                  : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5"
              }>
                {filteredMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    currentLang={currentLang}
                    isUnlocked={checkIsUnlocked(movie)}
                    isWatchlisted={watchlistIds.includes(movie.id)}
                    onToggleWatchlist={handleToggleWatchlist}
                    onOpenDetails={(id) => setActiveMovieId(id)}
                    onWatchTrailer={(m) => setTrailerMovie(m)}
                    viewMode={viewMode}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CATEGORIES EXPLORER */}
        {activeTab === 'categories' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="mb-6">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2 font-['Outfit']">
                {getText(currentLang, 'categories_title')}
              </h2>
              <p className="text-xs text-slate-600 dark:text-gray-400">
                Browse all categories updated live from your Admin Panel.
              </p>
            </div>

            {categoriesList.length > 1 && (
              <CategoryFilterBar
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                currentLang={currentLang}
                categories={categoriesList}
              />
            )}

            {movies.length > 0 && (
              <MovieGridControls
                totalCount={filteredMovies.length}
                currentLang={currentLang}
                sortBy={sortBy}
                onSortChange={setSortBy}
                qualityFilter={qualityFilter}
                onQualityFilterChange={setQualityFilter}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
              />
            )}

            {filteredMovies.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-[#12131A] rounded-2xl border border-slate-200 dark:border-white/10 my-4 shadow-sm">
                <i className="fas fa-folder-open text-4xl text-slate-400 dark:text-gray-600 mb-2 block"></i>
                <p className="text-xs text-slate-500 dark:text-gray-400">No movies found in this category.</p>
              </div>
            ) : (
              <div className={
                viewMode === 'list' 
                  ? "flex flex-col gap-3" 
                  : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5"
              }>
                {filteredMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    currentLang={currentLang}
                    isUnlocked={checkIsUnlocked(movie)}
                    isWatchlisted={watchlistIds.includes(movie.id)}
                    onToggleWatchlist={handleToggleWatchlist}
                    onOpenDetails={(id) => setActiveMovieId(id)}
                    onWatchTrailer={(m) => setTrailerMovie(m)}
                    viewMode={viewMode}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: WATCHLIST VIEW */}
        {activeTab === 'watchlist' && (
          <WatchlistView
            watchlistIds={watchlistIds}
            allMovies={movies}
            unlockedMovieIds={unlockedMoviesList.map(m => m.id)}
            currentLang={currentLang}
            onOpenMovieDetails={(id) => setActiveMovieId(id)}
            onToggleWatchlist={handleToggleWatchlist}
            onWatchTrailer={(m) => setTrailerMovie(m)}
            onNavigateHome={() => setActiveTab('home')}
          />
        )}

        {/* TAB 4: UNLOCKED MOVIES HISTORY */}
        {activeTab === 'history' && (
          <HistoryView
            unlockedMovies={unlockedMoviesList}
            currentLang={currentLang}
            onOpenDetails={(id) => setActiveMovieId(id)}
          />
        )}
      </main>

      {/* Floating Bottom Navigation Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0A0A0C]/95 border-t border-slate-200/80 dark:border-white/10 backdrop-blur-xl shadow-2xl">
        <div className="max-w-lg mx-auto h-16 flex items-center justify-around px-2">
          
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
              activeTab === 'home' ? 'text-[#E50914] font-black' : 'text-slate-500 dark:text-gray-500 hover:text-slate-800 dark:hover:text-gray-300'
            }`}
          >
            <i className="fas fa-house text-lg mb-1"></i>
            <span className="text-[10px] uppercase tracking-wider">{getText(currentLang, 'nav_home')}</span>
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
              activeTab === 'categories' ? 'text-[#E50914] font-black' : 'text-slate-500 dark:text-gray-500 hover:text-slate-800 dark:hover:text-gray-300'
            }`}
          >
            <i className="fas fa-layer-group text-lg mb-1"></i>
            <span className="text-[10px] uppercase tracking-wider">{getText(currentLang, 'nav_categories')}</span>
          </button>

          <button
            onClick={() => setActiveTab('watchlist')}
            className={`flex flex-col items-center justify-center w-full h-full transition-colors relative ${
              activeTab === 'watchlist' ? 'text-[#E50914] font-black' : 'text-slate-500 dark:text-gray-500 hover:text-slate-800 dark:hover:text-gray-300'
            }`}
          >
            <i className="fas fa-bookmark text-lg mb-1"></i>
            <span className="text-[10px] uppercase tracking-wider">{getText(currentLang, 'nav_watchlist')}</span>
            {watchlistIds.length > 0 && (
              <span className="absolute top-1.5 right-6 w-4 h-4 rounded-full bg-[#E50914] text-white text-[9px] font-black flex items-center justify-center border border-white dark:border-[#0A0A0C]">
                {watchlistIds.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center justify-center w-full h-full transition-colors relative ${
              activeTab === 'history' ? 'text-[#E50914] font-black' : 'text-slate-500 dark:text-gray-500 hover:text-slate-800 dark:hover:text-gray-300'
            }`}
          >
            <i className="fas fa-check-double text-lg mb-1 text-[#E50914]"></i>
            <span className="text-[10px] uppercase tracking-wider">{getText(currentLang, 'nav_history')}</span>
            {unlockedMoviesList.length > 0 && (
              <span className="absolute top-1.5 right-6 w-4 h-4 rounded-full bg-emerald-600 text-white text-[9px] font-black flex items-center justify-center border border-white dark:border-[#0A0A0C]">
                {unlockedMoviesList.length}
              </span>
            )}
          </button>

        </div>
      </nav>

      {/* MODAL 1: Movie Details View */}
      {activeMovie && (
        <MovieDetailsModal
          movie={activeMovie}
          allMovies={movies}
          currentLang={currentLang}
          userId={tgUser.id}
          userName={tgUser.name}
          isUnlocked={checkIsUnlocked(activeMovie)}
          isWatchlisted={watchlistIds.includes(activeMovie.id)}
          onToggleWatchlist={(id) => handleToggleWatchlist(id)}
          adProgress={getAdProgress(activeMovie)}
          requiredAds={Number(activeMovie.requiredAds) || 3}
          isAdLoading={isAdLoading}
          adCountdown={adCountdown}
          onClose={() => setActiveMovieId(null)}
          onWatchAdToUnlock={handleWatchAdToUnlock}
          onWatchTrailer={(m) => setTrailerMovie(m)}
          onSaveReview={handleSaveReview}
          onDeleteReview={handleDeleteReview}
          onOpenImageViewer={(src) => setPreviewImage(src)}
          onSelectMovie={(m) => setActiveMovieId(m.id)}
        />
      )}

      {/* MODAL 2: Trailer Video Player */}
      <TrailerModal
        movie={trailerMovie}
        onClose={() => setTrailerMovie(null)}
        currentLang={currentLang}
      />

      {/* MODAL 3: Language Selector */}
      <LanguageModal
        isOpen={isLangModalOpen}
        currentLang={currentLang}
        onSelectLanguage={handleSelectLanguage}
        onClose={() => setIsLangModalOpen(false)}
      />

      {/* MODAL 4: Fullscreen Image Preview */}
      <ImageViewerModal
        imageSrc={previewImage}
        onClose={() => setPreviewImage(null)}
      />

      {/* Toast Alert Popup */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div className="bg-[#141414] text-white px-5 py-3 rounded-full shadow-2xl border border-[#E50914]/50 flex items-center gap-3 backdrop-blur-lg">
            <i className="fas fa-circle-check text-[#E50914] text-lg"></i>
            <span className="text-xs sm:text-sm font-bold">{toastMessage}</span>
          </div>
        </div>
      )}

    </div>
  );
}
