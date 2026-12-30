// Add Custom Payout Types
export interface AddCustomPayoutParams {
  /** The name on the cart, receipt and reports, as the cashier typed it. At most 100 characters. */
  label: string;
  /** What the customer gets for EACH one: a POSITIVE integer in MINOR currency units (1500 = $15.00). */
  price: number | string;
  /** Defaults to 1. Must be a positive integer. */
  quantity?: number;
  /** This payout's own number, such as a lottery ticket, typed or scanned: it is paid only once. At most 100 characters. */
  reference?: string;
}

export interface AddCustomPayoutResponse {
  success: boolean;
  /** Cart line id: pass it to `editCustomPayout` or `removeNonRevenueItem`. */
  externalId: string;
  label: string;
  /** What the customer gets for each one, positive, in minor units. */
  price: number;
  quantity: number;
  reference?: string;
  /** All payouts now in the cart less any reversals, in minor units. */
  payoutTotal: number;
  /** The cart total now, in minor units. Below 0 = cash owed to the customer: finish with `payOutCash`. */
  cartTotal: number;
  timestamp: string;
}

export type AddCustomPayout = (params?: AddCustomPayoutParams) => Promise<AddCustomPayoutResponse>;
