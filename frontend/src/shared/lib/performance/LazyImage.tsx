/**
 * Lazy Image Component
 * 
 * Lazy-loads images using Intersection Observer.
 * Only loads when image enters viewport.
 * 
 * @see specs/008-app-state-caching/research.md - Lazy Loading
 */

import React, { useEffect, useRef, useState } from 'react';
import { neutralColors, borderRadius } from '@/shared/config/design-tokens';

interface LazyImageProps {
  /** Image source URL */
  src: string;
  
  /** Alt text */
  alt: string;
  
  /** Placeholder image (optional) */
  placeholder?: string;
  
  /** Custom className */
  className?: string;
  
  /** Image width */
  width?: string | number;
  
  /** Image height */
  height?: string | number;
}

/**
 * Lazy Image Component
 * 
 * Loads image only when visible in viewport.
 * 
 * @example
 * ```tsx
 * <LazyImage
 *   src="/images/product.jpg"
 *   alt="Product image"
 *   width="300px"
 *   height="400px"
 * />
 * ```
 */
export function LazyImage({
  src,
  alt,
  placeholder,
  className = '',
  width,
  height,
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!imgRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(imgRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`lazy-image-container ${className}`}
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: neutralColors[200], // ✅ Design token
        borderRadius: borderRadius.md, // ✅ Design token
      }}
    >
      {/* Placeholder or skeleton while loading */}
      {!isLoaded && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: neutralColors[200], // ✅ Design token
          }}
        >
          {placeholder && (
            <img
              src={placeholder}
              alt=""
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: 'blur(10px)',
              }}
            />
          )}
        </div>
      )}

      {/* Actual image (loads only when in viewport) */}
      <img
        ref={imgRef}
        src={isInView ? src : ''}
        alt={alt}
        onLoad={() => setIsLoaded(true)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: isLoaded ? 1 : 0,
          transition: 'opacity 0.3s ease-in-out',
        }}
      />
    </div>
  );
}


 * Lazy Image Component
 * 
 * Lazy-loads images using Intersection Observer.
 * Only loads when image enters viewport.
 * 
 * @see specs/008-app-state-caching/research.md - Lazy Loading
 */

import React, { useEffect, useRef, useState } from 'react';
import { neutralColors, borderRadius } from '@/shared/config/design-tokens';

interface LazyImageProps {
  /** Image source URL */
  src: string;
  
  /** Alt text */
  alt: string;
  
  /** Placeholder image (optional) */
  placeholder?: string;
  
  /** Custom className */
  className?: string;
  
  /** Image width */
  width?: string | number;
  
  /** Image height */
  height?: string | number;
}

/**
 * Lazy Image Component
 * 
 * Loads image only when visible in viewport.
 * 
 * @example
 * ```tsx
 * <LazyImage
 *   src="/images/product.jpg"
 *   alt="Product image"
 *   width="300px"
 *   height="400px"
 * />
 * ```
 */
export function LazyImage({
  src,
  alt,
  placeholder,
  className = '',
  width,
  height,
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!imgRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(imgRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`lazy-image-container ${className}`}
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: neutralColors[200], // ✅ Design token
        borderRadius: borderRadius.md, // ✅ Design token
      }}
    >
      {/* Placeholder or skeleton while loading */}
      {!isLoaded && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: neutralColors[200], // ✅ Design token
          }}
        >
          {placeholder && (
            <img
              src={placeholder}
              alt=""
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: 'blur(10px)',
              }}
            />
          )}
        </div>
      )}

      {/* Actual image (loads only when in viewport) */}
      <img
        ref={imgRef}
        src={isInView ? src : ''}
        alt={alt}
        onLoad={() => setIsLoaded(true)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: isLoaded ? 1 : 0,
          transition: 'opacity 0.3s ease-in-out',
        }}
      />
    </div>
  );
}




























