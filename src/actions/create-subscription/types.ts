// Create Subscription Types
import type { SubscriptionStatus } from '@final-commerce/common';
import type { PaymentStatus } from '@final-commerce/common/pos-types';
import type { CFCompositePick } from '../../CommonTypes';

/** The picks for `quantity` portions of one composite plan line, as `addProductToCart({ composite })` takes them. */
export interface SubscriptionPicksLine {
  /** The plan line's composite variant. */
  variantId: string;
  /** Portions with these picks. Entries may repeat a `variantId`; per variant they add up to the line's quantity. */
  quantity: number;
  picks: CFCompositePick[];
}

export interface CreateSubscriptionParams {
  /** Who subscribes: a customer's `_id` (`getCustomers`, `getActiveCustomer`). Must be the cart's customer. */
  customerId: string;
  /** An active plan from `getSubscriptionPlans`. The customer gets one subscription to it. */
  planId: string;
  /**
   * Period 1's picks for every composite portion of the plan (`SubscriptionPlanView.portionsToPick`); `[]` for a plan
   * without composite lines. The plan is rung up into the cart with them, and they become the period's snapshot.
   */
  picksSnapshot: SubscriptionPicksLine[];
  /**
   * Only for a customer without an email: the one the cashier typed. The host saves it to the customer first
   * (as `editCustomer` does, with its refusals; it stays saved even if the subscription is refused) and sends the
   * link there. A customer with an email gets the link at that email: send none, blank, or the same one.
   */
  email?: string;
  /** Also text the link here, E.164 (e.g. "+15555550123"). */
  phone?: string;
  /** How period 1 is paid. Ask the merchant which one before building. */
  firstPayment: SubscriptionFirstPaymentMethod;
}

/**
 * `link`: a link by email/SMS and a QR on screen; the customer may leave and pay later.
 * `terminal`: the customer taps the card on the station's terminal now.
 */
export type SubscriptionFirstPaymentMethod = { method: 'link' } | { method: 'terminal' };

/** The link that pays period 1 and stores the customer's card. */
export interface SubscriptionPaymentLink {
  /** Hosted payment page, sent to `linkEmail` (and `phone`). */
  url: string;
  /** When the link stops accepting payment (ISO date string). */
  expiresAt: string;
}

/**
 * Period 1's payment as the server took it. `linkReady`: wait for the order's `order-updated` with
 * `paymentState: 'paid'`. `success` (terminal): the order is already paid on this till. A `failed`
 * or `inProgress` answer never reaches the flow as a success: the host turns it into `{ success: false, reason }`.
 */
export interface SubscriptionFirstPayment {
  status: PaymentStatus;
  /** Method `link`: pays period 1. */
  paymentLink?: SubscriptionPaymentLink;
  /** Method `link`: whether the link reached each channel asked for. `failed`: offer `resendSubscriptionPaymentLink`. */
  delivery?: { email?: 'sent' | 'failed'; sms?: 'sent' | 'failed' };
  /** Why the card was refused. */
  failureMessage?: string;
}

export interface CreateSubscriptionResponse {
  /**
   * False when the host or the server refused — the order was voided and the plan's lines taken back out of the cart,
   * the rest of the cart stays — or when the server did not confirm the subscription: then `reason` names the order,
   * which is left as it is.
   */
  success: boolean;
  reason?: string;
  /** The customer's email the link went to (method `link`). Absent when refused. */
  linkEmail?: string;
  /** The new subscription. Absent when refused. */
  subscriptionId?: string;
  /** `incomplete` until period 1 is paid. Absent when refused. */
  status?: SubscriptionStatus | `${SubscriptionStatus}`;
  /** Period 1's order: the cart, made into an unpaid order. Absent when refused. */
  orderId?: string;
  /** Period 1's payment. Absent when refused. */
  firstPayment?: SubscriptionFirstPayment;
  timestamp: string;
}

/**
 * Rings the plan up into the cart (as addSubscriptionPlanToCart, same refusals), makes the cart period 1's order and
 * sends its link. The plan's discount is on period 1's lines; cart discounts, fees and walk-in items are set aside and
 * put back after (FC-2377). Refused: the order is voided and the plan's lines are taken back out of the cart; the rest
 * of the cart stays. Do not call addSubscriptionPlanToCart before it.
 */
export type CreateSubscription = (params: CreateSubscriptionParams) => Promise<CreateSubscriptionResponse>;
