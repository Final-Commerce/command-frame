import type { GiftCardStatus } from '@final-commerce/common';

/**
 * Why a gift-card command said no. A command never answers a zero balance in place of one of
 * these: "no such card" and "could not reach the server" are different answers.
 */
export type GiftCardRefusalCode =
  /** Not a card number: empty, not text, or longer than 64 characters. */
  | 'invalid-card-number'
  /** Not a positive whole number of minor units, or more than is due on the cart. */
  | 'invalid-amount'
  /** No card has that number. */
  | 'not-found'
  /** The card holds less than the amount asked for. `balance` says how much it holds. */
  | 'insufficient-balance'
  /**
   * `redeemGiftCard`: the order takes back a payout that was put on another card, and this payment would not leave
   * enough to pay with that card. `reason` names it. See `reversePayout`.
   */
  | 'reversal-needs-gift-card'
  /** `redeemGiftCard`: the card was imported from a supplier's list and has not been sold yet. Sell it first. */
  | 'card-not-sold'
  /**
   * `redeemGiftCard`, `addGiftCardLoad`: the shop locked the card (lost or stolen, or a chargeback
   * on the order that bought it). Nothing can be spent from it or added to it until the shop
   * unlocks it in the back office. Its balance is untouched.
   */
  | 'card-locked'
  /**
   * `addGiftCardLoad`: the card is printed with a fixed value and has not been sold yet, so it is
   * sold for exactly that amount. `faceValue` says what it is.
   */
  | 'amount-not-face-value'
  /**
   * The server could not be reached and this till has no copy of the card to fall back on.
   * Nothing was changed.
   */
  | 'offline'
  /** There is nothing on the cart to pay for. */
  | 'no-cart'
  /** The cart already has a line that loads this card. */
  | 'already-in-cart'
  /** `addEgiftCard`: the recipient's email is missing or is not one address. */
  | 'invalid-recipient-email'
  /** `addEgiftCard` on a website: the order already holds the most e-gift cards allowed. */
  | 'too-many-in-cart'
  /** On a website: the company has not turned gift cards on for its website. */
  | 'not-available'
  /** On a website: too many tries from this visitor or at this shop. Ask them to wait a few minutes. */
  | 'too-many-attempts'
  /** `applyGiftCard`: the card has nothing left on it. */
  | 'empty-card'
  /** `applyGiftCard`: nothing is left to pay on the order, so no card can be added to it. */
  | 'nothing-due'
  /** `applyGiftCard`: the order buys a gift card, and a gift card cannot pay for a gift card. */
  | 'not-allowed-for-order'
  /** `applyGiftCard`: the order already has the most gift cards it can be paid with. */
  | 'too-many-cards'
  /** Paying a website order with a gift card: `startCheckout` has not made an order yet. */
  | 'checkout-not-started'
  /** `completeCheckout`: something is still due on the order, so it has to be paid by card. */
  | 'not-covered'
  /**
   * `completeCheckout`: something in the order sold out. The order was cancelled and nothing was
   * taken from any gift card.
   */
  | 'sold-out'
  /** Paying a website order with a gift card: the order is already paid or cancelled, or a payment is being taken on it. */
  | 'order-not-payable'
  /** Paying a website order with a gift card: nothing was changed; the same call can be made again. */
  | 'try-again'
  /**
   * The card was debited but the payment could not be added to the order. `reversed` says whether
   * the money is back on the card.
   */
  | 'payment-failed'
  /** Anything else. `reason` carries the host's message. */
  | 'error';

/** A gift card as the POS sees it. Money is integer MINOR currency units (e.g. 1575 = $15.75). */
export interface GiftCardBalance {
  cardNumber: string;
  /** What the customer can still spend. Below zero when the card was overdrawn while a till was offline. */
  balance: number;
}

/**
 * Where a card stands. `unsold`: the shop imported it from its supplier's list of printed cards
 * and no till has sold it yet. It holds nothing and cannot be spent; selling it with
 * `addGiftCardLoad` is its first load. `active`: every other card. The values of common's
 * `GiftCardStatus`, so the two cannot drift.
 */
export type GiftCardState = `${GiftCardStatus}`;

/** A card as `getGiftCard` answers it: the balance, and whether the card has been sold. */
export interface GiftCardDetails extends GiftCardBalance {
  status: GiftCardState;
  /**
   * A card printed with a fixed value: what it is sold for, in integer MINOR currency units. Only
   * an unsold card has one that matters: `addGiftCardLoad` sells it for exactly this. Absent for an
   * open card, which is sold for any amount the company allows.
   */
  faceValue?: number;
  /**
   * True when the shop has locked the card (lost or stolen, or a chargeback on the order that
   * bought it): `redeemGiftCard` and `addGiftCardLoad` refuse it with `card-locked` until the
   * shop unlocks it. Absent or false otherwise. A card locked only on websites (too many wrong
   * PINs) is not locked at the till and answers false here.
   */
  locked?: boolean;
}

export interface GiftCardRefusal {
  success: false;
  code: GiftCardRefusalCode;
  /** A sentence for a log or a fallback message. Show your own copy for the codes you handle. */
  reason: string;
  timestamp: string;
}

export interface GetGiftCardParams {
  /** As typed or scanned. The host trims it and otherwise matches it exactly. */
  cardNumber: string;
  /**
   * On a website: the card's PIN, for a card that has one (an e-gift card's email shows it). A
   * till never asks for it and ignores it.
   */
  pin?: string;
}

export interface GetGiftCardSuccess {
  success: true;
  card: GiftCardDetails;
  /**
   * False: the server answered, so the balance is the truth right now. True: the server could not
   * be reached and this is the till's own copy, as of its last sync plus what this till did
   * since. Say so on screen; another till may have changed the card meanwhile.
   */
  offline: boolean;
  timestamp: string;
}

export type GetGiftCardResponse = GetGiftCardSuccess | GiftCardRefusal;

export type GetGiftCard = (params?: GetGiftCardParams) => Promise<GetGiftCardResponse>;
