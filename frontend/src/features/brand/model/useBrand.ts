/**
 * useBrand Hook
 * 
 * Hook for managing single brand data and members
 */

import { useState, useEffect, useCallback } from 'react';
import { brandApi } from '../api/brandApi';
import type { Brand, BrandMember } from './types';

interface UseBrandResult {
  brand: Brand | null;
  members: BrandMember[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useBrand = (brandId: number | null): UseBrandResult => {
  const [brand, setBrand] = useState<Brand | null>(null);
  const [members, setMembers] = useState<BrandMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadBrand = useCallback(async () => {
    if (!brandId) {
      setBrand(null);
      setMembers([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [brandData, membersData] = await Promise.all([
        brandApi.getById(brandId),
        brandApi.getMembers(brandId),
      ]);

      setBrand(brandData);
      setMembers(membersData);
    } catch (err) {
      console.error('Error loading brand:', err);
      setError(err instanceof Error ? err.message : 'Failed to load brand');
    } finally {
      setLoading(false);
    }
  }, [brandId]);

  useEffect(() => {
    loadBrand();
  }, [loadBrand]);

  const refetch = useCallback(async () => {
    await loadBrand();
  }, [loadBrand]);

  return {
    brand,
    members,
    loading,
    error,
    refetch,
  };
};

