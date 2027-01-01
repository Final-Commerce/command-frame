// Cancel Subscription With Refund Types

export interface CancelSubscriptionWithRefundParams {
  subscriptionId: string;
  /** What happens to the period's goods: back to stock, or not. The person chooses; preselect `REFUND_DAMAGE`. */
  stockAction: 'RESTOCK' | 'REFUND_DAMAGE';
}

export interface CancelSubscriptionWithRefundResponse {
  /** True: the subscription ended and the refund request has been sent. It does not say the money is back. */
  success: boolean;
  /** Why it was refused; show it as it is. */
  reason?: string;
  timestamp: string;
}

export type CancelSubscriptionWithRefund = (
  params: CancelSubscriptionWithRefundParams,
) => Promise<CancelSubscriptionWithRefundResponse>;
