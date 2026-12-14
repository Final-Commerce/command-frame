import { TapToPayPayment, TapToPayPaymentParams, TapToPayPaymentResponse } from './types';
import { applyMockPayment, assertMockPaymentNotDeclined, assertValidMockTip, MOCK_CART } from '../../demo/database';

export const mockTapToPayPayment: TapToPayPayment = async (
  params?: TapToPayPaymentParams,
): Promise<TapToPayPaymentResponse> => {
  console.log('[Mock] tapToPayPayment called', params);
  assertMockPaymentNotDeclined('tapToPay', false);

  // Simulate Tap to Pay interaction
  window.alert('Demo: Processing Tap to Pay...\n(Please tap card or device on screen)');

  const due = params?.amount ?? MOCK_CART.amountToBeCharged ?? MOCK_CART.total;
  assertValidMockTip('tapToPayPayment', params?.tip);
  const tip = params?.tip?.amount ?? 0;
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
    // A payment for part of the balance leaves the sale open (no order yet), as the host answers it.
    saleFinalized: !!order,
    remainingBalance: order ? 0 : MOCK_CART.remainingBalance ?? 0,
  };
};
