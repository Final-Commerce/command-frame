// Reverse Payout Types
export interface ReversePayoutParams {
  /** The order that paid the payout out. */
  orderId: string;
  /** The payout line on it: its `externalId` in `order.nonRevenueItems`. */
  externalId: string;
}

export interface ReversePayoutResponse {
  success: boolean;
  /** Cart line id of the reversal: pass it to `removeNonRevenueItem` to take it off. */
  externalId: string;
  /** The name of the payout, as it was paid. */
  label: string;
  /** What the customer gives back, positive, in minor units: the whole payout. */
  amount: number;
  quantity: number;
  reference?: string;
  /** All payouts in the cart less the reversals, in minor units. Below 0 when more is taken back than given. */
  payoutTotal: number;
  /** The cart total now, in minor units. */
  cartTotal: number;
  timestamp: string;
}

export type ReversePayout = (params?: ReversePayoutParams) => Promise<ReversePayoutResponse>;
