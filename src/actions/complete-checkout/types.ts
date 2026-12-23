// Complete Checkout Types
//
// Places a website order that gift cards pay for in full. When something is left to pay, the
// shopper pays it in the card form and the order is placed by that payment; when nothing is left
// there is no card form, and this command is the "Place order" button.
//
// Served ONLY by the storefront runtime (a published website).

import type { GiftCardRefusal } from '../get-gift-card/types';

export interface CompleteCheckoutSuccess {
  success: true;
  orderId: string;
  /** Human-facing receipt number. Safe to show the shopper. */
  receiptId: string;
  timestamp: string;
}

export type CompleteCheckoutResponse = CompleteCheckoutSuccess | GiftCardRefusal;

/**
 * Place an order whose gift cards cover its whole total. Never throws for a refusal: it resolves
 * `{ success: false, code, reason }`.
 */
export type CompleteCheckout = () => Promise<CompleteCheckoutResponse>;
