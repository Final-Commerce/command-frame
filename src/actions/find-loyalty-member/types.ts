import type { CFLoyaltyMember, CFLoyaltyOutcome } from '../../CommonTypes';

/** One of them. */
export interface FindLoyaltyMemberParams {
  /** The nine digits on the card, typed or scanned off its barcode. */
  cardNumber?: string;
  phone?: string;
  email?: string;
  /**
   * Link the card to the customer on the sale. Only when the cashier said yes: a card found while
   * a customer is attached is never linked on its own (see `canLink`).
   */
  link?: boolean;
  /**
   * The card is another customer's (`otherCustomer`) and the cashier said yes to making this the
   * card's customer's sale: the customer on the cart (and whatever came with them) leaves, the
   * card's customer goes on the cart, and the card is on the sale.
   */
  switchCustomer?: boolean;
}

export interface FindLoyaltyMemberResponse extends CFLoyaltyOutcome {
  /** Now the member on this sale; null when nobody has that card, number or email. Missing only when the host itself failed. */
  member?: CFLoyaltyMember | null;
  canJoin?: boolean;
  /** The card isn't linked to anyone and the sale has a customer: ask the cashier, then find it again with `link: true`. */
  canLink?: boolean;
  /**
   * The card belongs to another customer than the one on the sale: nothing changed (`member` is null).
   * Ask the cashier ("This card is Kira's. Make it Kira's sale?") and, on yes, find it again with
   * `switchCustomer: true`. `name` is the card's name, null when it has none.
   */
  otherCustomer?: { name: string | null };
}

export type FindLoyaltyMember = (params: FindLoyaltyMemberParams) => Promise<FindLoyaltyMemberResponse>;
