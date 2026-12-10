// Add Subscription Plan To Cart Types
import type { SubscriptionPicksLine } from '../create-subscription/types';

export interface AddSubscriptionPlanToCartParams {
  /**
   * An active plan from `getSubscriptionPlans` whose subscriber takes all its lines. A composite line or a simple product
   * line; a bookable service line is refused (a plan has no date and time for it yet).
   */
  planId: string;
  /**
   * The picks for every portion of every composite plan line (`SubscriptionPlanView.portionsToPick`). Per variant the
   * quantities add up to the line's `quantity`. A simple product line takes none (`[]` for a plan without composite
   * lines): each of its units becomes a portion as it is.
   */
  picksSnapshot: SubscriptionPicksLine[];
}

export interface AddSubscriptionPlanToCartResponse {
  /**
   * False when the host refused and the cart is unchanged: missing params, offline, an unknown or switched-off plan, a
   * bookable service line, picks that do not fit a line, a price that cannot be read, or not enough stock.
   */
  success: boolean;
  reason?: string;
  /** One cart line per portion, in plan line order: their `internalId`s (`removeProductFromCart`). Absent when refused. */
  internalIds?: string[];
  timestamp: string;
}

/** `createSubscription` rings the plan up itself: do not call this before it, or the plan is in the cart twice. */
export type AddSubscriptionPlanToCart = (
  params: AddSubscriptionPlanToCartParams,
) => Promise<AddSubscriptionPlanToCartResponse>;
