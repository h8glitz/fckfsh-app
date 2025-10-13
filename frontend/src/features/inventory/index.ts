// Public API for inventory feature
export { Inventory } from './ui/Inventory';
export { useInventory } from './model/useInventory';
export { InventoryGrid } from './ui/InventoryGrid';
export { InventoryFilters } from './ui/InventoryFilters';
export { EquippedItems } from './ui/EquippedItems';

export type {
  InventoryProps,
  InventoryState,
  InventoryFilters as InventoryFiltersType,
  InventoryStats,
  InventoryEvents
} from './model/types';

export { InventorySortOption } from './model/types';