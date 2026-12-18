// Apply Gift Card Types
//
// Paying a website order with a gift card. `startCheckout` has already made the order; this puts a
// gift card on it. The page sends a card number and a PIN and never an amount: the server holds
// what the card can cover (the card's balance, or what is still due, whichever is less) and makes
// the payment form again for the rest.
//
// Served ONLY by the storefront runtime (a published website). A till spends a gift card with
// `redeemGiftCard`.

import type { GiftCardRefusal } from '../get-gift-card/types';

export interface ApplyGiftCardParams {
  /** As the shopper typed it. Spaces are fine. */
  cardNumber: string;
  /** The card's PIN, for a card that has one (an e-gift card's email shows it). */
  pin?: string;
}

/** One gift card held against the order. Money is integer MINOR currency units. */
export interface CheckoutGiftCard {
  /** Names this card on the order, for `removeGiftCard`. */
  holdId: string;
  /** The last four characters of the card's number: enough to show which card, never the number. */
  last4: string;
  /** What this card pays towards the order. */
  amount: number;
}

/**
 * How the order is paid after a gift card was put on it or taken off it. Money is integer MINOR
 * currency units.
 */
export interface CheckoutGiftCards {
  /** Every gift card now on the order. */
  giftCards: CheckoutGiftCard[];
  /** What the gift cards pay together. */
  giftCardTotal: number;
  /** What is left to pay by card: the order's total less `giftCardTotal`. Never below zero. */
  amountDue: number;
  /**
   * True when the gift cards pay for the whole order. There is then no card form: show a
   * "Place order" button that calls `completeCheckout`.
   */
  covered: boolean;
  /**
   * `ready`: the payment fields are on the page again, for `amountDue`. `covered`: nothing is left
   * to pay by card, so there are no payment fields. `unavailable`: something is still due but the
   * payment fields could not be shown; call `startCheckout` again.
   */
  paymentStatus: 'ready' | 'unavailable' | 'covered';
}

export interface ApplyGiftCardSuccess extends CheckoutGiftCards {
  success: true;
  /** What is left on the card just applied, once its part of this order is taken. */
  cardBalance?: number;
  timestamp: string;
}

export type ApplyGiftCardResponse = ApplyGiftCardSuccess | GiftCardRefusal;

/**
 * Put a gift card on the order `startCheckout` made. Never throws for a refusal: it resolves
 * `{ success: false, code, reason }`.
 */
export type ApplyGiftCard = (params?: ApplyGiftCardParams) => Promise<ApplyGiftCardResponse>;
