/**
 * useBrandMembers Hook
 * 
 * Hook for managing brand members
 */

import { useState, useEffect, useCallback } from 'react';
import { brandApi } from '../api/brandApi';
import type { BrandMember, BrandRole } from './types';

interface UseBrandMembersParams {
  brandId: number | null;
  autoLoad?: boolean;
}

interface UseBrandMembersResult {
  members: BrandMember[];
  loading: boolean;
  error: string | null;
  removeMember: (memberId: number) => Promise<void>;
  updateMemberRole: (memberId: number, role: BrandRole) => Promise<void>;
  refetch: () => Promise<void>;
}

export const useBrandMembers = ({
  brandId,
  autoLoad = true,
}: UseBrandMembersParams): UseBrandMembersResult => {
  const [members, setMembers] = useState<BrandMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMembers = useCallback(async () => {
    if (!brandId) {
      setMembers([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const membersData = await brandApi.getMembers(brandId);
      setMembers(membersData);
    } catch (err) {
      console.error('Error loading brand members:', err);
      setError(err instanceof Error ? err.message : 'Failed to load members');
    } finally {
      setLoading(false);
    }
  }, [brandId]);

  useEffect(() => {
    if (autoLoad) {
      loadMembers();
    }
  }, [autoLoad, loadMembers]);

  const removeMember = useCallback(
    async (memberId: number) => {
      if (!brandId) return;

      try {
        await brandApi.removeMember(brandId, memberId);
        setMembers((prev) => prev.filter((m) => m.id !== memberId));
      } catch (err) {
        console.error('Error removing member:', err);
        throw err;
      }
    },
    [brandId]
  );

  const updateMemberRole = useCallback(
    async (memberId: number, role: BrandRole) => {
      if (!brandId) return;

      try {
        const updatedMember = await brandApi.updateMemberRole(brandId, memberId, role);
        setMembers((prev) => prev.map((m) => (m.id === memberId ? updatedMember : m)));
      } catch (err) {
        console.error('Error updating member role:', err);
        throw err;
      }
    },
    [brandId]
  );

  const refetch = useCallback(async () => {
    await loadMembers();
  }, [loadMembers]);

  return {
    members,
    loading,
    error,
    removeMember,
    updateMemberRole,
    refetch,
  };
};

