import { MOCK_CART, MOCK_CHECKOUT } from '../../demo/database';
import {
  MOCK_ONLINE_NOT_FOUND,
  mockGiftCardNumber,
  mockGiftCardRefusal,
  mockOnlineGiftCard,
  mockPinGiven,
} from '../get-gift-card/mock';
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
 * holds 50.00, PIN `123456`; `GC-2000` holds 12.50, PIN `200020`; `GC-EMPTY` holds nothing, PIN
 * `000000`).
 *
 * Same answers as the published site: the page names a card and its PIN, never an amount, the
 * card is held for its balance or for what is still due, whichever is less, and the mock payment
 * fields are drawn again for the rest. Only a card that has a PIN and has been sold is taken. An
 * unknown number, a wrong or missing PIN and a card not sold yet are all `not-found`, the one
 * answer the real command gives for each of them. A missing PIN is refused first, before the
 * checkout is looked at, as the host refuses it.
 */
export const mockApplyGiftCard: ApplyGiftCard = async (
  params?: ApplyGiftCardParams,
): Promise<ApplyGiftCardResponse> => {
  console.log('[Mock] applyGiftCard called', { ...params, pin: params?.pin ? '(given)' : undefined });
  // The host's order: the number, the bag, then the PIN (none: `not-found` at once, as a wrong one),
  // and only then the checkout and the card.
  const cardNumber = mockGiftCardNumber(params?.cardNumber);
  if (!cardNumber) return mockGiftCardRefusal('invalid-card-number', 'A card number is 1 to 64 characters.');
  if (holdsAnEgiftCard()) {
    return mockGiftCardRefusal('not-allowed-for-order', 'A gift card cannot pay for an order that buys a gift card.');
  }
  if (!mockPinGiven(params?.pin)) return mockGiftCardRefusal('not-found', MOCK_ONLINE_NOT_FOUND);
  if (!MOCK_CHECKOUT.order) {
    return mockGiftCardRefusal('checkout-not-started', 'Start the checkout before using a gift card.');
  }
  const card = mockOnlineGiftCard(cardNumber, params?.pin);
  if (!card) return mockGiftCardRefusal('not-found', MOCK_ONLINE_NOT_FOUND);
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
