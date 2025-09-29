export interface NewsItem {
  id: number;
  title: string;
  content: string;
  image?: string;
  createdAt: string;
  updatedAt?: string;
  brandId?: number;
  brandName?: string;
  brandLogo?: string;
  likes: number;
  views: number;
  isLiked?: boolean;
  isViewed?: boolean;
}

export interface NewsProps {
  onSelectNews?: (news: NewsItem) => void;
}

export interface NewsDetailsProps {
  newsId: number;
  onBack?: () => void;
}

export interface NewsState {
  news: NewsItem[];
  selectedNews: NewsItem | null;
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  page: number;
  limit: number;
}

export interface NewsFilters {
  brandId?: number;
  search?: string;
  sortBy?: 'latest' | 'popular';
}

export interface NewsActions {
  loadNews: (page?: number) => Promise<void>;
  loadMore: () => Promise<void>;
  selectNews: (news: NewsItem) => void;
  likeNews: (newsId: number) => Promise<void>;
  viewNews: (newsId: number) => Promise<void>;
  refresh: () => Promise<void>;
}