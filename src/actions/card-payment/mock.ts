import { applyMockPayment, assertMockPaymentNotDeclined, MOCK_CART } from '../../demo/database';
import { CardPayment, CardPaymentParams, CardPaymentResponse } from './types';

export const mockCardPayment: CardPayment = async (params?: CardPaymentParams): Promise<CardPaymentResponse> => {
  console.log('[Mock] cardPayment called', params);

  // The demo station has a cloud terminal and nothing else, so that is what gets picked.
  assertMockPaymentNotDeclined('terminal', true);

  window.alert('Demo: Processing card payment on the cloud terminal...\n(Please tap, insert, or swipe card)');

  const due = params?.amount ?? MOCK_CART.amountToBeCharged ?? MOCK_CART.total;
  const order = applyMockPayment(due, 'card', 'stripe_terminal');

  return {
    success: true,
    amount: due,
    paymentType: 'terminal',
    reader: 'cloud',
    order,
    timestamp: new Date().toISOString(),
    change: 0,
    cashRounding: 0,
    saleFinalized: true,
    remainingBalance: 0,
  };
};
