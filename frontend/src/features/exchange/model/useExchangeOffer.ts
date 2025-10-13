// Hook for creating/managing user's exchange listings (T026)
import { useState, useCallback } from 'react';
import { exchangeApi } from '../api/exchangeApi';
import { CreateOfferData, ExchangeOffer } from './types';

interface UseExchangeOfferReturn {
  creating: boolean;
  error: string | null;
  userListings: ExchangeOffer[];
  createListing: (data: CreateOfferData) => Promise<ExchangeOffer | null>;
  cancelListing: (listingId: number) => Promise<void>;
  refetchUserListings: () => Promise<void>;
}

export function useExchangeOffer(): UseExchangeOfferReturn {
  const [creating, setCreating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [userListings, setUserListings] = useState<ExchangeOffer[]>([]);

  const createListing = useCallback(async (data: CreateOfferData): Promise<ExchangeOffer | null> => {
    try {
      setCreating(true);
      setError(null);

      const newListing = await exchangeApi.createListing(data);
      
      // Add to user listings
      setUserListings((prev) => [newListing, ...prev]);
      
      return newListing;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create listing';
      setError(errorMessage);
      console.error('Error creating listing:', err);
      return null;
    } finally {
      setCreating(false);
    }
  }, []);

  const cancelListing = useCallback(async (listingId: number): Promise<void> => {
    try {
      setError(null);
      
      await exchangeApi.cancelListing(listingId);
      
      // Remove from user listings
      setUserListings((prev) => prev.filter((listing) => listing.id !== listingId));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to cancel listing';
      setError(errorMessage);
      console.error('Error canceling listing:', err);
      throw err;
    }
  }, []);

  const refetchUserListings = useCallback(async (): Promise<void> => {
    try {
      setError(null);
      
      const listings = await exchangeApi.getSentTrades();
      setUserListings(listings);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch user listings';
      setError(errorMessage);
      console.error('Error fetching user listings:', err);
    }
  }, []);

  return {
    creating,
    error,
    userListings,
    createListing,
    cancelListing,
    refetchUserListings,
  };
}

