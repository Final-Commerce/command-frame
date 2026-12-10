// Create Payment Link Types
//
// Creates a hosted payment link FOR THE CURRENT CART (station-v2 D-decisions,
// payment-link addendum). Mirrors kaching's `createPaymentLinkFromCart` input
// (`CreatePaymentLinkFromCartInput`) and result (`PaymentLinkFromCartResult`,
// which extends the provider's `PaymentLinkResponse` with the local `orderId`).
//
// The station creates the order (client `_id`, `unpaid × in_progress`, or
// `unpaid × on_hold` with `holdOrder`) BEFORE the link is requested — only that
// id travels on the wire. On success the cart is cleared; on a failed send the
// order is voided and the cart is kept so the cashier can retry.
//
// When the order loaded in the cart is already part paid, or already has a
// link, the link is for THAT order instead: no new order is made and it is
// never voided. Once a link is sent the order is locked: no edits and no
// other till payment, the rest is paid by more links. Adyen-only today.

export interface CreatePaymentLinkParams {
  /** Address to email the link to. Exactly one of `email`/`phone` is required. */
  email?: string;
  /** Phone number to text the link to, E.164 (e.g. "+15555550123"). Exactly one of `email`/`phone` is required. */
  phone?: string;
  /**
   * What this link charges, in integer minor units (e.g. 2500 = $25.00); must be greater than zero.
   * Omitted = whatever is left to pay on the order. Several links may be sent for one order; the
   * hub refuses a link that would take the order's paid + live-link total above its total.
   */
  amount?: number;
  /**
   * Create the link's order unpaid ON HOLD (it shows in the till's parked sales) instead of in
   * progress. Default `false`, today's behaviour. Only applies when the link creates the order;
   * a link for an order that is already part paid or already has a link keeps that order's state.
   */
  holdOrder?: boolean;
}

export interface CreatePaymentLinkResponse {
  success: boolean;
  timestamp: string;
  /**
   * Client `_id` of the order this link charges: the order the station created from the CURRENT
   * CART, or the part-paid / already-linked order loaded in the cart.
   */
  orderId: string;
  /** Hosted payment page to send the shopper. */
  url: string;
  /** The provider's payment-link id. */
  id: string;
  /** When the link stops accepting payment (ISO date string). */
  expiresAt: string;
  /**
   * Per-channel delivery outcome. OPTIONAL: an older hub omits it entirely,
   * which reads as "delivered" — treat absence as success, not as a failure.
   */
  delivery?: {
    email?: 'sent' | 'failed';
    sms?: 'sent' | 'failed';
  };
}

export type CreatePaymentLink = (params: CreatePaymentLinkParams) => Promise<CreatePaymentLinkResponse>;
