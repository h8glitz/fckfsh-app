// Public API for exchange feature (FSD compliant)
// Main page component
export { ExchangePage } from './ui/ExchangePage';

// Legacy wrapper (deprecated - use ExchangePage)
export { Exchange } from './ui/Exchange';

// UI Components
export { ExchangeOfferCard } from './ui/ExchangeOfferCard';
export { ExchangeOffersList } from './ui/ExchangeOffersList';
export { ExchangeHeader } from './ui/ExchangeHeader';
export { ExchangeModal } from './ui/ExchangeModal';
export { ExchangeFilters } from './ui/ExchangeFilters';
export { PlayerSelect } from './ui/PlayerSelect';
export { WarningModal } from './ui/WarningModal';

// Hooks
export { useExchange } from './model/useExchange';
export { useExchangeOffer } from './model/useExchangeOffer';

// Types
export type {
  ExchangeProps,
  ExchangeState,
  ExchangeOffer,
  ExchangeItem,
  ExchangeFilters as ExchangeFiltersType,
  CreateOfferData,
  UserSearchResult,
  ExchangeStatus,
} from './model/types';
