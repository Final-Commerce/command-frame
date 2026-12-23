import type { CFOrder } from '../../CommonTypes';
import type { GiftCardBalance, GiftCardRefusal } from '../get-gift-card/types';

export interface RedeemGiftCardParams {
  /** As typed or scanned. The host trims it and otherwise matches it exactly. */
  cardNumber: string;
  /**
   * How much to pay with the card, in integer MINOR currency units (e.g. 1575 = $15.75).
   * Omitted: the amount due on the cart. Less than the amount due is a partial payment; more is
   * refused. The host never lowers it to the card's balance: when the card holds less, the
   * command refuses with `insufficient-balance` and the balance, and the flow decides.
   */
  amount?: number;
  /** Shown on the order's payment. Defaults to "Gift card". */
  label?: string;
  /** Override the fulfillment state the order lands in on full payment. See `redeemPayment`. */
  checkoutFulfillmentTarget?: string;
}

export interface RedeemGiftCardSuccess {
  success: true;
  /** What was taken from the card and paid on the order, in integer MINOR currency units. */
  amount: number;
  /** The card after the redemption. */
  card: GiftCardBalance;
  /** The server's id of the ledger row for this redemption. Null when it was taken offline. */
  transactionId: string | null;
  /**
   * False: the server debited the card before the payment was added. True: the server could not
   * be reached, so the till checked its own copy of the card and took the payment; the server
   * applies the redemption when the order syncs.
   */
  offline: boolean;
  /** The order when this payment completed the sale; null for a partial payment. */
  order: CFOrder | null;
  /** True when this payment settled the cart's remaining balance. */
  saleFinalized: boolean;
  /** Balance still due after this payment, in integer MINOR currency units. */
  remainingBalance: number;
  timestamp: string;
}

export interface RedeemGiftCardRefusal extends GiftCardRefusal {
  /** With `insufficient-balance`: what the card holds (the till's copy when offline), in integer MINOR currency units. */
  balance?: number;
  /** With `payment-failed`: true when the debit was handed back to the card. */
  reversed?: boolean;
}

export type RedeemGiftCardResponse = RedeemGiftCardSuccess | RedeemGiftCardRefusal;

export type RedeemGiftCard = (params?: RedeemGiftCardParams) => Promise<RedeemGiftCardResponse>;
