/**
 * Virtual Scroll Component
 * 
 * Wrapper for react-window with virtualized list rendering.
 * Only renders visible items + buffer for 60 FPS performance.
 * 
 * @see specs/008-app-state-caching/research.md - Virtual Scrolling
 */

import React from 'react';
import { FixedSizeList } from 'react-window';

interface VirtualScrollListProps<T> {
  /** Array of items to render */
  items: T[];
  
  /** Height of each item in pixels */
  itemHeight: number;
  
  /** Height of viewport in pixels */
  height: number;
  
  /** Width of viewport (default: 100%) */
  width?: string | number;
  
  /** Render function for each item */
  renderItem: (item: T, index: number) => React.ReactNode;
  
  /** Custom className */
  className?: string;
}

/**
 * Virtual Scroll List
 * 
 * Efficiently renders large lists by only rendering visible items.
 * 
 * @example
 * ```tsx
 * <VirtualScrollList
 *   items={newsItems}
 *   itemHeight={120}
 *   height={600}
 *   renderItem={(item) => <NewsCard {...item} />}
 * />
 * ```
 */
export function VirtualScrollList<T>({
  items,
  itemHeight,
  height,
  width = '100%',
  renderItem,
  className = '',
}: VirtualScrollListProps<T>) {
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => (
    <div style={style}>
      {renderItem(items[index], index)}
    </div>
  );

  return (
    <FixedSizeList
      className={className}
      height={height}
      itemCount={items.length}
      itemSize={itemHeight}
      width={width}
      overscanCount={5} // Render 5 extra items above/below viewport
    >
      {Row}
    </FixedSizeList>
  );
}


 * Virtual Scroll Component
 * 
 * Wrapper for react-window with virtualized list rendering.
 * Only renders visible items + buffer for 60 FPS performance.
 * 
 * @see specs/008-app-state-caching/research.md - Virtual Scrolling
 */

import React from 'react';
import { FixedSizeList } from 'react-window';

interface VirtualScrollListProps<T> {
  /** Array of items to render */
  items: T[];
  
  /** Height of each item in pixels */
  itemHeight: number;
  
  /** Height of viewport in pixels */
  height: number;
  
  /** Width of viewport (default: 100%) */
  width?: string | number;
  
  /** Render function for each item */
  renderItem: (item: T, index: number) => React.ReactNode;
  
  /** Custom className */
  className?: string;
}

/**
 * Virtual Scroll List
 * 
 * Efficiently renders large lists by only rendering visible items.
 * 
 * @example
 * ```tsx
 * <VirtualScrollList
 *   items={newsItems}
 *   itemHeight={120}
 *   height={600}
 *   renderItem={(item) => <NewsCard {...item} />}
 * />
 * ```
 */
export function VirtualScrollList<T>({
  items,
  itemHeight,
  height,
  width = '100%',
  renderItem,
  className = '',
}: VirtualScrollListProps<T>) {
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => (
    <div style={style}>
      {renderItem(items[index], index)}
    </div>
  );

  return (
    <FixedSizeList
      className={className}
      height={height}
      itemCount={items.length}
      itemSize={itemHeight}
      width={width}
      overscanCount={5} // Render 5 extra items above/below viewport
    >
      {Row}
    </FixedSizeList>
  );
}




























