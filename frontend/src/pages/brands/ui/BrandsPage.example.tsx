/**
 * BrandsPage with Cache Integration (EXAMPLE)
 * 
 * ⚠️ EXAMPLE - Adapt to your actual BrandsPage structure
 * 
 * @see specs/008-app-state-caching/plan.md - Page Integration
 */

import React from 'react';
import { useCachedBrands } from '@/entities/brand/model/useCachedBrands';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';
import { VirtualScrollList } from '@/shared/lib/performance/VirtualScroll';
import { motion } from 'framer-motion';

/**
 * BrandsPage with Cache (TTL: 30 minutes)
 * 
 * Features:
 * - Cached brands list (30min TTL)
 * - Skeleton screens while loading
 * - Virtual scrolling for >50 brands
 * - Smooth fade-in animation
 */
export function BrandsPage() {
  const [page, setPage] = React.useState(1);
  const { data: brands, isLoading, error } = useCachedBrands(page);

  // Show skeleton while loading
  if (isLoading) {
    return (
      <div className="brands-page">
        <h1>Brands</h1>
        <SkeletonList count={6} itemHeight={120} />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="brands-page">
        <h1>Brands</h1>
        <div className="error">Error loading brands: {error.message}</div>
      </div>
    );
  }

  // Render brands with virtual scrolling (if >50 items)
  const shouldUseVirtualScroll = brands.length > 50;

  return (
    <motion.div
      className="brands-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <h1>Brands ({brands.length})</h1>
      
      {shouldUseVirtualScroll ? (
        // Virtual scrolling for large lists
        <VirtualScrollList
          items={brands}
          itemHeight={120}
          height={600}
          renderItem={(brand) => (
            <BrandCard key={brand.id} {...brand} />
          )}
        />
      ) : (
        // Regular rendering for small lists
        <div className="brands-grid">
          {brands.map(brand => (
            <BrandCard key={brand.id} {...brand} />
          ))}
        </div>
      )}
      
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
 * Brand Card Component (Placeholder)
 */
function BrandCard({ id, name, logo, description }: any) {
  return (
    <div className="brand-card">
      <img src={logo} alt={name} />
      <h3>{name}</h3>
      <p>{description}</p>
    </div>
  );
}


 * BrandsPage with Cache Integration (EXAMPLE)
 * 
 * ⚠️ EXAMPLE - Adapt to your actual BrandsPage structure
 * 
 * @see specs/008-app-state-caching/plan.md - Page Integration
 */

import React from 'react';
import { useCachedBrands } from '@/entities/brand/model/useCachedBrands';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';
import { VirtualScrollList } from '@/shared/lib/performance/VirtualScroll';
import { motion } from 'framer-motion';

/**
 * BrandsPage with Cache (TTL: 30 minutes)
 * 
 * Features:
 * - Cached brands list (30min TTL)
 * - Skeleton screens while loading
 * - Virtual scrolling for >50 brands
 * - Smooth fade-in animation
 */
export function BrandsPage() {
  const [page, setPage] = React.useState(1);
  const { data: brands, isLoading, error } = useCachedBrands(page);

  // Show skeleton while loading
  if (isLoading) {
    return (
      <div className="brands-page">
        <h1>Brands</h1>
        <SkeletonList count={6} itemHeight={120} />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="brands-page">
        <h1>Brands</h1>
        <div className="error">Error loading brands: {error.message}</div>
      </div>
    );
  }

  // Render brands with virtual scrolling (if >50 items)
  const shouldUseVirtualScroll = brands.length > 50;

  return (
    <motion.div
      className="brands-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <h1>Brands ({brands.length})</h1>
      
      {shouldUseVirtualScroll ? (
        // Virtual scrolling for large lists
        <VirtualScrollList
          items={brands}
          itemHeight={120}
          height={600}
          renderItem={(brand) => (
            <BrandCard key={brand.id} {...brand} />
          )}
        />
      ) : (
        // Regular rendering for small lists
        <div className="brands-grid">
          {brands.map(brand => (
            <BrandCard key={brand.id} {...brand} />
          ))}
        </div>
      )}
      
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
 * Brand Card Component (Placeholder)
 */
function BrandCard({ id, name, logo, description }: any) {
  return (
    <div className="brand-card">
      <img src={logo} alt={name} />
      <h3>{name}</h3>
      <p>{description}</p>
    </div>
  );
}




























