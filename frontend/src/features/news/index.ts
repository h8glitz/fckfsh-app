/**
 * News Feature - Barrel Export
 * Public API for news feature
 */

// Pages
export { NewsPage } from './ui/NewsPage';
export { NewsDetailsPage } from './ui/NewsDetailsPage';

// Components (for reuse in other features if needed)
export { NewsCard } from './ui/NewsCard';
export { NewsList } from './ui/NewsList';
export { NewsFilters } from './ui/NewsFilters';
export { CommentSection } from './ui/CommentSection';

// Types
export type {
  News,
  NewsDetailed,
  NewsComment,
  NewsFilters,
  NewsNoApprove,
  LikeResponse,
  CommentPostRequest,
} from './model/types';

export { NewsModerationStatus } from './model/types';

// Hooks
export { useNews } from './model/useNews';
export { useNewsDetails } from './model/useNewsDetails';

// API (exposed for testing or advanced use cases)
export { newsApi } from './api/newsApi';
