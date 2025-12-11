/**
 * Theme Token Definitions
 * 
 * Design tokens for the fckfsh application theme system.
 * Extracted from existing hardcoded colors and consolidated using Delta-E algorithm.
 * 
 * @module shared/config/theme-tokens
 */

export interface TokenDefinition {
  value: string;
  description: string;
  category: 'text' | 'background' | 'border' | 'surface' | 'semantic' | 'opacity' | 'effects';
  cssVariable?: string;
}

export type TokenCategory = 'text' | 'background' | 'border' | 'surface' | 'semantic' | 'opacity' | 'effects';

/**
 * Light Theme Token Definitions
 * These tokens define the color palette for the light theme.
 */
export const lightThemeTokens: Record<string, TokenDefinition> = {
  // ============================================================================
  // TEXT COLORS
  // ============================================================================
  
  'text-primary': {
    value: '#000000',
    description: 'Primary text color for headings and body content',
    category: 'text',
    cssVariable: '--color-text-primary',
  },
  
  'text-secondary': {
    value: '#4a4a4a',
    description: 'Secondary text color for less prominent content',
    category: 'text',
    cssVariable: '--color-text-secondary',
  },
  
  'text-hint': {
    value: '#999999',
    description: 'Hint text color for placeholders and subtle information',
    category: 'text',
    cssVariable: '--color-text-hint',
  },
  
  'text-disabled': {
    value: '#cccccc',
    description: 'Disabled text color for inactive elements',
    category: 'text',
    cssVariable: '--color-text-disabled',
  },
  
  'text-inverse': {
    value: '#ffffff',
    description: 'Inverse text color for dark backgrounds',
    category: 'text',
    cssVariable: '--color-text-inverse',
  },
  
  'text-muted': {
    value: '#666666',
    description: 'Muted text color for de-emphasized content',
    category: 'text',
    cssVariable: '--color-text-muted',
  },
  
  'text-subtle': {
    value: '#5f5f5f',
    description: 'Subtle text color for secondary information',
    category: 'text',
    cssVariable: '--color-text-subtle',
  },
  
  'text-error': {
    value: '#ff4444',
    description: 'Error text color for validation messages',
    category: 'text',
    cssVariable: '--color-text-error',
  },
  
  // ============================================================================
  // BACKGROUND COLORS
  // ============================================================================
  
  'bg-primary': {
    value: '#121212',
    description: 'Primary background color for main app background',
    category: 'background',
    cssVariable: '--color-bg-primary',
  },
  
  'bg-secondary': {
    value: '#f5f5f5',
    description: 'Secondary background color for alternate sections',
    category: 'background',
    cssVariable: '--color-bg-secondary',
  },
  
  'bg-surface': {
    value: '#ffffff',
    description: 'Surface background color for cards and elevated elements',
    category: 'background',
    cssVariable: '--color-bg-surface',
  },
  
  'bg-muted': {
    value: '#ddd',
    description: 'Muted background color for subtle elements',
    category: 'background',
    cssVariable: '--color-bg-muted',
  },
  
  'bg-hover': {
    value: '#f0f0f0',
    description: 'Background color for hover states',
    category: 'background',
    cssVariable: '--color-bg-hover',
  },
  
  'bg-active': {
    value: '#e0e0e0',
    description: 'Background color for active states',
    category: 'background',
    cssVariable: '--color-bg-active',
  },
  
  // ============================================================================
  // BORDER COLORS
  // ============================================================================
  
  'border-default': {
    value: '#333333',
    description: 'Default border color for standard borders',
    category: 'border',
    cssVariable: '--color-border-default',
  },
  
  'border-strong': {
    value: '#000000',
    description: 'Strong border color for emphasized borders',
    category: 'border',
    cssVariable: '--color-border-strong',
  },
  
  'border-subtle': {
    value: '#e0e0e0',
    description: 'Subtle border color for light borders',
    category: 'border',
    cssVariable: '--color-border-subtle',
  },
  
  'border-muted': {
    value: '#d1d1d1',
    description: 'Muted border color for de-emphasized borders',
    category: 'border',
    cssVariable: '--color-border-muted',
  },
  
  // ============================================================================
  // SURFACE COLORS (for cards, modals, overlays)
  // ============================================================================
  
  'surface-card': {
    value: '#ffffff',
    description: 'Surface color for card components',
    category: 'surface',
    cssVariable: '--color-surface-card',
  },
  
  'surface-modal': {
    value: '#ffffff',
    description: 'Surface color for modal dialogs',
    category: 'surface',
    cssVariable: '--color-surface-modal',
  },
  
  'surface-elevated': {
    value: '#fafafa',
    description: 'Surface color for elevated elements',
    category: 'surface',
    cssVariable: '--color-surface-elevated',
  },
  
  // ============================================================================
  // SEMANTIC COLORS
  // ============================================================================
  
  'semantic-success': {
    value: '#22c55e',
    description: 'Success color for positive actions and states',
    category: 'semantic',
    cssVariable: '--color-semantic-success',
  },
  
  'semantic-warning': {
    value: '#f59e0b',
    description: 'Warning color for cautionary messages',
    category: 'semantic',
    cssVariable: '--color-semantic-warning',
  },
  
  'semantic-error': {
    value: '#ef4444',
    description: 'Error color for negative actions and states',
    category: 'semantic',
    cssVariable: '--color-semantic-error',
  },
  
  'semantic-info': {
    value: '#3b82f6',
    description: 'Info color for informational messages',
    category: 'semantic',
    cssVariable: '--color-semantic-info',
  },
  
  // ============================================================================
  // OPACITY VARIANTS (predefined for common use cases)
  // ============================================================================
  
  'opacity-overlay-dark': {
    value: 'rgba(0, 0, 0, 0.5)',
    description: 'Dark semi-transparent overlay (50% opacity)',
    category: 'opacity',
    cssVariable: '--color-opacity-overlay-dark',
  },
  
  'opacity-overlay-light': {
    value: 'rgba(255, 255, 255, 0.9)',
    description: 'Light semi-transparent overlay (90% opacity)',
    category: 'opacity',
    cssVariable: '--color-opacity-overlay-light',
  },
  
  'opacity-disabled': {
    value: 'rgba(0, 0, 0, 0.3)',
    description: 'Opacity for disabled states (30% opacity)',
    category: 'opacity',
    cssVariable: '--color-opacity-disabled',
  },
  
  'opacity-subtle': {
    value: 'rgba(0, 0, 0, 0.1)',
    description: 'Subtle opacity for backgrounds and overlays (10% opacity)',
    category: 'opacity',
    cssVariable: '--color-opacity-subtle',
  },

  // ============================================================================
  // RARITY COLORS (Game Items)
  // ============================================================================
  
  'rarity-common': {
    value: '#e0e0e0',
    description: 'Common item rarity background',
    category: 'semantic',
    cssVariable: '--color-rarity-common',
  },
  
  'rarity-common-text': {
    value: '#5f5f5f',
    description: 'Common item rarity text',
    category: 'semantic',
    cssVariable: '--color-rarity-common-text',
  },
  
  'rarity-rare': {
    value: '#bfdbfe',
    description: 'Rare item rarity background (blue-200)',
    category: 'semantic',
    cssVariable: '--color-rarity-rare',
  },
  
  'rarity-rare-text': {
    value: '#1e40af',
    description: 'Rare item rarity text (blue-800)',
    category: 'semantic',
    cssVariable: '--color-rarity-rare-text',
  },
  
  'rarity-epic': {
    value: '#ddd6fe',
    description: 'Epic item rarity background (purple-200)',
    category: 'semantic',
    cssVariable: '--color-rarity-epic',
  },
  
  'rarity-epic-text': {
    value: '#5b21b6',
    description: 'Epic item rarity text (purple-700)',
    category: 'semantic',
    cssVariable: '--color-rarity-epic-text',
  },
  
  'rarity-legendary': {
    value: '#fef08a',
    description: 'Legendary item rarity background (yellow-200)',
    category: 'semantic',
    cssVariable: '--color-rarity-legendary',
  },
  
  'rarity-legendary-text': {
    value: '#a16207',
    description: 'Legendary item rarity text (yellow-700)',
    category: 'semantic',
    cssVariable: '--color-rarity-legendary-text',
  },
  
  'rarity-mythic': {
    value: '#fecaca',
    description: 'Mythic item rarity background (red-200)',
    category: 'semantic',
    cssVariable: '--color-rarity-mythic',
  },
  
  'rarity-mythic-text': {
    value: '#b91c1c',
    description: 'Mythic item rarity text (red-700)',
    category: 'semantic',
    cssVariable: '--color-rarity-mythic-text',
  },

  // ============================================================================
  // STATUS BADGE COLORS (Light Backgrounds)
  // ============================================================================
  
  'status-pending': {
    value: '#fef3c7',
    description: 'Pending status background (yellow-100)',
    category: 'semantic',
    cssVariable: '--color-status-pending',
  },
  
  'status-pending-text': {
    value: '#a16207',
    description: 'Pending status text (yellow-700)',
    category: 'semantic',
    cssVariable: '--color-status-pending-text',
  },
  
  'status-success': {
    value: '#d1fae5',
    description: 'Success status background (green-100)',
    category: 'semantic',
    cssVariable: '--color-status-success',
  },
  
  'status-success-text': {
    value: '#065f46',
    description: 'Success status text (green-700)',
    category: 'semantic',
    cssVariable: '--color-status-success-text',
  },
  
  'status-error': {
    value: '#fee2e2',
    description: 'Error status background (red-100)',
    category: 'semantic',
    cssVariable: '--color-status-error',
  },
  
  'status-error-text': {
    value: '#b91c1c',
    description: 'Error status text (red-700)',
    category: 'semantic',
    cssVariable: '--color-status-error-text',
  },
  
  'status-info': {
    value: '#dbeafe',
    description: 'Info status background (blue-100)',
    category: 'semantic',
    cssVariable: '--color-status-info',
  },
  
  'status-info-text': {
    value: '#1e40af',
    description: 'Info status text (blue-800)',
    category: 'semantic',
    cssVariable: '--color-status-info-text',
  },

  // ============================================================================
  // HOVER & ACTIVE STATE COLORS
  // ============================================================================
  
  'action-success-hover': {
    value: '#16a34a',
    description: 'Success action hover state (green-600)',
    category: 'semantic',
    cssVariable: '--color-action-success-hover',
  },
  
  'action-success-active': {
    value: '#15803d',
    description: 'Success action active state (green-700)',
    category: 'semantic',
    cssVariable: '--color-action-success-active',
  },
  
  'action-warning-hover': {
    value: '#d97706',
    description: 'Warning action hover state (yellow-600)',
    category: 'semantic',
    cssVariable: '--color-action-warning-hover',
  },
  
  'action-warning-active': {
    value: '#b45309',
    description: 'Warning action active state (yellow-700)',
    category: 'semantic',
    cssVariable: '--color-action-warning-active',
  },
  
  'action-error-hover': {
    value: '#dc2626',
    description: 'Error action hover state (red-600)',
    category: 'semantic',
    cssVariable: '--color-action-error-hover',
  },
  
  'action-error-active': {
    value: '#b91c1c',
    description: 'Error action active state (red-700)',
    category: 'semantic',
    cssVariable: '--color-action-error-active',
  },
  
  'action-primary-hover': {
    value: '#1d4ed8',
    description: 'Primary action hover state (blue-700)',
    category: 'semantic',
    cssVariable: '--color-action-primary-hover',
  },

  // ============================================================================
  // UI COMPONENT SPECIFIC COLORS
  // ============================================================================
  
  'ui-modal-header': {
    value: '#404040',
    description: 'Modal header background',
    category: 'background',
    cssVariable: '--color-ui-modal-header',
  },
  
  'ui-button-disabled': {
    value: '#c0c0c0',
    description: 'Disabled button background',
    category: 'background',
    cssVariable: '--color-ui-button-disabled',
  },
  
  'ui-button-secondary': {
    value: '#a0a0a0',
    description: 'Secondary button background',
    category: 'background',
    cssVariable: '--color-ui-button-secondary',
  },
  
  'ui-page-bg': {
    value: '#e2e2e2',
    description: 'Standard page background',
    category: 'background',
    cssVariable: '--color-ui-page-bg',
  },
  
  'ui-page-bg-alt': {
    value: '#eaeaea',
    description: 'Alternative page background',
    category: 'background',
    cssVariable: '--color-ui-page-bg-alt',
  },
  
  'ui-page-bg-light': {
    value: '#e3e2e3',
    description: 'Light page background variant',
    category: 'background',
    cssVariable: '--color-ui-page-bg-light',
  },
  
  'ui-page-bg-game': {
    value: '#e8e8e8',
    description: 'Game page background',
    category: 'background',
    cssVariable: '--color-ui-page-bg-game',
  },
  
  'ui-card-bg': {
    value: '#f1f1f1',
    description: 'Card background',
    category: 'background',
    cssVariable: '--color-ui-card-bg',
  },
  
  'ui-card-hover': {
    value: '#f8f8f8',
    description: 'Card hover background',
    category: 'background',
    cssVariable: '--color-ui-card-hover',
  },
  
  'ui-username-pill': {
    value: '#797979',
    description: 'Username pill background',
    category: 'background',
    cssVariable: '--color-ui-username-pill',
  },
  
  'ui-nav-inactive': {
    value: '#535353',
    description: 'Inactive navigation item color',
    category: 'text',
    cssVariable: '--color-ui-nav-inactive',
  },
  
  'ui-text-dimmed': {
    value: '#696969',
    description: 'Dimmed text color',
    category: 'text',
    cssVariable: '--color-ui-text-dimmed',
  },
  
  'ui-text-label': {
    value: '#424242',
    description: 'Label text color',
    category: 'text',
    cssVariable: '--color-ui-text-label',
  },
  
  'shop-card-bg': {
    value: '#fafafa',
    description: 'Shop item card background',
    category: 'background',
    cssVariable: '--color-shop-card-bg',
  },
  
  'shop-title': {
    value: '#262626',
    description: 'Shop item title color',
    category: 'text',
    cssVariable: '--color-shop-title',
  },
  
  'shop-description': {
    value: '#525252',
    description: 'Shop item description color',
    category: 'text',
    cssVariable: '--color-shop-description',
  },
  
  'shop-button-bg': {
    value: '#404040',
    description: 'Shop purchase button background',
    category: 'background',
    cssVariable: '--color-shop-button-bg',
  },
  
  'settings-tab-active-bg': {
    value: '#838383',
    description: 'Settings active tab background',
    category: 'background',
    cssVariable: '--color-settings-tab-active-bg',
  },
  
  'settings-tab-active-text': {
    value: '#FBFBFB',
    description: 'Settings active tab text',
    category: 'text',
    cssVariable: '--color-settings-tab-active-text',
  },
  
  'settings-tab-inactive-bg': {
    value: '#FBFBFB',
    description: 'Settings inactive tab background',
    category: 'background',
    cssVariable: '--color-settings-tab-inactive-bg',
  },
  
  'settings-tab-inactive-text': {
    value: '#838383',
    description: 'Settings inactive tab text',
    category: 'text',
    cssVariable: '--color-settings-tab-inactive-text',
  },
  
  'settings-help-text': {
    value: '#838383',
    description: 'Settings help button text',
    category: 'text',
    cssVariable: '--color-settings-help-text',
  },
  
  'settings-page-bg': {
    value: '#e2e2e2',
    description: 'Settings page background',
    category: 'background',
    cssVariable: '--color-settings-page-bg',
  },
  
  'settings-circle-active': {
    value: '#838383',
    description: 'Settings circle button active background',
    category: 'background',
    cssVariable: '--color-settings-circle-active',
  },
  
  'settings-circle-inactive': {
    value: '#FBFBFB',
    description: 'Settings circle button inactive background',
    category: 'background',
    cssVariable: '--color-settings-circle-inactive',
  },
  
  'settings-circle-icon-active': {
    value: '#FBFBFB',
    description: 'Settings circle button active icon color',
    category: 'effects',
    cssVariable: '--color-settings-circle-icon-active',
  },
  
  'settings-circle-icon-inactive': {
    value: '#838383',
    description: 'Settings circle button inactive icon color',
    category: 'effects',
    cssVariable: '--color-settings-circle-icon-inactive',
  },
  
  'brand-create-button-bg': {
    value: '#f5f5f5',
    description: 'Create brand button background',
    category: 'background',
    cssVariable: '--color-brand-create-button-bg',
  },
  
  'brand-create-button-text': {
    value: '#404040',
    description: 'Create brand button text',
    category: 'text',
    cssVariable: '--color-brand-create-button-text',
  },
  
  'settings-icon-active': {
    value: '#FBFBFB',
    description: 'Settings active tab icon filter',
    category: 'effects',
    cssVariable: '--color-settings-icon-active',
  },
  
  'settings-icon-inactive': {
    value: '#838383',
    description: 'Settings inactive tab icon filter',
    category: 'effects',
    cssVariable: '--color-settings-icon-inactive',
  },
  
  'ui-text-action': {
    value: '#505050',
    description: 'Action text color',
    category: 'text',
    cssVariable: '--color-ui-text-action',
  },
  
  'ui-divider': {
    value: '#e0e0e0',
    description: 'Divider/separator color',
    category: 'border',
    cssVariable: '--color-ui-divider',
  },
  
  'ui-border-strong': {
    value: '#c0c0c0',
    description: 'Strong border color',
    category: 'border',
    cssVariable: '--color-ui-border-strong',
  },
  
  'ui-spinner': {
    value: '#333333',
    description: 'Loading spinner color (border-gray-900)',
    category: 'border',
    cssVariable: '--color-ui-spinner',
  },

  // ============================================================================
  // ADMIN PANEL SPECIFIC COLORS
  // ============================================================================
  
  'admin-error-bg': {
    value: '#fee2e2',
    description: 'Admin error message background (red-100)',
    category: 'background',
    cssVariable: '--color-admin-error-bg',
  },
  
  'admin-error-border': {
    value: '#f87171',
    description: 'Admin error message border (red-400)',
    category: 'border',
    cssVariable: '--color-admin-error-border',
  },
  
  'admin-error-text': {
    value: '#b91c1c',
    description: 'Admin error message text (red-700)',
    category: 'text',
    cssVariable: '--color-admin-error-text',
  },
  
  'admin-error-warning-bg': {
    value: '#fee2e2',
    description: 'Admin error/warning background (red-50)',
    category: 'background',
    cssVariable: '--color-admin-error-warning-bg',
  },
  
  'admin-error-warning-border': {
    value: '#fecaca',
    description: 'Admin error/warning border (red-200)',
    category: 'border',
    cssVariable: '--color-admin-error-warning-border',
  },
  
  'admin-error-warning-text': {
    value: '#991b1b',
    description: 'Admin error/warning text (red-800)',
    category: 'text',
    cssVariable: '--color-admin-error-warning-text',
  },
  
  'admin-info-bg': {
    value: '#dbeafe',
    description: 'Admin info box background (blue-50)',
    category: 'background',
    cssVariable: '--color-admin-info-bg',
  },
  
  'admin-info-border': {
    value: '#93c5fd',
    description: 'Admin info box border (blue-200)',
    category: 'border',
    cssVariable: '--color-admin-info-border',
  },
  
  'admin-info-text': {
    value: '#1e40af',
    description: 'Admin info box text (blue-800)',
    category: 'text',
    cssVariable: '--color-admin-info-text',
  },
  
  'admin-table-header': {
    value: '#f9fafb',
    description: 'Admin table header background (gray-50)',
    category: 'background',
    cssVariable: '--color-admin-table-header',
  },
  
  'admin-pagination-active': {
    value: '#1d4ed8',
    description: 'Admin pagination active page (blue-700)',
    category: 'background',
    cssVariable: '--color-admin-pagination-active',
  },

  // ============================================================================
  // ADDITIONAL STATUS/BADGE COLORS (400 series)
  // ============================================================================
  
  'status-online': {
    value: '#4ade80',
    description: 'Online/active status (green-400)',
    category: 'semantic',
    cssVariable: '--color-status-online',
  },
  
  'status-away': {
    value: '#fbbf24',
    description: 'Away/idle status (yellow-400)',
    category: 'semantic',
    cssVariable: '--color-status-away',
  },
  
  'status-offline': {
    value: '#f87171',
    description: 'Offline/inactive status (red-400)',
    category: 'semantic',
    cssVariable: '--color-status-offline',
  },
  
  'border-highlight-blue': {
    value: '#60a5fa',
    description: 'Blue highlight border (blue-400)',
    category: 'border',
    cssVariable: '--color-border-highlight-blue',
  },
  
  'border-highlight-purple': {
    value: '#c084fc',
    description: 'Purple highlight border (purple-400)',
    category: 'border',
    cssVariable: '--color-border-highlight-purple',
  },
  
  'border-highlight-yellow': {
    value: '#facc15',
    description: 'Yellow highlight border (yellow-400)',
    category: 'border',
    cssVariable: '--color-border-highlight-yellow',
  },
  
  'border-highlight-orange': {
    value: '#fb923c',
    description: 'Orange highlight border (orange-400)',
    category: 'border',
    cssVariable: '--color-border-highlight-orange',
  },
  
  'border-highlight-teal': {
    value: '#2dd4bf',
    description: 'Teal highlight border (teal-400)',
    category: 'border',
    cssVariable: '--color-border-highlight-teal',
  },
  
  'border-highlight-pink': {
    value: '#f472b6',
    description: 'Pink highlight border (pink-400)',
    category: 'border',
    cssVariable: '--color-border-highlight-pink',
  },

  // ============================================================================
  // ADDITIONAL PURPLE VARIANTS
  // ============================================================================
  
  'bg-purple-light': {
    value: '#f3e8ff',
    description: 'Light purple background (purple-100)',
    category: 'background',
    cssVariable: '--color-bg-purple-light',
  },
  
  'text-purple-dark': {
    value: '#6b21a8',
    description: 'Dark purple text (purple-800)',
    category: 'text',
    cssVariable: '--color-text-purple-dark',
  },
  
  'text-yellow-dark': {
    value: '#854d0e',
    description: 'Dark yellow text (yellow-800)',
    category: 'text',
    cssVariable: '--color-text-yellow-dark',
  },
  
  'bg-gray-dark': {
    value: '#4b5563',
    description: 'Dark gray background (gray-600)',
    category: 'background',
    cssVariable: '--color-bg-gray-dark',
  },
  
  'bg-orange-light': {
    value: '#fed7aa',
    description: 'Light orange background (orange-200)',
    category: 'background',
    cssVariable: '--color-bg-orange-light',
  },
  
  'text-orange-dark': {
    value: '#9a3412',
    description: 'Dark orange text (orange-800)',
    category: 'text',
    cssVariable: '--color-text-orange-dark',
  },

  // ============================================================================
  // GRAYSCALE VARIANTS (700-900 series)
  // ============================================================================
  
  'bg-gray-very-dark': {
    value: '#374151',
    description: 'Very dark gray background (gray-700)',
    category: 'background',
    cssVariable: '--color-bg-gray-very-dark',
  },
  
  'bg-gray-darkest': {
    value: '#1f2937',
    description: 'Darkest gray background (gray-800)',
    category: 'background',
    cssVariable: '--color-bg-gray-darkest',
  },
  
  'bg-gray-near-black': {
    value: '#111827',
    description: 'Near black gray background (gray-900)',
    category: 'background',
    cssVariable: '--color-bg-gray-near-black',
  },

  // ============================================================================
  // ADDITIONAL HEX COLORS (Game/UI specific)
  // ============================================================================
  
  'bg-neutral-light': {
    value: '#ededed',
    description: 'Light neutral background',
    category: 'background',
    cssVariable: '--color-bg-neutral-light',
  },
  
  'bg-neutral': {
    value: '#d1d1d1',
    description: 'Neutral gray background',
    category: 'background',
    cssVariable: '--color-bg-neutral',
  },
  
  'bg-neutral-medium': {
    value: '#a3a3a3',
    description: 'Medium neutral gray background',
    category: 'background',
    cssVariable: '--color-bg-neutral-medium',
  },
  
  'bg-neutral-dark': {
    value: '#606060',
    description: 'Dark neutral gray background',
    category: 'background',
    cssVariable: '--color-bg-neutral-dark',
  },
  
  'bg-neutral-darker': {
    value: '#525252',
    description: 'Darker neutral gray background',
    category: 'background',
    cssVariable: '--color-bg-neutral-darker',
  },
  
  'bg-neutral-very-dark': {
    value: '#343434',
    description: 'Very dark neutral gray background',
    category: 'background',
    cssVariable: '--color-bg-neutral-very-dark',
  },
  
  'text-neutral-light': {
    value: '#d1d1d1',
    description: 'Light neutral text color',
    category: 'text',
    cssVariable: '--color-text-neutral-light',
  },
  
  'text-neutral-medium': {
    value: '#606060',
    description: 'Medium neutral text color',
    category: 'text',
    cssVariable: '--color-text-neutral-medium',
  },
  
  'bg-highlight-blue': {
    value: '#60a5fa',
    description: 'Blue highlight background (blue-400)',
    category: 'background',
    cssVariable: '--color-bg-highlight-blue',
  },

  // ============================================================================
  // FINAL EDGE CASE COLORS
  // ============================================================================
  
  'border-success': {
    value: '#22c55e',
    description: 'Success border color (green-500)',
    category: 'border',
    cssVariable: '--color-border-success',
  },
  
  'border-warning': {
    value: '#eab308',
    description: 'Warning border color (yellow-500)',
    category: 'border',
    cssVariable: '--color-border-warning',
  },
  
  'text-purple': {
    value: '#a855f7',
    description: 'Purple text color (purple-500)',
    category: 'text',
    cssVariable: '--color-text-purple',
  },
  
  'text-blue-darkest': {
    value: '#1e3a8a',
    description: 'Darkest blue text (blue-900)',
    category: 'text',
    cssVariable: '--color-text-blue-darkest',
  },
  
  'text-yellow-darkest': {
    value: '#713f12',
    description: 'Darkest yellow text (yellow-900)',
    category: 'text',
    cssVariable: '--color-text-yellow-darkest',
  },
  
  'bg-green-lightest': {
    value: '#f0fdf4',
    description: 'Lightest green background (green-50)',
    category: 'background',
    cssVariable: '--color-bg-green-lightest',
  },
  
  'border-green-light': {
    value: '#bbf7d0',
    description: 'Light green border (green-200)',
    category: 'border',
    cssVariable: '--color-border-green-light',
  },
  
  'bg-purple': {
    value: '#a855f7',
    description: 'Purple background (purple-500)',
    category: 'background',
    cssVariable: '--color-bg-purple',
  },
  
  // Game-specific colors
  'bg-game-light': {
    value: '#e1e1e1',
    description: 'Game background light variant',
    category: 'background',
    cssVariable: '--color-bg-game-light',
  },
  
  'bg-game-medium': {
    value: '#cecfd1',
    description: 'Game background medium variant',
    category: 'background',
    cssVariable: '--color-bg-game-medium',
  },
  
  'bg-game-dark': {
    value: '#b9b7ba',
    description: 'Game background dark variant',
    category: 'background',
    cssVariable: '--color-bg-game-dark',
  },
  
  'bg-game-darker': {
    value: '#444444',
    description: 'Game background darker variant',
    category: 'background',
    cssVariable: '--color-bg-game-darker',
  },

  // ============================================================================
  // HOME PAGE / SCENE PAGE SPECIFIC COLORS (Light Theme)
  // ============================================================================
  
  'home-case-circle-bg': {
    value: '#FFFFFF',
    description: 'Background for case circle on home page',
    category: 'background',
    cssVariable: '--color-home-case-circle-bg',
  },
  
  'home-case-circle-border': {
    value: '#4B4B4B',
    description: 'Border for case circle on home page',
    category: 'border',
    cssVariable: '--color-home-case-circle-border',
  },
  
  'home-avatar-border': {
    value: '#4B4B4B',
    description: 'Border for avatar on home page',
    category: 'border',
    cssVariable: '--color-home-avatar-border',
  },
  
  'home-level-circle-bg': {
    value: '#FFFFFF',
    description: 'Background for level circle on home page',
    category: 'background',
    cssVariable: '--color-home-level-circle-bg',
  },
  
  'home-level-circle-border': {
    value: '#4B4B4B',
    description: 'Border for level circle on home page (light theme)',
    category: 'border',
    cssVariable: '--color-home-level-circle-border',
  },
  
  'home-level-text': {
    value: '#212121',
    description: 'Text color for level on home page',
    category: 'text',
    cssVariable: '--color-home-level-text',
  },
  
  'home-username-pill-bg': {
    value: '#858585',
    description: 'Background for username pill on home page',
    category: 'background',
    cssVariable: '--color-home-username-pill-bg',
  },
  
  'home-username-pill-text': {
    value: '#FFFFFF',
    description: 'Text color for username pill on home page',
    category: 'text',
    cssVariable: '--color-home-username-pill-text',
  },
  
  'home-currency-block-bg': {
    value: '#FFFFFF',
    description: 'Background for gems and sapphires block on home page',
    category: 'background',
    cssVariable: '--color-home-currency-block-bg',
  },
  
  'home-currency-numbers': {
    value: '#212121',
    description: 'Text color for currency numbers (gems/sapphires) on home page',
    category: 'text',
    cssVariable: '--color-home-currency-numbers',
  },
  
  'home-settings-block-bg': {
    value: '#FFFFFF',
    description: 'Background for settings block on home page',
    category: 'background',
    cssVariable: '--color-home-settings-block-bg',
  },
  
  'home-settings-icon': {
    value: '#535353',
    description: 'Icon color for settings on home page',
    category: 'text',
    cssVariable: '--color-home-settings-icon',
  },
  
  'home-take-button-border': {
    value: '#4B4B4B',
    description: 'Border color for take/collect button on home page (light theme)',
    category: 'border',
    cssVariable: '--color-home-take-button-border',
  },
  
  // Exchange-specific colors
  'bg-exchange-dark': {
    value: '#4a4a4a',
    description: 'Exchange UI dark background',
    category: 'background',
    cssVariable: '--color-bg-exchange-dark',
  },
  
  'bg-exchange-light': {
    value: '#bdbdbd',
    description: 'Exchange UI light background',
    category: 'background',
    cssVariable: '--color-bg-exchange-light',
  },
  
  'bg-exchange-very-dark': {
    value: '#424242',
    description: 'Exchange UI very dark background',
    category: 'background',
    cssVariable: '--color-bg-exchange-very-dark',
  },
  
  // Brand-specific
  'text-brand-error': {
    value: '#f44336',
    description: 'Brand error text color',
    category: 'text',
    cssVariable: '--color-text-brand-error',
  },
};

/**
 * Dark Theme Token Definitions
 * Based on gradient background: #2B2B2B (68%) -> #434343 (100%)
 */
export const darkThemeTokens: Record<string, TokenDefinition> = {
  // ============================================================================
  // TEXT COLORS (Dark Theme)
  // ============================================================================
  
  'text-primary': {
    value: '#ffffff',
    description: 'Primary text color (white on dark)',
    category: 'text',
    cssVariable: '--color-text-primary',
  },
  
  'text-secondary': {
    value: '#B1B1B1',
    description: 'Secondary text color',
    category: 'text',
    cssVariable: '--color-text-secondary',
  },
  
  'text-hint': {
    value: '#8a8a8a',
    description: 'Hint text color',
    category: 'text',
    cssVariable: '--color-text-hint',
  },
  
  'text-disabled': {
    value: '#666666',
    description: 'Disabled text color',
    category: 'text',
    cssVariable: '--color-text-disabled',
  },
  
  'text-muted': {
    value: '#999999',
    description: 'Muted text color',
    category: 'text',
    cssVariable: '--color-text-muted',
  },
  
  'text-subtle': {
    value: '#a0a0a0',
    description: 'Subtle text color',
    category: 'text',
    cssVariable: '--color-text-subtle',
  },
  
  'text-inverse': {
    value: '#121212',
    description: 'Inverse text (dark on light)',
    category: 'text',
    cssVariable: '--color-text-inverse',
  },

  // ============================================================================
  // BACKGROUND COLORS (Dark Theme)
  // Based on gradient: #2B2B2B -> #434343
  // ============================================================================
  
  'bg-primary': {
    value: 'linear-gradient(180deg, #2B2B2B 68%, #434343 100%)',
    description: 'Primary background gradient (from spec)',
    category: 'background',
    cssVariable: '--color-bg-primary',
  },
  
  'bg-primary-solid': {
    value: '#2B2B2B',
    description: 'Primary background solid color',
    category: 'background',
    cssVariable: '--color-bg-primary-solid',
  },
  
  'bg-surface': {
    value: '#1e1e1e',
    description: 'Surface background (cards, modals)',
    category: 'background',
    cssVariable: '--color-bg-surface',
  },
  
  'bg-secondary': {
    value: '#252525',
    description: 'Secondary background',
    category: 'background',
    cssVariable: '--color-bg-secondary',
  },
  
  'bg-hover': {
    value: '#3a3a3a',
    description: 'Hover state background',
    category: 'background',
    cssVariable: '--color-bg-hover',
  },
  
  'bg-active': {
    value: '#4a4a4a',
    description: 'Active state background',
    category: 'background',
    cssVariable: '--color-bg-active',
  },
  
  'bg-muted': {
    value: '#353535',
    description: 'Muted background',
    category: 'background',
    cssVariable: '--color-bg-muted',
  },
  
  'bg-disabled': {
    value: '#2a2a2a',
    description: 'Disabled background',
    category: 'background',
    cssVariable: '--color-bg-disabled',
  },
  
  'bg-overlay': {
    value: 'rgba(0, 0, 0, 0.8)',
    description: 'Modal overlay (darker)',
    category: 'background',
    cssVariable: '--color-bg-overlay',
  },

  // ============================================================================
  // BORDER COLORS (Dark Theme)
  // ============================================================================
  
  'border-default': {
    value: '#4a4a4a',
    description: 'Default border color',
    category: 'border',
    cssVariable: '--color-border-default',
  },
  
  'border-subtle': {
    value: '#333333',
    description: 'Subtle border color',
    category: 'border',
    cssVariable: '--color-border-subtle',
  },
  
  'border-strong': {
    value: '#666666',
    description: 'Strong border color',
    category: 'border',
    cssVariable: '--color-border-strong',
  },

  // ============================================================================
  // ACTION COLORS (Dark Theme)
  // ============================================================================
  
  'action-primary': {
    value: '#3b82f6',
    description: 'Primary action color (blue-500)',
    category: 'semantic',
    cssVariable: '--color-action-primary',
  },
  
  'action-secondary': {
    value: '#8b5cf6',
    description: 'Secondary action color (violet-500)',
    category: 'semantic',
    cssVariable: '--color-action-secondary',
  },
  
  'action-hover': {
    value: 'rgba(59, 130, 246, 0.1)',
    description: 'Action hover background',
    category: 'semantic',
    cssVariable: '--color-action-hover',
  },
  
  'action-active': {
    value: '#2563eb',
    description: 'Action active state (blue-600)',
    category: 'semantic',
    cssVariable: '--color-action-active',
  },

  // ============================================================================
  // SEMANTIC COLORS (Dark Theme)
  // ============================================================================
  
  'semantic-success': {
    value: '#22c55e',
    description: 'Success color (green-500)',
    category: 'semantic',
    cssVariable: '--color-semantic-success',
  },
  
  'semantic-warning': {
    value: '#f59e0b',
    description: 'Warning color (amber-500)',
    category: 'semantic',
    cssVariable: '--color-semantic-warning',
  },
  
  'semantic-error': {
    value: '#ef4444',
    description: 'Error color (red-500)',
    category: 'semantic',
    cssVariable: '--color-semantic-error',
  },
  
  'semantic-info': {
    value: '#3b82f6',
    description: 'Info color (blue-500)',
    category: 'semantic',
    cssVariable: '--color-semantic-info',
  },

  // ============================================================================
  // RARITY COLORS (Dark Theme - Game Items)
  // ============================================================================
  
  'rarity-common': {
    value: '#4a4a4a',
    description: 'Common item rarity',
    category: 'semantic',
    cssVariable: '--color-rarity-common',
  },
  
  'rarity-common-text': {
    value: '#a0a0a0',
    description: 'Common item text',
    category: 'semantic',
    cssVariable: '--color-rarity-common-text',
  },
  
  'rarity-rare': {
    value: '#1e40af',
    description: 'Rare item rarity (blue-800)',
    category: 'semantic',
    cssVariable: '--color-rarity-rare',
  },
  
  'rarity-rare-text': {
    value: '#60a5fa',
    description: 'Rare item text (blue-400)',
    category: 'semantic',
    cssVariable: '--color-rarity-rare-text',
  },
  
  'rarity-epic': {
    value: '#5b21b6',
    description: 'Epic item rarity (purple-800)',
    category: 'semantic',
    cssVariable: '--color-rarity-epic',
  },
  
  'rarity-epic-text': {
    value: '#c084fc',
    description: 'Epic item text (purple-400)',
    category: 'semantic',
    cssVariable: '--color-rarity-epic-text',
  },
  
  'rarity-legendary': {
    value: '#a16207',
    description: 'Legendary item rarity (yellow-700)',
    category: 'semantic',
    cssVariable: '--color-rarity-legendary',
  },
  
  'rarity-legendary-text': {
    value: '#fbbf24',
    description: 'Legendary item text (yellow-400)',
    category: 'semantic',
    cssVariable: '--color-rarity-legendary-text',
  },
  
  'rarity-mythic': {
    value: '#991b1b',
    description: 'Mythic item rarity (red-800)',
    category: 'semantic',
    cssVariable: '--color-rarity-mythic',
  },
  
  'rarity-mythic-text': {
    value: '#f87171',
    description: 'Mythic item text (red-400)',
    category: 'semantic',
    cssVariable: '--color-rarity-mythic-text',
  },

  // ============================================================================
  // STATUS COLORS (Dark Theme)
  // ============================================================================
  
  'status-pending': {
    value: '#713f12',
    description: 'Pending status (yellow-800)',
    category: 'semantic',
    cssVariable: '--color-status-pending',
  },
  
  'status-pending-text': {
    value: '#fbbf24',
    description: 'Pending status text (yellow-400)',
    category: 'semantic',
    cssVariable: '--color-status-pending-text',
  },
  
  'status-success': {
    value: '#065f46',
    description: 'Success status (green-800)',
    category: 'semantic',
    cssVariable: '--color-status-success',
  },
  
  'status-success-text': {
    value: '#34d399',
    description: 'Success status text (green-400)',
    category: 'semantic',
    cssVariable: '--color-status-success-text',
  },
  
  'status-error': {
    value: '#991b1b',
    description: 'Error status (red-800)',
    category: 'semantic',
    cssVariable: '--color-status-error',
  },
  
  'status-error-text': {
    value: '#f87171',
    description: 'Error status text (red-400)',
    category: 'semantic',
    cssVariable: '--color-status-error-text',
  },
  
  'status-info': {
    value: '#1e3a8a',
    description: 'Info status (blue-900)',
    category: 'semantic',
    cssVariable: '--color-status-info',
  },
  
  'status-info-text': {
    value: '#60a5fa',
    description: 'Info status text (blue-400)',
    category: 'semantic',
    cssVariable: '--color-status-info-text',
  },
  
  'status-online': {
    value: '#22c55e',
    description: 'Online status (green-500)',
    category: 'semantic',
    cssVariable: '--color-status-online',
  },
  
  'status-away': {
    value: '#f59e0b',
    description: 'Away status (amber-500)',
    category: 'semantic',
    cssVariable: '--color-status-away',
  },
  
  'status-offline': {
    value: '#ef4444',
    description: 'Offline status (red-500)',
    category: 'semantic',
    cssVariable: '--color-status-offline',
  },

  // ============================================================================
  // UI COMPONENT COLORS (Dark Theme)
  // ============================================================================
  
  'ui-modal-header': {
    value: '#E0E0E0',
    description: 'Modal header background',
    category: 'background',
    cssVariable: '--color-ui-modal-header',
  },
  
  'ui-button-disabled': {
    value: '#3a3a3a',
    description: 'Disabled button',
    category: 'background',
    cssVariable: '--color-ui-button-disabled',
  },
  
  'ui-button-secondary': {
    value: '#4a4a4a',
    description: 'Secondary button',
    category: 'background',
    cssVariable: '--color-ui-button-secondary',
  },
  
  'ui-page-bg': {
    value: '#1a1a1a',
    description: 'Page background',
    category: 'background',
    cssVariable: '--color-ui-page-bg',
  },
  
  'ui-page-bg-alt': {
    value: '#222222',
    description: 'Alternative page background',
    category: 'background',
    cssVariable: '--color-ui-page-bg-alt',
  },
  
  'ui-card-bg': {
    value: '#000000',
    description: 'Card background',
    category: 'background',
    cssVariable: '--color-ui-card-bg',
  },
  
  'ui-card-hover': {
    value: '#000000',
    description: 'Card hover background',
    category: 'background',
    cssVariable: '--color-ui-card-hover',
  },
  
  'ui-divider': {
    value: '#3a3a3a',
    description: 'Divider color',
    category: 'border',
    cssVariable: '--color-ui-divider',
  },
  
  'ui-spinner': {
    value: '#ffffff',
    description: 'Loading spinner',
    category: 'border',
    cssVariable: '--color-ui-spinner',
  },
  
  'shop-card-bg': {
    value: '#070707',
    description: 'Shop item card background',
    category: 'background',
    cssVariable: '--color-shop-card-bg',
  },
  
  'shop-title': {
    value: '#F2F2F2',
    description: 'Shop item title color',
    category: 'text',
    cssVariable: '--color-shop-title',
  },
  
  'shop-description': {
    value: '#F2F2F2',
    description: 'Shop item description color',
    category: 'text',
    cssVariable: '--color-shop-description',
  },
  
  'shop-button-bg': {
    value: '#CACACA',
    description: 'Shop purchase button background',
    category: 'background',
    cssVariable: '--color-shop-button-bg',
  },
  
  'settings-tab-active-bg': {
    value: '#7C7C7C',
    description: 'Settings active tab background',
    category: 'background',
    cssVariable: '--color-settings-tab-active-bg',
  },
  
  'settings-tab-active-text': {
    value: '#040404',
    description: 'Settings active tab text',
    category: 'text',
    cssVariable: '--color-settings-tab-active-text',
  },
  
  'settings-tab-inactive-bg': {
    value: '#040404',
    description: 'Settings inactive tab background',
    category: 'background',
    cssVariable: '--color-settings-tab-inactive-bg',
  },
  
  'settings-tab-inactive-text': {
    value: '#7C7C7C',
    description: 'Settings inactive tab text',
    category: 'text',
    cssVariable: '--color-settings-tab-inactive-text',
  },
  
  'settings-help-text': {
    value: '#ACACAC',
    description: 'Settings help button text',
    category: 'text',
    cssVariable: '--color-settings-help-text',
  },
  
  'settings-page-bg': {
    value: '#2B2B2B',
    description: 'Settings page background',
    category: 'background',
    cssVariable: '--color-settings-page-bg',
  },
  
  'settings-circle-active': {
    value: '#ACACAC',
    description: 'Settings circle button active background',
    category: 'background',
    cssVariable: '--color-settings-circle-active',
  },
  
  'settings-circle-inactive': {
    value: '#040404',
    description: 'Settings circle button inactive background',
    category: 'background',
    cssVariable: '--color-settings-circle-inactive',
  },
  
  'settings-circle-icon-active': {
    value: '#040404',
    description: 'Settings circle button active icon color',
    category: 'effects',
    cssVariable: '--color-settings-circle-icon-active',
  },
  
  'settings-circle-icon-inactive': {
    value: '#ACACAC',
    description: 'Settings circle button inactive icon color',
    category: 'effects',
    cssVariable: '--color-settings-circle-icon-inactive',
  },
  
  'brand-create-button-bg': {
    value: '#B6B6B6',
    description: 'Create brand button background',
    category: 'background',
    cssVariable: '--color-brand-create-button-bg',
  },
  
  'brand-create-button-text': {
    value: '#000000',
    description: 'Create brand button text',
    category: 'text',
    cssVariable: '--color-brand-create-button-text',
  },
  
  'settings-icon-active': {
    value: '#040404',
    description: 'Settings active tab icon filter',
    category: 'effects',
    cssVariable: '--color-settings-icon-active',
  },
  
  'settings-icon-inactive': {
    value: '#ACACAC',
    description: 'Settings inactive tab icon filter',
    category: 'effects',
    cssVariable: '--color-settings-icon-inactive',
  },

  // ============================================================================
  // ADMIN PANEL COLORS (Dark Theme)
  // ============================================================================
  
  'admin-error-bg': {
    value: '#7f1d1d',
    description: 'Admin error background (red-900)',
    category: 'background',
    cssVariable: '--color-admin-error-bg',
  },
  
  'admin-error-border': {
    value: '#dc2626',
    description: 'Admin error border (red-600)',
    category: 'border',
    cssVariable: '--color-admin-error-border',
  },
  
  'admin-error-text': {
    value: '#fca5a5',
    description: 'Admin error text (red-300)',
    category: 'text',
    cssVariable: '--color-admin-error-text',
  },
  
  'admin-info-bg': {
    value: '#1e3a8a',
    description: 'Admin info background (blue-900)',
    category: 'background',
    cssVariable: '--color-admin-info-bg',
  },
  
  'admin-info-border': {
    value: '#3b82f6',
    description: 'Admin info border (blue-500)',
    category: 'border',
    cssVariable: '--color-admin-info-border',
  },
  
  'admin-info-text': {
    value: '#93c5fd',
    description: 'Admin info text (blue-300)',
    category: 'text',
    cssVariable: '--color-admin-info-text',
  },
  
  'admin-table-header': {
    value: '#1f1f1f',
    description: 'Admin table header',
    category: 'background',
    cssVariable: '--color-admin-table-header',
  },
  
  'admin-pagination-active': {
    value: '#3b82f6',
    description: 'Admin pagination active (blue-500)',
    category: 'background',
    cssVariable: '--color-admin-pagination-active',
  },

  // ============================================================================
  // HOVER & ACTIVE STATES (Dark Theme)
  // ============================================================================
  
  'action-success-hover': {
    value: '#16a34a',
    description: 'Success hover (green-600)',
    category: 'semantic',
    cssVariable: '--color-action-success-hover',
  },
  
  'action-success-active': {
    value: '#15803d',
    description: 'Success active (green-700)',
    category: 'semantic',
    cssVariable: '--color-action-success-active',
  },
  
  'action-warning-hover': {
    value: '#d97706',
    description: 'Warning hover (amber-600)',
    category: 'semantic',
    cssVariable: '--color-action-warning-hover',
  },
  
  'action-warning-active': {
    value: '#b45309',
    description: 'Warning active (amber-700)',
    category: 'semantic',
    cssVariable: '--color-action-warning-active',
  },
  
  'action-error-hover': {
    value: '#dc2626',
    description: 'Error hover (red-600)',
    category: 'semantic',
    cssVariable: '--color-action-error-hover',
  },
  
  'action-error-active': {
    value: '#b91c1c',
    description: 'Error active (red-700)',
    category: 'semantic',
    cssVariable: '--color-action-error-active',
  },
  
  'action-primary-hover': {
    value: '#1d4ed8',
    description: 'Primary hover (blue-700)',
    category: 'semantic',
    cssVariable: '--color-action-primary-hover',
  },

  // ============================================================================
  // BORDERS & HIGHLIGHTS (Dark Theme)
  // ============================================================================
  
  'border-success': {
    value: '#22c55e',
    description: 'Success border (green-500)',
    category: 'border',
    cssVariable: '--color-border-success',
  },
  
  'border-warning': {
    value: '#f59e0b',
    description: 'Warning border (amber-500)',
    category: 'border',
    cssVariable: '--color-border-warning',
  },
  
  'border-highlight-blue': {
    value: '#3b82f6',
    description: 'Blue highlight border',
    category: 'border',
    cssVariable: '--color-border-highlight-blue',
  },
  
  'border-highlight-purple': {
    value: '#a855f7',
    description: 'Purple highlight border',
    category: 'border',
    cssVariable: '--color-border-highlight-purple',
  },
  
  'border-highlight-yellow': {
    value: '#eab308',
    description: 'Yellow highlight border',
    category: 'border',
    cssVariable: '--color-border-highlight-yellow',
  },

  // ============================================================================
  // GAME/EXCHANGE SPECIFIC (Dark Theme)
  // ============================================================================
  
  'bg-game-light': {
    value: '#2e2e2e',
    description: 'Game background light',
    category: 'background',
    cssVariable: '--color-bg-game-light',
  },
  
  'bg-game-medium': {
    value: '#252525',
    description: 'Game background medium',
    category: 'background',
    cssVariable: '--color-bg-game-medium',
  },
  
  'bg-game-dark': {
    value: '#1e1e1e',
    description: 'Game background dark',
    category: 'background',
    cssVariable: '--color-bg-game-dark',
  },
  
  'bg-exchange-dark': {
    value: '#1a1a1a',
    description: 'Exchange UI dark',
    category: 'background',
    cssVariable: '--color-bg-exchange-dark',
  },
  
  'bg-exchange-light': {
    value: '#4a4a4a',
    description: 'Exchange UI light',
    category: 'background',
    cssVariable: '--color-bg-exchange-light',
  },

  // ============================================================================
  // HOME PAGE / SCENE PAGE SPECIFIC COLORS (Dark Theme)
  // ============================================================================
  
  'home-case-circle-bg': {
    value: '#000000',
    description: 'Background for case circle on home page (dark theme)',
    category: 'background',
    cssVariable: '--color-home-case-circle-bg',
  },
  
  'home-case-circle-border': {
    value: '#B4B4B4',
    description: 'Border for case circle on home page (dark theme)',
    category: 'border',
    cssVariable: '--color-home-case-circle-border',
  },
  
  'home-avatar-border': {
    value: '#B4B4B4',
    description: 'Border for avatar on home page (dark theme)',
    category: 'border',
    cssVariable: '--color-home-avatar-border',
  },
  
  'home-level-circle-bg': {
    value: '#000000',
    description: 'Background for level circle on home page (dark theme)',
    category: 'background',
    cssVariable: '--color-home-level-circle-bg',
  },
  
  'home-level-circle-border': {
    value: '#B4B4B4',
    description: 'Border for level circle on home page (dark theme)',
    category: 'border',
    cssVariable: '--color-home-level-circle-border',
  },
  
  'home-level-text': {
    value: '#B4B4B4',
    description: 'Text color for level on home page (dark theme)',
    category: 'text',
    cssVariable: '--color-home-level-text',
  },
  
  'home-username-pill-bg': {
    value: '#858585',
    description: 'Background for username pill on home page (same for both themes)',
    category: 'background',
    cssVariable: '--color-home-username-pill-bg',
  },
  
  'home-username-pill-text': {
    value: '#000000',
    description: 'Text color for username pill on home page (dark theme - black)',
    category: 'text',
    cssVariable: '--color-home-username-pill-text',
  },
  
  'home-currency-block-bg': {
    value: '#000000',
    description: 'Background for gems and sapphires block on home page (dark theme - black)',
    category: 'background',
    cssVariable: '--color-home-currency-block-bg',
  },
  
  'home-currency-numbers': {
    value: '#DEDEDE',
    description: 'Text color for currency numbers (gems/sapphires) on home page (dark theme)',
    category: 'text',
    cssVariable: '--color-home-currency-numbers',
  },
  
  'home-settings-block-bg': {
    value: '#000000',
    description: 'Background for settings block on home page (dark theme - black)',
    category: 'background',
    cssVariable: '--color-home-settings-block-bg',
  },
  
  'home-settings-icon': {
    value: '#FFFFFF',
    description: 'Icon color for settings on home page (dark theme - white)',
    category: 'text',
    cssVariable: '--color-home-settings-icon',
  },
  
  'home-take-button-text': {
    value: '#B4B4B4',
    description: 'Text color for take/collect button on home page (dark theme)',
    category: 'text',
    cssVariable: '--color-home-take-button-text',
  },
  
  'home-take-button-border': {
    value: '#B4B4B4',
    description: 'Border color for take/collect button on home page (dark theme)',
    category: 'border',
    cssVariable: '--color-home-take-button-border',
  },

  // ============================================================================
  // ADDITIONAL TEXT VARIANTS (Dark Theme)
  // ============================================================================
  
  'text-purple': {
    value: '#c084fc',
    description: 'Purple text (purple-400)',
    category: 'text',
    cssVariable: '--color-text-purple',
  },
  
  'text-purple-dark': {
    value: '#a855f7',
    description: 'Dark purple text (purple-500)',
    category: 'text',
    cssVariable: '--color-text-purple-dark',
  },
  
  'text-blue-darkest': {
    value: '#60a5fa',
    description: 'Blue text (blue-400)',
    category: 'text',
    cssVariable: '--color-text-blue-darkest',
  },
  
  'text-yellow-darkest': {
    value: '#fbbf24',
    description: 'Yellow text (yellow-400)',
    category: 'text',
    cssVariable: '--color-text-yellow-darkest',
  },
  
  'text-neutral-light': {
    value: '#d4d4d4',
    description: 'Neutral light text',
    category: 'text',
    cssVariable: '--color-text-neutral-light',
  },
  
  'text-neutral-medium': {
    value: '#a3a3a3',
    description: 'Neutral medium text',
    category: 'text',
    cssVariable: '--color-text-neutral-medium',
  },

  // ============================================================================
  // PURPLE & ADDITIONAL BACKGROUNDS (Dark Theme)
  // ============================================================================
  
  'bg-purple': {
    value: '#7c3aed',
    description: 'Purple background (violet-600)',
    category: 'background',
    cssVariable: '--color-bg-purple',
  },
  
  'bg-purple-light': {
    value: '#5b21b6',
    description: 'Light purple background (purple-800)',
    category: 'background',
    cssVariable: '--color-bg-purple-light',
  },
  
  'bg-highlight-blue': {
    value: '#1e40af',
    description: 'Blue highlight background (blue-800)',
    category: 'background',
    cssVariable: '--color-bg-highlight-blue',
  },
  
  'bg-green-lightest': {
    value: '#064e3b',
    description: 'Lightest green background (green-900)',
    category: 'background',
    cssVariable: '--color-bg-green-lightest',
  },
  
  'border-green-light': {
    value: '#16a34a',
    description: 'Light green border (green-600)',
    category: 'border',
    cssVariable: '--color-border-green-light',
  },
  
  'bg-gray-dark': {
    value: '#374151',
    description: 'Dark gray background (gray-700)',
    category: 'background',
    cssVariable: '--color-bg-gray-dark',
  },
  
  'bg-gray-very-dark': {
    value: '#1f2937',
    description: 'Very dark gray background (gray-800)',
    category: 'background',
    cssVariable: '--color-bg-gray-very-dark',
  },
  
  'bg-gray-darkest': {
    value: '#111827',
    description: 'Darkest gray background (gray-900)',
    category: 'background',
    cssVariable: '--color-bg-gray-darkest',
  },
  
  'bg-gray-near-black': {
    value: '#0f0f0f',
    description: 'Near black gray',
    category: 'background',
    cssVariable: '--color-bg-gray-near-black',
  },

  // ============================================================================
  // NEUTRAL VARIANTS (Dark Theme)
  // ============================================================================
  
  'bg-neutral-light': {
    value: '#3a3a3a',
    description: 'Light neutral background',
    category: 'background',
    cssVariable: '--color-bg-neutral-light',
  },
  
  'bg-neutral': {
    value: '#2e2e2e',
    description: 'Neutral background',
    category: 'background',
    cssVariable: '--color-bg-neutral',
  },
  
  'bg-neutral-medium': {
    value: '#252525',
    description: 'Medium neutral background',
    category: 'background',
    cssVariable: '--color-bg-neutral-medium',
  },
  
  'bg-neutral-dark': {
    value: '#1e1e1e',
    description: 'Dark neutral background',
    category: 'background',
    cssVariable: '--color-bg-neutral-dark',
  },
  
  'bg-neutral-darker': {
    value: '#1a1a1a',
    description: 'Darker neutral background',
    category: 'background',
    cssVariable: '--color-bg-neutral-darker',
  },
  
  'bg-neutral-very-dark': {
    value: '#141414',
    description: 'Very dark neutral background',
    category: 'background',
    cssVariable: '--color-bg-neutral-very-dark',
  },

  // ============================================================================
  // BRAND & MISC (Dark Theme)
  // ============================================================================
  
  'text-brand-error': {
    value: '#ef4444',
    description: 'Brand error text (red-500)',
    category: 'text',
    cssVariable: '--color-text-brand-error',
  },
  
  'ui-username-pill': {
    value: '#3a3a3a',
    description: 'Username pill background',
    category: 'background',
    cssVariable: '--color-ui-username-pill',
  },
  
  'ui-nav-inactive': {
    value: '#6b7280',
    description: 'Inactive navigation (gray-500)',
    category: 'text',
    cssVariable: '--color-ui-nav-inactive',
  },
  
  'ui-text-dimmed': {
    value: '#9ca3af',
    description: 'Dimmed text (gray-400)',
    category: 'text',
    cssVariable: '--color-ui-text-dimmed',
  },
  
  'ui-text-label': {
    value: '#d1d5db',
    description: 'Label text (gray-300)',
    category: 'text',
    cssVariable: '--color-ui-text-label',
  },
  
  'ui-text-action': {
    value: '#9ca3af',
    description: 'Action text (gray-400)',
    category: 'text',
    cssVariable: '--color-ui-text-action',
  },
  
  'ui-border-strong': {
    value: '#6b7280',
    description: 'Strong border (gray-500)',
    category: 'border',
    cssVariable: '--color-ui-border-strong',
  },
  
  'bg-orange-light': {
    value: '#9a3412',
    description: 'Light orange background (orange-800)',
    category: 'background',
    cssVariable: '--color-bg-orange-light',
  },
  
  'text-orange-dark': {
    value: '#fb923c',
    description: 'Dark orange text (orange-400)',
    category: 'text',
    cssVariable: '--color-text-orange-dark',
  },
  
  'text-yellow-dark': {
    value: '#fbbf24',
    description: 'Dark yellow text (yellow-400)',
    category: 'text',
    cssVariable: '--color-text-yellow-dark',
  },
  
  'bg-game-darker': {
    value: '#121212',
    description: 'Game darker background',
    category: 'background',
    cssVariable: '--color-bg-game-darker',
  },
  
  'bg-exchange-very-dark': {
    value: '#0f0f0f',
    description: 'Exchange very dark background',
    category: 'background',
    cssVariable: '--color-bg-exchange-very-dark',
  },
  
  'admin-error-warning-bg': {
    value: '#7f1d1d',
    description: 'Admin error/warning background (red-900)',
    category: 'background',
    cssVariable: '--color-admin-error-warning-bg',
  },
  
  'admin-error-warning-border': {
    value: '#dc2626',
    description: 'Admin error/warning border (red-600)',
    category: 'border',
    cssVariable: '--color-admin-error-warning-border',
  },
  
  'admin-error-warning-text': {
    value: '#fca5a5',
    description: 'Admin error/warning text (red-300)',
    category: 'text',
    cssVariable: '--color-admin-error-warning-text',
  },
  
  'border-highlight-orange': {
    value: '#f97316',
    description: 'Orange highlight border (orange-500)',
    category: 'border',
    cssVariable: '--color-border-highlight-orange',
  },
  
  'border-highlight-teal': {
    value: '#14b8a6',
    description: 'Teal highlight border (teal-500)',
    category: 'border',
    cssVariable: '--color-border-highlight-teal',
  },
  
  'border-highlight-pink': {
    value: '#ec4899',
    description: 'Pink highlight border (pink-500)',
    category: 'border',
    cssVariable: '--color-border-highlight-pink',
  },
  
  'border-semantic-error': {
    value: '#ef4444',
    description: 'Semantic error border (red-500)',
    category: 'border',
    cssVariable: '--color-border-semantic-error',
  },
  
  'opacity-overlay-dark': {
    value: 'rgba(0, 0, 0, 0.8)',
    description: 'Dark overlay (80%)',
    category: 'opacity',
    cssVariable: '--color-opacity-overlay-dark',
  },
  
  'opacity-overlay-light': {
    value: 'rgba(255, 255, 255, 0.05)',
    description: 'Light overlay (5%)',
    category: 'opacity',
    cssVariable: '--color-opacity-overlay-light',
  },
  
  'opacity-disabled': {
    value: 'rgba(255, 255, 255, 0.3)',
    description: 'Disabled opacity (30%)',
    category: 'opacity',
    cssVariable: '--color-opacity-disabled',
  },
  
  'opacity-subtle': {
    value: 'rgba(255, 255, 255, 0.1)',
    description: 'Subtle opacity (10%)',
    category: 'opacity',
    cssVariable: '--color-opacity-subtle',
  },
};

/**
 * Type for valid token names (autocomplete support)
 */
export type TokenName = keyof typeof lightThemeTokens;

/**
 * Type-safe color value (branded type)
 */
export type ColorValue = string & { __brand: 'ColorValue' };

/**
 * Theme configuration interface
 */
export interface ThemeConfiguration {
  id: 'light' | 'dark';
  tokens: Record<string, TokenDefinition>;
  isActive: boolean;
  metadata?: {
    displayName: string;
    description: string;
    createdAt: Date;
    lastModified: Date;
  };
}

/**
 * Export all tokens for Tailwind integration
 */
export const allTokens = {
  light: lightThemeTokens,
  dark: darkThemeTokens,
};

export default lightThemeTokens;
