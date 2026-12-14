import { applyMockPayment, assertMockPaymentNotDeclined, MOCK_CART } from '../../demo/database';
import { CardPayment, CardPaymentParams, CardPaymentResponse } from './types';

export const mockCardPayment: CardPayment = async (params?: CardPaymentParams): Promise<CardPaymentResponse> => {
  console.log('[Mock] cardPayment called', params);

  // The demo station has a cloud terminal and nothing else, so that is what gets picked.
  assertMockPaymentNotDeclined('terminal', true);

  window.alert('Demo: Processing card payment on the cloud terminal...\n(Please tap, insert, or swipe card)');

  const due = params?.amount ?? MOCK_CART.amountToBeCharged ?? MOCK_CART.total;
  // Same rule as the host: a tip is 0 ("no tip": no prompt, nothing recorded) or a positive integer.
  const tip = params?.tip?.amount ?? 0;
  if (params?.tip !== undefined && (!Number.isInteger(tip) || tip < 0)) {
    throw new Error('cardPayment: tip.amount must be 0 (no tip) or a positive integer (minor units)');
  }
  const order = applyMockPayment(due, 'card', 'stripe_terminal', params?.tip);

  return {
    success: true,
    amount: due,
    tip,
    paymentType: 'terminal',
    reader: 'cloud',
    order,
    timestamp: new Date().toISOString(),
    change: 0,
    cashRounding: 0,
    // A payment for part of the balance leaves the sale open (no order yet), as the host answers it.
    saleFinalized: !!order,
    remainingBalance: order ? 0 : MOCK_CART.remainingBalance ?? 0,
  };
};
