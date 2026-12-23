import { MOCK_CHECKOUT } from '../../demo/database';
import { mockGiftCardRefusal } from '../get-gift-card/mock';
import { mockCheckoutGiftCards, renderMockPaymentFields } from '../start-checkout/mock';
import type { RemoveGiftCard, RemoveGiftCardParams, RemoveGiftCardResponse } from './types';

// Takes the demo card off the mock order and draws the mock payment fields again for what is due.
export const mockRemoveGiftCard: RemoveGiftCard = async (
  params?: RemoveGiftCardParams,
): Promise<RemoveGiftCardResponse> => {
  console.log('[Mock] removeGiftCard called', params);
  if (!MOCK_CHECKOUT.order) {
    return mockGiftCardRefusal('checkout-not-started', 'Start the checkout before using a gift card.');
  }
  const holdId = typeof params?.holdId === 'string' && params.holdId ? params.holdId : null;
  MOCK_CHECKOUT.giftCards = holdId ? MOCK_CHECKOUT.giftCards.filter((held) => held.holdId !== holdId) : [];
  renderMockPaymentFields();
  return { success: true, ...mockCheckoutGiftCards(), timestamp: new Date().toISOString() };
};
