import type { TopicEvent } from '../../../types';

/**
 * Payload for the products topic's product-deleted event (a catalog product
 * was deleted). Not to be confused with the cart topic's `ProductDeletedPayload`.
 */
export interface ProductsProductDeletedPayload {
  productId: string;
  deletedVariantIds: string[];
}

/**
 * Typed event for the products topic's product-deleted
 */
export type ProductsProductDeletedEvent = TopicEvent<ProductsProductDeletedPayload>;
