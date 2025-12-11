/**
 * NewsPage with Cache Integration (EXAMPLE)
 * 
 * ⚠️ EXAMPLE - Adapt to your actual NewsPage structure
 * 
 * @see specs/008-app-state-caching/plan.md - Page Integration
 */

import React from 'react';
import { useCachedNews } from '@/entities/news/model/useCachedNews';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';
import { VirtualScrollList } from '@/shared/lib/performance/VirtualScroll';
import { motion } from 'framer-motion';

/**
 * NewsPage with Cache (TTL: 15 minutes - SHORTEST)
 * 
 * Features:
 * - Cached news list (15min TTL - high update frequency)
 * - Skeleton screens while loading
 * - Virtual scrolling for performance
 * - Filter support (separate cache per filter combination)
 */
export function NewsPage() {
  const [page, setPage] = React.useState(1);
  const [filters, setFilters] = React.useState<Record<string, unknown>>({});
  
  const { data: news, isLoading, error } = useCachedNews(page, filters);

  // Show skeleton while loading
  if (isLoading) {
    return (
      <div className="news-page">
        <h1>News</h1>
        <SkeletonList count={5} itemHeight={140} />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="news-page">
        <h1>News</h1>
        <div className="error">Error loading news: {error.message}</div>
      </div>
    );
  }

  return (
    <motion.div
      className="news-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <h1>Latest News</h1>
      
      {/* Filters */}
      <div className="news-filters">
        <button onClick={() => setFilters({})}>All</button>
        <button onClick={() => setFilters({ category: 'fashion' })}>
          Fashion
        </button>
        <button onClick={() => setFilters({ category: 'trends' })}>
          Trends
        </button>
      </div>
      
      {/* News List with Virtual Scrolling */}
      <VirtualScrollList
        items={news}
        itemHeight={140}
        height={700}
        renderItem={(newsItem) => (
          <NewsCard key={newsItem.id} {...newsItem} />
        )}
      />
      
      {/* Pagination */}
      <div className="pagination">
        <button onClick={() => setPage(p => Math.max(1, p - 1))}>
          Previous
        </button>
        <span>Page {page}</span>
        <button onClick={() => setPage(p => p + 1)}>
          Next
        </button>
      </div>
    </motion.div>
  );
}

/**
 * News Card Component (Placeholder)
 */
function NewsCard({ id, title, content, createdAt }: any) {
  return (
    <div className="news-card">
      <h3>{title}</h3>
      <p>{content}</p>
      <time>{new Date(createdAt).toLocaleDateString()}</time>
    </div>
  );
}


 * NewsPage with Cache Integration (EXAMPLE)
 * 
 * ⚠️ EXAMPLE - Adapt to your actual NewsPage structure
 * 
 * @see specs/008-app-state-caching/plan.md - Page Integration
 */

import React from 'react';
import { useCachedNews } from '@/entities/news/model/useCachedNews';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';
import { VirtualScrollList } from '@/shared/lib/performance/VirtualScroll';
import { motion } from 'framer-motion';

/**
 * NewsPage with Cache (TTL: 15 minutes - SHORTEST)
 * 
 * Features:
 * - Cached news list (15min TTL - high update frequency)
 * - Skeleton screens while loading
 * - Virtual scrolling for performance
 * - Filter support (separate cache per filter combination)
 */
export function NewsPage() {
  const [page, setPage] = React.useState(1);
  const [filters, setFilters] = React.useState<Record<string, unknown>>({});
  
  const { data: news, isLoading, error } = useCachedNews(page, filters);

  // Show skeleton while loading
  if (isLoading) {
    return (
      <div className="news-page">
        <h1>News</h1>
        <SkeletonList count={5} itemHeight={140} />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="news-page">
        <h1>News</h1>
        <div className="error">Error loading news: {error.message}</div>
      </div>
    );
  }

  return (
    <motion.div
      className="news-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <h1>Latest News</h1>
      
      {/* Filters */}
      <div className="news-filters">
        <button onClick={() => setFilters({})}>All</button>
        <button onClick={() => setFilters({ category: 'fashion' })}>
          Fashion
        </button>
        <button onClick={() => setFilters({ category: 'trends' })}>
          Trends
        </button>
      </div>
      
      {/* News List with Virtual Scrolling */}
      <VirtualScrollList
        items={news}
        itemHeight={140}
        height={700}
        renderItem={(newsItem) => (
          <NewsCard key={newsItem.id} {...newsItem} />
        )}
      />
      
      {/* Pagination */}
      <div className="pagination">
        <button onClick={() => setPage(p => Math.max(1, p - 1))}>
          Previous
        </button>
        <span>Page {page}</span>
        <button onClick={() => setPage(p => p + 1)}>
          Next
        </button>
      </div>
    </motion.div>
  );
}

/**
 * News Card Component (Placeholder)
 */
function NewsCard({ id, title, content, createdAt }: any) {
  return (
    <div className="news-card">
      <h3>{title}</h3>
      <p>{content}</p>
      <time>{new Date(createdAt).toLocaleDateString()}</time>
    </div>
  );
}




























