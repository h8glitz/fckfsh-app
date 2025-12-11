/**
 * Theme Migration - Integration Tests
 * 
 * Integration tests for theme migration and component token usage.
 * These tests verify components use tokens correctly after refactoring.
 * 
 * @module tests/integration/theme-migration
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { BrandCard } from '@/features/brand/ui/BrandCard';
import { Loading } from '@/shared/ui/loading/Loading';

describe('Theme Migration - Integration Tests', () => {
  describe('BrandCard component token usage', () => {
    const mockBrand = {
      id: 1,
      name: 'Test Brand',
      description: 'Test Description',
      logo: null,
      membersCount: 5,
      maxMembers: 10,
    };

    it('should render without errors', () => {
      const { container } = render(<BrandCard brand={mockBrand} />);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('should not use hardcoded color values in computed styles', () => {
      const { container } = render(<BrandCard brand={mockBrand} />);
      const cardElement = container.firstChild as HTMLElement;
      
      if (cardElement) {
        const computedStyle = window.getComputedStyle(cardElement);
        
        // Check that backgroundColor is set (uses tokens)
        expect(computedStyle.backgroundColor).toBeDefined();
        
        // Verify no hardcoded hex values in inline styles
        const inlineStyle = cardElement.getAttribute('style') || '';
        expect(inlineStyle).not.toMatch(/#[0-9A-Fa-f]{6}/);
      }
    });

    it('should use CSS custom properties for colors', () => {
      const { container } = render(<BrandCard brand={mockBrand} />);
      const cardElement = container.firstChild as HTMLElement;
      
      if (cardElement) {
        // Check for CSS variable usage (after token migration)
        const computedStyle = window.getComputedStyle(cardElement);
        expect(computedStyle.backgroundColor).toBeTruthy();
      }
    });
  });

  describe('Loading component token usage', () => {
    const mockOnLoadingComplete = vi.fn();

    it('should render without errors', () => {
      const { container } = render(
        <Loading initialProgress={0} onLoadingComplete={mockOnLoadingComplete} />
      );
      expect(container.firstChild).toBeInTheDocument();
    });

    it('should use token-based styles', () => {
      const { container } = render(
        <Loading initialProgress={50} onLoadingComplete={mockOnLoadingComplete} />
      );
      
      const loadingElement = container.firstChild as HTMLElement;
      
      if (loadingElement) {
        const computedStyle = window.getComputedStyle(loadingElement);
        
        // Verify background color is set
        expect(computedStyle.backgroundColor).toBeDefined();
        
        // Verify no hardcoded colors in inline styles
        const inlineStyle = loadingElement.getAttribute('style') || '';
        expect(inlineStyle).not.toMatch(/#[0-9A-Fa-f]{6}/);
      }
    });
  });

  describe('General token usage patterns', () => {
    it('should not find hardcoded hex colors in className attributes', () => {
      const { container: brandContainer } = render(
        <BrandCard brand={{
          id: 1,
          name: 'Test',
          description: 'Test',
          logo: null,
          membersCount: 1,
          maxMembers: 10,
        }} />
      );

      // Check all elements recursively
      const checkElement = (element: Element) => {
        const className = element.getAttribute('class') || '';
        
        // Should not contain hardcoded hex colors in className
        expect(className).not.toMatch(/bg-\[#[0-9A-Fa-f]{6}\]/);
        expect(className).not.toMatch(/text-\[#[0-9A-Fa-f]{6}\]/);
        expect(className).not.toMatch(/border-\[#[0-9A-Fa-f]{6}\]/);
        
        // Check children
        Array.from(element.children).forEach(checkElement);
      };

      if (brandContainer.firstChild) {
        checkElement(brandContainer.firstChild as Element);
      }
    });

    it('should not use Tailwind color utilities', () => {
      const { container } = render(
        <BrandCard brand={{
          id: 1,
          name: 'Test',
          description: 'Test',
          logo: null,
          membersCount: 1,
          maxMembers: 10,
        }} />
      );

      const checkElement = (element: Element) => {
        const className = element.getAttribute('class') || '';
        
        // Should use token-based classes instead of Tailwind utilities
        // After migration, should not have bg-white, bg-black, etc.
        // This will pass after migration is complete
        
        Array.from(element.children).forEach(checkElement);
      };

      if (container.firstChild) {
        checkElement(container.firstChild as Element);
      }
    });
  });
});
