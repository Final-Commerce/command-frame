import { TapToPayPayment, TapToPayPaymentParams, TapToPayPaymentResponse } from './types';
import { applyMockPayment, assertMockPaymentNotDeclined, MOCK_CART } from '../../demo/database';

export const mockTapToPayPayment: TapToPayPayment = async (
  params?: TapToPayPaymentParams,
): Promise<TapToPayPaymentResponse> => {
  console.log('[Mock] tapToPayPayment called', params);
  assertMockPaymentNotDeclined('tapToPay', false);

  // Simulate Tap to Pay interaction
  window.alert('Demo: Processing Tap to Pay...\n(Please tap card or device on screen)');

  const due = params?.amount ?? MOCK_CART.amountToBeCharged ?? MOCK_CART.total;
  // Same rule as the host: a tip is 0 ("no tip": no prompt, nothing recorded) or a positive integer.
  const tip = params?.tip?.amount ?? 0;
  if (params?.tip !== undefined && (!Number.isInteger(tip) || tip < 0)) {
    throw new Error('tapToPayPayment: tip.amount must be 0 (no tip) or a positive integer (minor units)');
  }
  const order = applyMockPayment(due, 'card', 'tapToPay', params?.tip);

  return {
    success: true,
    amount: due,
    tip,
    paymentType: 'tapToPay',
    order,
    timestamp: new Date().toISOString(),
    change: 0,
    cashRounding: 0,
    saleFinalized: true,
    remainingBalance: 0,
  };
};
