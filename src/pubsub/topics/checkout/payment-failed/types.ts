import type { TopicEvent } from '../../../types';

/**
 * Payload for payment-failed event
 *
 * ONE DECLINED ATTEMPT, NOT A DEAD CHECKOUT. The order and the mounted payment
 * fields both survive, so the shopper can try another card without the page
 * starting a new checkout.
 */
export interface PaymentFailedPayload {
  orderId: string;
  receiptId: string;
  /**
   * The provider's result code, e.g. `Refused`, or an error name. `SoldOut`: the shopper pressed Pay
   * and something in the cart can no longer be sold, so the card was never sent. `LoyaltyChanged`: the
   * shopper pressed Pay and a reward or coupon on the bag can't be used any more; it is off the bag,
   * `message` says which, and the card was never sent.
   */
  resultCode: string;
  /** Present when the failure carried a message worth showing. */
  message?: string;
}

/**
 * Typed event for payment-failed
 */
export type PaymentFailedEvent = TopicEvent<PaymentFailedPayload>;
