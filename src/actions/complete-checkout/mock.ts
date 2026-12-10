import { MOCK_CHECKOUT, mockPublishEvent } from '../../demo/database';
import { mockGiftCardRefusal } from '../get-gift-card/mock';
import { finishMockCheckout, mockCheckoutGiftCards } from '../start-checkout/mock';
import type { CompleteCheckout, CompleteCheckoutResponse } from './types';

// Places the mock order when the demo gift cards cover it, and publishes `payment-completed` as
// the mock payment fields do, so one confirmation screen serves both ways of paying.
export const mockCompleteCheckout: CompleteCheckout = async (): Promise<CompleteCheckoutResponse> => {
  console.log('[Mock] completeCheckout called');
  const order = MOCK_CHECKOUT.order;
  if (!order) return mockGiftCardRefusal('checkout-not-started', 'Start the checkout before placing the order.');
  if (!mockCheckoutGiftCards().covered) {
    return mockGiftCardRefusal('not-covered', 'Something is still due on this order.');
  }
  finishMockCheckout();
  mockPublishEvent('checkout', 'payment-completed', {
    orderId: order.orderId,
    receiptId: order.receiptId,
    resultCode: 'Authorised',
  });
  return { success: true, orderId: order.orderId, receiptId: order.receiptId, timestamp: new Date().toISOString() };
};
