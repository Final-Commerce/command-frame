import { customerPayoutAmount, NonRevenueItemType, payoutGiftCards } from '@final-commerce/common';
import type { CFNonRevenueItem } from '../../CommonTypes';
import { MOCK_CART, MOCK_ORDERS, mockPublishEvent, mockSettleCartTotal } from '../../demo/database';
import type { ReversePayout, ReversePayoutParams, ReversePayoutResponse } from './types';

const SETTLED = ['paid', 'partially_refunded', 'refunded'];

/** The order that takes this payout back, once the customer paid it (`partly`: or began to). */
export const mockReversalOrder = (payoutId: string, partly = false) =>
  MOCK_ORDERS.find(
    (order) =>
      (SETTLED.includes(order.paymentState as string) || (partly && order.paymentState === 'partially_paid')) &&
      order.nonRevenueItems?.some((line) => line.reversedPayoutId === payoutId),
  );

export const mockReversePayout: ReversePayout = async (
  params?: ReversePayoutParams,
): Promise<ReversePayoutResponse> => {
  console.log('[Mock] reversePayout called', params);

  const { orderId = '', externalId: payoutId = '' } = params ?? {};
  if (!orderId || !payoutId) throw new Error('INVALID_PAYOUT: orderId and externalId are required');
  const order = MOCK_ORDERS.find((o) => o._id === orderId);
  const payout = order?.nonRevenueItems?.find((line) => line.externalId === payoutId && customerPayoutAmount(line) > 0);
  if (!order || !payout) throw new Error(`INVALID_PAYOUT: payout '${payoutId}' is not on order '${orderId}'`);
  if (!SETTLED.includes(order.paymentState as string)) {
    throw new Error(`INVALID_PAYOUT: order ${order.receiptId || order._id} has not paid this payout out`);
  }
  const back = mockReversalOrder(payoutId, true);
  if (back) {
    throw new Error(
      `PAYOUT_ALREADY_REVERSED: this payout was already given back on order ${back.receiptId || back._id}`,
    );
  }
  const lines = MOCK_CART.nonRevenueItems ?? [];
  if (lines.some((line) => line.reversedPayoutId === payoutId)) {
    throw new Error('PAYOUT_ALREADY_REVERSED: this payout is already being given back on this order');
  }

  const amount = customerPayoutAmount(payout);
  const giftCards = payoutGiftCards(order.nonRevenueItems, order.summary ?? {}, payoutId);
  const line: CFNonRevenueItem = {
    externalId: `mock-reversal-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    type: NonRevenueItemType.CUSTOMER_PAYOUT,
    label: payout.label,
    amount,
    applyTaxes: false,
    quantity: payout.quantity ?? 1,
    ...(payout.reference ? { reference: payout.reference } : {}),
    reversedOrderId: orderId,
    reversedPayoutId: payoutId,
    ...(giftCards.length ? { reversedGiftCards: giftCards } : {}),
  };
  MOCK_CART.nonRevenueItems = [...lines, line];
  MOCK_CART.payoutTotal = (MOCK_CART.payoutTotal ?? 0) - amount;
  mockSettleCartTotal(MOCK_CART.total + amount);
  mockPublishEvent('cart', 'cart-created', {});

  return {
    success: true,
    externalId: line.externalId,
    label: line.label ?? '',
    amount,
    quantity: line.quantity ?? 1,
    ...(line.reference ? { reference: line.reference } : {}),
    ...(giftCards.length ? { giftCards } : {}),
    payoutTotal: MOCK_CART.payoutTotal,
    cartTotal: MOCK_CART.total,
    timestamp: new Date().toISOString(),
  };
};
