// Remove Gift Card Types
//
// Takes a gift card off a website order that `applyGiftCard` put on it. The card's money was only
// held, so taking it off gives all of it back to the card.
//
// Served ONLY by the storefront runtime (a published website).

import type { CheckoutGiftCards } from '../apply-gift-card/types';
import type { GiftCardRefusal } from '../get-gift-card/types';

export interface RemoveGiftCardParams {
  /** The card to take off, from `giftCards[].holdId`. Left out: every gift card on the order. */
  holdId?: string;
}

export interface RemoveGiftCardSuccess extends CheckoutGiftCards {
  success: true;
  timestamp: string;
}

export type RemoveGiftCardResponse = RemoveGiftCardSuccess | GiftCardRefusal;

/**
 * Take one gift card, or all of them, off the order. Never throws for a refusal: it resolves
 * `{ success: false, code, reason }`.
 */
export type RemoveGiftCard = (params?: RemoveGiftCardParams) => Promise<RemoveGiftCardResponse>;
