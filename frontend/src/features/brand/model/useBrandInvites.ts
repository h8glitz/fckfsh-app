/**
 * useBrandInvites Hook
 * 
 * Hook for managing brand invites (sending and receiving)
 */

import { useState, useEffect, useCallback } from 'react';
import { brandApi } from '../api/brandApi';
import type { BrandInvite } from './types';

interface UseBrandInvitesResult {
  invites: BrandInvite[];
  loading: boolean;
  error: string | null;
  sendInvite: (brandId: number, userId: number, message?: string) => Promise<void>;
  acceptInvite: (inviteId: number) => Promise<void>;
  rejectInvite: (inviteId: number) => Promise<void>;
  refetch: () => Promise<void>;
}

export const useBrandInvites = (): UseBrandInvitesResult => {
  const [invites, setInvites] = useState<BrandInvite[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInvites = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const invitesData = await brandApi.getUserInvites();
      setInvites(invitesData);
    } catch (err) {
      console.error('Error loading invites:', err);
      setError(err instanceof Error ? err.message : 'Failed to load invites');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInvites();
  }, [loadInvites]);

  const sendInvite = useCallback(
    async (brandId: number, userId: number, message?: string) => {
      try {
        const newInvite = await brandApi.inviteMember(brandId, userId, message);
        setInvites((prev) => [newInvite, ...prev]);
      } catch (err) {
        console.error('Error sending invite:', err);
        throw err;
      }
    },
    []
  );

  const acceptInvite = useCallback(async (inviteId: number) => {
    try {
      await brandApi.acceptInvite(inviteId);
      setInvites((prev) => prev.filter((invite) => invite.id !== inviteId));
    } catch (err) {
      console.error('Error accepting invite:', err);
      throw err;
    }
  }, []);

  const rejectInvite = useCallback(async (inviteId: number) => {
    try {
      await brandApi.rejectInvite(inviteId);
      setInvites((prev) => prev.filter((invite) => invite.id !== inviteId));
    } catch (err) {
      console.error('Error rejecting invite:', err);
      throw err;
    }
  }, []);

  const refetch = useCallback(async () => {
    await loadInvites();
  }, [loadInvites]);

  return {
    invites,
    loading,
    error,
    sendInvite,
    acceptInvite,
    rejectInvite,
    refetch,
  };
};

