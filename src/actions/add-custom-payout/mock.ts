import {
  CUSTOMER_PAYOUT_LABEL_MAX_LENGTH,
  CUSTOMER_PAYOUT_REFERENCE_MAX_LENGTH,
  customerPayoutAmount,
  NonRevenueItemType,
} from '@final-commerce/common';
import type { CFNonRevenueItem } from '../../CommonTypes';
import { MOCK_CART, MOCK_ORDERS, mockPublishEvent, mockSettleCartTotal } from '../../demo/database';
import { mockReversalOrder } from '../reverse-payout/mock';
import type { AddCustomPayout, AddCustomPayoutParams, AddCustomPayoutResponse } from './types';

/** One ticket is paid once: refuses a reference already in the cart, or on an order that paid it. */
function assertNotPaid(reference: string, existing?: CFNonRevenueItem): void {
  const takenBack = (payoutId: string) =>
    MOCK_CART.nonRevenueItems?.some((line) => line.reversedPayoutId === payoutId) || mockReversalOrder(payoutId);
  const hasIt = (lines?: CFNonRevenueItem[]) =>
    lines?.some(
      (line) =>
        customerPayoutAmount(line) > 0 &&
        line.externalId !== existing?.externalId &&
        line.reference?.trim().toLowerCase() === reference.toLowerCase() &&
        !takenBack(line.externalId),
    );
  const used = ['partially_paid', 'paid', 'partially_refunded', 'refunded'];
  const order = MOCK_ORDERS.find((o) => used.includes(o.paymentState as string) && hasIt(o.nonRevenueItems));
  if (order) {
    throw new Error(`PAYOUT_ALREADY_PAID: ${reference} was already paid out on order ${order.receiptId || order._id}`);
  }
  if (hasIt(MOCK_CART.nonRevenueItems)) {
    throw new Error(`PAYOUT_ALREADY_PAID: ${reference} is already on this order`);
  }
}

/**
 * Puts a payout line on the mock cart, or changes `existing` in its own place. The same checks as the host, in the
 * same words; a refused call leaves the cart as it was.
 */
export function mockSaveCustomPayout(
  params: AddCustomPayoutParams | undefined,
  existing?: CFNonRevenueItem,
): AddCustomPayoutResponse {
  const label = params?.label?.trim();
  const reference = params?.reference?.trim() || undefined;
  const price = Number(params?.price);
  const quantity = params?.quantity ?? 1;

  if (!label || label.length > CUSTOMER_PAYOUT_LABEL_MAX_LENGTH) {
    throw new Error(`INVALID_PAYOUT: label is required, at most ${CUSTOMER_PAYOUT_LABEL_MAX_LENGTH} characters`);
  }
  if (!Number.isSafeInteger(price) || price <= 0) {
    throw new Error('INVALID_PAYOUT: price must be a whole number of minor units above 0');
  }
  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new Error('INVALID_PAYOUT: quantity must be a whole number above 0');
  }
  if (reference && reference.length > CUSTOMER_PAYOUT_REFERENCE_MAX_LENGTH) {
    throw new Error(`INVALID_PAYOUT: reference is at most ${CUSTOMER_PAYOUT_REFERENCE_MAX_LENGTH} characters`);
  }

  if (reference) assertNotPaid(reference, existing);

  const amount = price * quantity;
  const before = customerPayoutAmount(existing);
  const payoutTotal = (MOCK_CART.payoutTotal ?? 0) - before + amount;

  const externalId = existing?.externalId ?? `mock-payout-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const line: CFNonRevenueItem = {
    externalId,
    type: NonRevenueItemType.CUSTOMER_PAYOUT,
    label,
    amount: -amount,
    applyTaxes: false,
    quantity,
    ...(reference ? { reference } : {}),
  };
  const lines = MOCK_CART.nonRevenueItems ?? [];
  MOCK_CART.nonRevenueItems = existing
    ? lines.map((item) => (item.externalId === externalId ? line : item))
    : [...lines, line];
  MOCK_CART.payoutTotal = payoutTotal;
  mockSettleCartTotal(MOCK_CART.total + before - amount);
  mockPublishEvent('cart', 'cart-created', {});

  return {
    success: true,
    externalId,
    label,
    price,
    quantity,
    ...(reference ? { reference } : {}),
    payoutTotal,
    cartTotal: MOCK_CART.total,
    timestamp: new Date().toISOString(),
  };
}

export const mockAddCustomPayout: AddCustomPayout = async (
  params?: AddCustomPayoutParams,
): Promise<AddCustomPayoutResponse> => {
  console.log('[Mock] addCustomPayout called', params);
  return mockSaveCustomPayout(params);
};
