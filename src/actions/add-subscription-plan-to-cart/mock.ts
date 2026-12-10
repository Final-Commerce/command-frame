import { AddSubscriptionPlanToCart, AddSubscriptionPlanToCartParams, AddSubscriptionPlanToCartResponse } from './types';

export const mockAddSubscriptionPlanToCart: AddSubscriptionPlanToCart = async (
  params: AddSubscriptionPlanToCartParams,
): Promise<AddSubscriptionPlanToCartResponse> => {
  console.log('[Mock] addSubscriptionPlanToCart called', params);
  const timestamp = new Date().toISOString();
  // Same refusal and text as the host. The till prices the plan's lines; the mock does not, and leaves the cart as it is.
  if (!params?.planId || !params.picksSnapshot) {
    return { success: false, reason: 'planId and picksSnapshot are required', timestamp };
  }
  // The mock does not read the plan: it answers for the composite portions only.
  const portions = params.picksSnapshot.reduce((sum, line) => sum + line.quantity, 0);
  return {
    success: true,
    internalIds: Array.from({ length: portions }, (_, index) => `mock-plan-line-${Date.now()}-${index}`),
    timestamp,
  };
};
