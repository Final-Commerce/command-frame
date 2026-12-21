// Get Subscription Plans Types
import type { SubscriptionPlanInterval } from '@final-commerce/common';
import type { CFProduct } from '../../CommonTypes';

/** A plan the merchant sells: what one subscription delivers each period, and the plan's own price for it. */
export interface SubscriptionPlanView {
  _id: string;
  name: string;
  /** Per period: a variant and how many. A composite line takes one set of picks per portion (`createSubscription`). */
  lines: { variantId: string; quantity: number }[];
  /** The price of one period, minor units of `currency`. Show it as it is; never sum the lines' catalogue prices. */
  unitAmount: number;
  currency: string;
  /** One period: `intervalCount` × `interval` (1 × week = weekly). */
  recurring: { interval: SubscriptionPlanInterval | `${SubscriptionPlanInterval}`; intervalCount: number };
  /** null: this till sells the plan. Otherwise the sentence why not (a line's product is not sold here). */
  unavailable: string | null;
  /**
   * One entry per portion the cashier picks for: each composite line repeated `quantity` times, in plan line order;
   * a simple line takes none. Empty when `unavailable`. Send each portion's picks back as a picksSnapshot entry.
   */
  portionsToPick: { variantId: string }[];
  /**
   * The host applies `discount` to periods 1…`discount.iterations` itself (`percentOff`: 0–100). Show
   * `discountedUnitAmount` for those periods and `unitAmount` after; never compute a price and never add a discount to
   * the cart for a subscription. null: no discount.
   */
  discount: { percentOff: number; iterations: number } | null;
  /**
   * The price of one of `discount`'s periods, minor units of `currency`, as the host charges the plan's lines (no
   * portion's extra charges, no tax — like `unitAmount`). null: no `discount`, or `unavailable`.
   */
  discountedUnitAmount: number | null;
  /** The subscription ends after this many periods and cannot be kept; null — until canceled. */
  iterations: number | null;
  /**
   * Plans with the same termGroupId are ONE plan sold for different billing periods. Every term of a group sells the
   * same `lines` (the host checks it): show the products once and let the buyer pick the term — its `name`,
   * `recurring`, `unitAmount`, `discountedUnitAmount`, `iterations` — and sell the chosen term's `_id`. Never group
   * plans by name. null, or no other plan in the list with this id: a plan sold alone.
   */
  termGroupId: string | null;
}

export type GetSubscriptionPlansParams = Record<string, never>;

export interface GetSubscriptionPlansResponse {
  /** False when the host refused: no active company, offline, or the server failed. */
  success: boolean;
  reason?: string;
  /** The ACTIVE plans only, newest first; a switched-off plan is not offered for new subscriptions. */
  plans: SubscriptionPlanView[];
  /**
   * The products of the plans' lines as `getProducts` serves them on this till (a composite carries `composite`, ready
   * for the picker; its name to show). Whether a plan can be sold here is the plan's `unavailable` — read that.
   */
  products: CFProduct[];
  timestamp: string;
}

export type GetSubscriptionPlans = (params?: GetSubscriptionPlansParams) => Promise<GetSubscriptionPlansResponse>;
