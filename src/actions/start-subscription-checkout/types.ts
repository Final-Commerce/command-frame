// Start Subscription Checkout Types
//
// A shopper on a published website subscribes to a plan. The site sends only what was chosen — the plan, how many,
// the picks and who subscribes; the server builds and prices period 1's order and emails the link that pays it in
// My Account. Served ONLY by the storefront runtime, like `startCheckout`; a till sells a plan with `createSubscription`.
import type { SubscriptionPicksLine } from '../create-subscription/types';

/** Who subscribes. The link that pays period 1 goes to `email`. */
export interface StartSubscriptionCheckoutContact {
  email: string;
  name?: string;
}

export interface StartSubscriptionCheckoutParams {
  /** An active plan from `getSubscriptionPlans`. */
  planId: string;
  /** How many units of the plan, a whole number from 1. Each period delivers the plan's lines `quantity` times. */
  quantity: number;
  /**
   * Period 1's picks for every composite portion: the plan's `portionsToPick` (one unit) `quantity` times; `[]` for a
   * plan without composite lines. Per variant the quantities add up to the line's `quantity` × `quantity`.
   */
  picksSnapshot: SubscriptionPicksLine[];
  contact: StartSubscriptionCheckoutContact;
}

export interface StartSubscriptionCheckoutResponse {
  /** False when the host or the server refused; nothing was written then. */
  success: boolean;
  reason?: string;
  /** The new subscription, `incomplete` until period 1 is paid. Absent when refused. */
  subscriptionId?: string;
  /** Period 1's order, built by the server. Absent when refused. */
  orderId?: string;
  receiptId?: string;
  /** Period 1's total as the server priced it, minor units of `currency`. Show it; never compute one. Absent when refused. */
  serverTotal?: number;
  currency?: string;
  /** The email the payment link went to. Absent when refused. */
  linkEmail?: string;
  timestamp: string;
}

/**
 * Subscribes the shopper to `quantity` units of a plan: the server writes period 1's order and the subscription and
 * emails the payment link; the shopper pays in My Account. Refused: `{ success: false, reason }`, nothing written.
 */
export type StartSubscriptionCheckout = (
  params: StartSubscriptionCheckoutParams,
) => Promise<StartSubscriptionCheckoutResponse>;
