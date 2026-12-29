import {
  CUSTOMER_PAYOUT_LABEL_MAX_LENGTH,
  CUSTOMER_PAYOUT_MAX_PER_ORDER,
  CUSTOMER_PAYOUT_REFERENCE_MAX_LENGTH,
  isCustomerPayoutCategory,
  NonRevenueItemType,
} from '@final-commerce/common';
import { MOCK_CART, mockPublishEvent, mockSettleCartTotal } from '../../demo/database';
import type { AddCustomerPayout, AddCustomerPayoutParams, AddCustomerPayoutResponse } from './types';

// The same checks as the host, in the same words.
export const mockAddCustomerPayout: AddCustomerPayout = async (
  params: AddCustomerPayoutParams,
): Promise<AddCustomerPayoutResponse> => {
  console.log('[Mock] addCustomerPayout called', params);

  const { category, amount, quantity } = params ?? {};
  const label = params?.label?.trim();
  const reference = params?.reference?.trim() || undefined;

  if (!isCustomerPayoutCategory(category)) {
    throw new Error("INVALID_PAYOUT: category must be 'lottery', 'container-deposit' or 'other'");
  }
  if (!label || label.length > CUSTOMER_PAYOUT_LABEL_MAX_LENGTH) {
    throw new Error(`INVALID_PAYOUT: label is required, at most ${CUSTOMER_PAYOUT_LABEL_MAX_LENGTH} characters`);
  }
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error('INVALID_PAYOUT: amount must be a whole number of minor units above 0');
  }
  if (quantity !== undefined && (!Number.isSafeInteger(quantity) || quantity <= 0)) {
    throw new Error('INVALID_PAYOUT: quantity must be a whole number above 0');
  }
  if (reference && reference.length > CUSTOMER_PAYOUT_REFERENCE_MAX_LENGTH) {
    throw new Error(`INVALID_PAYOUT: reference is at most ${CUSTOMER_PAYOUT_REFERENCE_MAX_LENGTH} characters`);
  }

  const payoutTotal = (MOCK_CART.payoutTotal ?? 0) + amount;
  if (payoutTotal > CUSTOMER_PAYOUT_MAX_PER_ORDER * 100) {
    throw new Error(
      `PAYOUT_LIMIT_EXCEEDED: payouts on one order cannot be more than $${CUSTOMER_PAYOUT_MAX_PER_ORDER.toFixed(2)}`,
    );
  }

  const externalId = `mock-payout-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  (MOCK_CART.nonRevenueItems ??= []).push({
    externalId,
    type: NonRevenueItemType.CUSTOMER_PAYOUT,
    payoutCategory: category,
    label,
    amount: -amount,
    applyTaxes: false,
    ...(quantity !== undefined ? { quantity } : {}),
    ...(reference ? { reference } : {}),
  });
  MOCK_CART.payoutTotal = payoutTotal;
  mockSettleCartTotal(MOCK_CART.total - amount);
  mockPublishEvent('cart', 'cart-created', {});

  return {
    success: true,
    externalId,
    category: params.category,
    label,
    amount,
    ...(quantity !== undefined ? { quantity } : {}),
    ...(reference ? { reference } : {}),
    payoutTotal,
    cartTotal: MOCK_CART.total,
    timestamp: new Date().toISOString(),
  };
};
