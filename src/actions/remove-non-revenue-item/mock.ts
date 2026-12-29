import { customerPayoutAmount, isCustomerPayout } from '@final-commerce/common';
import { MOCK_CART, mockPublishEvent, mockSettleCartTotal } from '../../demo/database';
import type { RemoveNonRevenueItem, RemoveNonRevenueItemParams, RemoveNonRevenueItemResponse } from './types';

export const mockRemoveNonRevenueItem: RemoveNonRevenueItem = async (
  params: RemoveNonRevenueItemParams,
): Promise<RemoveNonRevenueItemResponse> => {
  console.log('[Mock] removeNonRevenueItem called', params);

  const lines = MOCK_CART.nonRevenueItems ?? [];
  const index = lines.findIndex((line) => line.externalId === params?.externalId);
  if (index === -1) throw new Error(`Non-revenue item with externalId ${params?.externalId} not found in cart`);

  const [line] = lines.splice(index, 1);
  if (isCustomerPayout(line)) MOCK_CART.payoutTotal = (MOCK_CART.payoutTotal ?? 0) - customerPayoutAmount(line);
  mockSettleCartTotal(MOCK_CART.total - Number(line.amount));
  mockPublishEvent('cart', 'cart-created', {});

  return { success: true, externalId: params.externalId, timestamp: new Date().toISOString() };
};
