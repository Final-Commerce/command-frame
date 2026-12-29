import type { CustomerPayoutCategory } from '@final-commerce/common';

/** What a payout is for: `'lottery'`, `'container-deposit'` or `'other'`. */
export type CFCustomerPayoutCategory = `${CustomerPayoutCategory}`;

export interface AddCustomerPayoutParams {
  /** What the payout is for. Reports group by it, whatever the button is called. */
  category: CFCustomerPayoutCategory;
  /** The name on the cart, the receipt and the reports, such as "Lottery payout". At most 100 characters. */
  label: string;
  /**
   * What the customer gets, as a POSITIVE whole number of MINOR currency units (e.g. 1500 = $15.00).
   * For a count of things this is the total: 24 bottles at $0.10 is 240.
   */
  amount: number;
  /** How many, when the payout is a count (bottles returned). A whole number above 0. For information only. */
  quantity?: number;
  /** The ticket number or another reference. At most 100 characters. */
  reference?: string;
}

export interface AddCustomerPayoutResponse {
  success: true;
  /** Cart line id: `cart.nonRevenueItems[].externalId`. Pass it to `removeNonRevenueItem` to take the payout off. */
  externalId: string;
  category: CFCustomerPayoutCategory;
  label: string;
  /** The same positive amount as the request. The cart line itself holds it as a negative. */
  amount: number;
  quantity?: number;
  reference?: string;
  /** All payouts now in the cart, positive, in minor units. */
  payoutTotal: number;
  /** The cart total now, in minor units. Below 0 = cash owed to the customer: finish with `payOutCash`. */
  cartTotal: number;
  timestamp: string;
}

export type AddCustomerPayout = (params: AddCustomerPayoutParams) => Promise<AddCustomerPayoutResponse>;
