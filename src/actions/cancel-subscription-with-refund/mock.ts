import type {
  CancelSubscriptionWithRefund,
  CancelSubscriptionWithRefundParams,
  CancelSubscriptionWithRefundResponse,
} from './types';

export const mockCancelSubscriptionWithRefund: CancelSubscriptionWithRefund = async (
  params: CancelSubscriptionWithRefundParams,
): Promise<CancelSubscriptionWithRefundResponse> => {
  console.log('[Mock] cancelSubscriptionWithRefund called', params);
  const timestamp = new Date().toISOString();
  // Same refusals and text as the host. The server's checks (is the period over, is it paid) are not copied.
  if (!params?.subscriptionId) {
    return { success: false, reason: 'subscriptionId is required', timestamp };
  } else if (params.stockAction !== 'RESTOCK' && params.stockAction !== 'REFUND_DAMAGE') {
    return { success: false, reason: 'stockAction must be RESTOCK or REFUND_DAMAGE', timestamp };
  } else {
    return { success: true, timestamp };
  }
};
