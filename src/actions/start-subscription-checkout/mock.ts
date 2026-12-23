import { StartSubscriptionCheckout, StartSubscriptionCheckoutParams, StartSubscriptionCheckoutResponse } from './types';
import { MOCK_SUBSCRIPTION_PLANS } from '../../demo/database';

export const mockStartSubscriptionCheckout: StartSubscriptionCheckout = async (
  params: StartSubscriptionCheckoutParams,
): Promise<StartSubscriptionCheckoutResponse> => {
  console.log('[Mock] startSubscriptionCheckout called', params);
  const timestamp = new Date().toISOString();
  // Same refusals and texts as the host's own checks, resolved instead of thrown. The server's checks are not copied.
  if (!params?.planId) {
    return { success: false, reason: 'planId is required', timestamp };
  }
  if (!Number.isInteger(params.quantity) || params.quantity < 1) {
    return { success: false, reason: 'quantity must be a whole number from 1', timestamp };
  }
  if (!Array.isArray(params.picksSnapshot)) {
    return { success: false, reason: 'picksSnapshot is required: [] for a plan without composite lines', timestamp };
  }
  const linkEmail = params.contact?.email?.trim();
  if (!linkEmail) {
    return { success: false, reason: 'Enter a valid email address.', timestamp };
  }
  const plan = MOCK_SUBSCRIPTION_PLANS.find(({ _id }) => _id === params.planId);
  if (!plan) {
    return { success: false, reason: `Unknown plan ${params.planId}`, timestamp };
  }
  // The server prices period 1; the mock prices nothing and answers the plan's own price as listed.
  return {
    success: true,
    subscriptionId: `sub_${Date.now()}`,
    orderId: `order_${Date.now()}`,
    receiptId: `${Date.now()}`,
    serverTotal: plan.unitAmount,
    currency: plan.currency,
    linkEmail,
    timestamp,
  };
};
