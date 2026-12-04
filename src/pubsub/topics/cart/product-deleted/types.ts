import type { CFActiveProduct } from '../../../../CommonTypes';
import type { TopicEvent } from '../../../types';

/**
 * Payload for cart product-deleted event
 */
export interface ProductDeletedPayload {
  product: CFActiveProduct;
  internalId: string;
}

/**
 * Typed event for cart product-deleted
 */
export type ProductDeletedEvent = TopicEvent<ProductDeletedPayload>;

/** Alias of `ProductDeletedPayload`, kept for consumers of 0.21.1-preprod.x. */
export type CartProductDeletedPayload = ProductDeletedPayload;

/** Alias of `ProductDeletedEvent`, kept for consumers of 0.21.1-preprod.x. */
export type CartProductDeletedEvent = ProductDeletedEvent;
