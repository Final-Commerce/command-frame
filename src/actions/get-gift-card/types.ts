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
   * The server could not be reached and this till has no copy of the card to fall back on.
   * Nothing was changed.
   */
  | 'offline'
  /** There is nothing on the cart to pay for. */
  | 'no-cart'
  /** The cart already has a line that loads this card. */
  | 'already-in-cart'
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

export interface GetGiftCardSuccess {
  success: true;
  card: GiftCardBalance;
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
