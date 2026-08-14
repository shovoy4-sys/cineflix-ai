export interface MovieReview {
  userId: string;
  user: string;
  rating: number;
  text: string;
  timestamp: number;
}

export interface MovieFile {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl: string; // Movie Poster
  backdropUrl?: string; // Movie High-Res Banner
  category?: string; // Genre / Category e.g., "Bengali Cinema", "Action", "Hollywood"
  categories?: string[]; // Multiple tags
  rating?: number; // IMDb rating e.g. 8.5
  quality?: '4K Ultra HD' | '1080p FHD' | '720p HD' | '3D HDR';
  year?: number | string;
  duration?: string; // e.g. "2h 45m"
  language?: string; // e.g. "Bengali Dub", "Hindi Dual Audio", "English"
  fileSize?: string; // e.g. "2.4 GB"
  trailerUrl?: string; // YouTube embed or trailer video URL
  downloadUrl: string;
  downloadUrl2?: string;
  btnName1?: string;
  btnName2?: string;
  requiredAds?: number | string;
  downloads: number;
  screenshots?: string[];
  reviews?: MovieReview[];
  isTrending?: boolean;
  isNewRelease?: boolean;
}

export interface SliderItem {
  id?: string;
  imageUrl: string;
  linkUrl?: string;
  title?: string;
  subtitle?: string;
  movieId?: string;
}

export interface AppSettings {
  appTitle?: string;
  themeColorFrom?: string;
  themeColorTo?: string;
  timerDuration?: number;
}

export interface AdSettings {
  adSlot1?: string;
  adSlot2?: string;
}

export type LanguageCode = 'en' | 'bn' | 'hi';

export type SortOption = 'downloads' | 'rating' | 'year' | 'title';

export type QualityFilterOption = 'all' | '4K Ultra HD' | '1080p FHD' | '3D HDR';

