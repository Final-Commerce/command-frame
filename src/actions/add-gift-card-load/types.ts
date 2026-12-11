import type { GiftCardRefusal } from '../get-gift-card/types';

export interface AddGiftCardLoadParams {
  /** The card to sell or reload, as typed or scanned. The host trims it and otherwise keeps it exactly. */
  cardNumber: string;
  /**
   * What to put on the card, in integer MINOR currency units (e.g. 5000 = $50.00). At most
   * 1000000 (10,000.00), and the card may not end up holding more than that.
   */
  amount: number;
  /** Shown on the cart line and the receipt. Defaults to "Gift card <number>". */
  label?: string;
}

export interface AddGiftCardLoadSuccess {
  success: true;
  /** The cart line's id, for `removeNonRevenueItem`. */
  externalId: string;
  cardNumber: string;
  /** In integer MINOR currency units. */
  amount: number;
  label: string;
  timestamp: string;
}

export interface AddGiftCardLoadRefusal extends GiftCardRefusal {
  /**
   * With `invalid-amount`, when the load would take the card over what a card can hold: what the
   * card holds now (as of this till's last sync), in integer MINOR currency units.
   */
  balance?: number;
  /** With `amount-not-face-value`: the amount the card is printed with, in integer MINOR currency units. */
  faceValue?: number;
}

export type AddGiftCardLoadResponse = AddGiftCardLoadSuccess | AddGiftCardLoadRefusal;

export type AddGiftCardLoad = (params?: AddGiftCardLoadParams) => Promise<AddGiftCardLoadResponse>;
