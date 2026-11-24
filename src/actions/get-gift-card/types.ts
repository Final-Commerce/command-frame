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
  /** The device is offline or the server could not be reached. Nothing was changed. */
  | 'offline'
  /** There is nothing on the cart to pay for. */
  | 'no-cart'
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
  /** What the customer can still spend. */
  balance: number;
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
}

export type GetGiftCardResponse = { success: true; card: GiftCardBalance; timestamp: string } | GiftCardRefusal;

export type GetGiftCard = (params?: GetGiftCardParams) => Promise<GetGiftCardResponse>;
