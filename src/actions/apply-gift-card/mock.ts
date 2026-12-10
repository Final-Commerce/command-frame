import { MOCK_CART, MOCK_CHECKOUT, MOCK_GIFT_CARDS } from '../../demo/database';
import { mockGiftCardNumber, mockGiftCardRefusal } from '../get-gift-card/mock';
import { mockCheckoutGiftCards, renderMockPaymentFields } from '../start-checkout/mock';
import type { ApplyGiftCard, ApplyGiftCardParams, ApplyGiftCardResponse } from './types';

/** The most gift cards one order can be paid with. */
const MOCK_GIFT_CARDS_PER_ORDER = 3;

const holdsAnEgiftCard = (): boolean =>
  (MOCK_CART.nonRevenueItems ?? []).some(
    (line) => (line as { metadata?: { kind?: unknown } }).metadata?.kind === 'egift',
  );

/**
 * Standalone mock of paying a website order with a gift card, against the demo cards (`GC-1000`
 * holds 50.00, `GC-2000` holds 12.50, `GC-EMPTY` holds nothing).
 *
 * Same answers as the published site: the page names a card and never an amount, the card is held
 * for its balance or for what is still due, whichever is less, and the mock payment fields are
 * drawn again for the rest. The demo cards have no PIN, so `pin` is ignored; an unknown number is
 * `not-found`, the one answer the real command gives for a wrong number and a wrong PIN alike.
 */
export const mockApplyGiftCard: ApplyGiftCard = async (
  params?: ApplyGiftCardParams,
): Promise<ApplyGiftCardResponse> => {
  console.log('[Mock] applyGiftCard called', { ...params, pin: params?.pin ? '(given)' : undefined });
  const cardNumber = mockGiftCardNumber(params?.cardNumber);
  if (!cardNumber) return mockGiftCardRefusal('invalid-card-number', 'A card number is 1 to 64 characters.');
  if (!MOCK_CHECKOUT.order) {
    return mockGiftCardRefusal('checkout-not-started', 'Start the checkout before using a gift card.');
  }
  if (holdsAnEgiftCard()) {
    return mockGiftCardRefusal('not-allowed-for-order', 'A gift card cannot pay for an order that buys a gift card.');
  }
  const card = MOCK_GIFT_CARDS.find((candidate) => candidate.cardNumber === cardNumber);
  if (!card) return mockGiftCardRefusal('not-found', 'No gift card matches that number and PIN.');
  if (MOCK_CHECKOUT.giftCards.length >= MOCK_GIFT_CARDS_PER_ORDER) {
    return mockGiftCardRefusal('too-many-cards', 'This order already has the most gift cards it can be paid with.');
  }
  const { amountDue } = mockCheckoutGiftCards();
  if (amountDue <= 0) return mockGiftCardRefusal('nothing-due', 'There is nothing left to pay on this order.');
  const alreadyHeld = MOCK_CHECKOUT.giftCards
    .filter((held) => held.cardNumber === card.cardNumber)
    .reduce((sum, held) => sum + held.amount, 0);
  const available = card.balance - alreadyHeld;
  if (available <= 0) return mockGiftCardRefusal('empty-card', 'That gift card has nothing left on it.');

  const amount = Math.min(available, amountDue);
  MOCK_CHECKOUT.giftCards.push({
    holdId: `mock-hold-${Date.now()}-${MOCK_CHECKOUT.giftCards.length + 1}`,
    cardNumber: card.cardNumber,
    last4: card.cardNumber.slice(-4),
    amount,
  });
  renderMockPaymentFields();
  return {
    success: true,
    ...mockCheckoutGiftCards(),
    cardBalance: available - amount,
    timestamp: new Date().toISOString(),
  };
};
