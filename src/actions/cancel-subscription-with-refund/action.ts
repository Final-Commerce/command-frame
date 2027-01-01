import { commandFrameClient } from '../../client';
import type {
  CancelSubscriptionWithRefund,
  CancelSubscriptionWithRefundParams,
  CancelSubscriptionWithRefundResponse,
} from './types';

// The host asks a person to confirm, and they may think longer than the default minute.
const CONFIRMATION_TIMEOUT_MS = 5 * 60 * 1000;

export const cancelSubscriptionWithRefund: CancelSubscriptionWithRefund = async (
  params: CancelSubscriptionWithRefundParams,
): Promise<CancelSubscriptionWithRefundResponse> => {
  return await commandFrameClient.call<CancelSubscriptionWithRefundParams, CancelSubscriptionWithRefundResponse>(
    'cancelSubscriptionWithRefund',
    params,
    CONFIRMATION_TIMEOUT_MS,
  );
};
