import type { CFOrder } from '../../CommonTypes';

export interface PayOutCashParams {
  /** Override the fulfillment state after the order completes, as on `cashPayment`. */
  checkoutFulfillmentTarget?: string;
}

export interface PayOutCashResponse {
  success: true;
  /** What the order owed the customer, positive, in integer MINOR currency units. */
  amountOwed: number;
  /** Cash to hand to the customer, after the company's cash rounding. Show this one. */
  cashPaid: number;
  /** `cashPaid - amountOwed`: positive when the customer gets more, 0 without a cash-rounding setting. */
  cashRounding: number;
  /** The completed order. Its `summary.total` is negative. */
  order: CFOrder | null;
  /** Expected cash in the drawer after the payout, in minor units. */
  balance: number;
  timestamp: string;
}

export type PayOutCash = (params?: PayOutCashParams) => Promise<PayOutCashResponse>;
