/**
 * Products Topic Types
 * Aggregated types for all product-related events
 */

// Re-export all event types
export * from './product-created/types';
export * from './product-updated/types';
export * from './composite-changed/types';
export * from './catalog-visibility-changed/types';
export * from './variant-unavailability-changed/types';
export * from './inventory-changed/types';
export * from './product-set-active/types';
export * from './product-get-active/types';
export * from './product-deleted/types';

// Import payload types for union type
import type { ProductCreatedPayload } from './product-created/types';
import type { ProductUpdatedPayload } from './product-updated/types';
import type { CompositeChangedPayload } from './composite-changed/types';
import type { CatalogVisibilityChangedPayload } from './catalog-visibility-changed/types';
import type { VariantUnavailabilityChangedPayload } from './variant-unavailability-changed/types';
import type { InventoryChangedPayload } from './inventory-changed/types';
import type { ProductSetActivePayload } from './product-set-active/types';
import type { ProductGetActivePayload } from './product-get-active/types';
import type { ProductsProductDeletedPayload } from './product-deleted/types';

// Union type for all product event payloads
export type ProductsEventPayload =
  | ProductCreatedPayload
  | ProductUpdatedPayload
  | CompositeChangedPayload
  | CatalogVisibilityChangedPayload
  | VariantUnavailabilityChangedPayload
  | InventoryChangedPayload
  | ProductSetActivePayload
  | ProductGetActivePayload
  | ProductsProductDeletedPayload;

// Literal types for event IDs
export type ProductsEventType =
  | 'product-created'
  | 'product-updated'
  | 'composite-changed'
  | 'catalog-visibility-changed'
  | 'variant-unavailability-changed'
  | 'inventory-changed'
  | 'set-active-product'
  | 'get-active-product'
  | 'product-deleted';
