import { MOCK_CART, MOCK_GIFT_CARDS } from '../../demo/database';
import { mockGiftCardNumber, mockGiftCardRefusal } from '../get-gift-card/mock';
import { mockRedeemPayment } from '../redeem-payment/mock';
import type { RedeemGiftCard, RedeemGiftCardParams, RedeemGiftCardResponse } from './types';

// Same order of checks and the same answers as the host, against the demo cards and cart.
export const mockRedeemGiftCard: RedeemGiftCard = async (
  params?: RedeemGiftCardParams,
): Promise<RedeemGiftCardResponse> => {
  console.log('[Mock] redeemGiftCard called', params);
  const cardNumber = mockGiftCardNumber(params?.cardNumber);
  if (!cardNumber) return mockGiftCardRefusal('invalid-card-number', 'A card number is 1 to 64 characters.');

  const cart = MOCK_CART;
  const lines =
    cart.products.length +
    (cart.customSales?.length ?? 0) +
    (cart.reservations?.length ?? 0) +
    (cart.nonRevenueItems?.length ?? 0);
  if (!lines) return mockGiftCardRefusal('no-cart', 'Cart is empty. Cannot process payment.');

  const due = Math.round(cart.amountToBeCharged ?? cart.total);
  const amount = params?.amount ?? due;
  if (typeof amount !== 'number' || !Number.isInteger(amount) || amount <= 0) {
    return mockGiftCardRefusal(
      'invalid-amount',
      'The amount must be a whole number of minor units, greater than zero.',
    );
  }
  if (amount > due)
    return mockGiftCardRefusal('invalid-amount', `The amount ${amount} exceeds the balance due ${due}.`);

  const card = MOCK_GIFT_CARDS.find((candidate) => candidate.cardNumber === cardNumber);
  if (!card) return mockGiftCardRefusal('not-found', 'No gift card has that number.');
  if (card.status === 'unsold') return mockGiftCardRefusal('card-not-sold', 'This card has not been sold yet.');
  if (card.locked) return mockGiftCardRefusal('card-locked', 'This gift card is locked. Ask the shop to look at it.');
  if (card.balance < amount) {
    return {
      ...mockGiftCardRefusal('insufficient-balance', "The card's balance doesn't cover this amount."),
      balance: card.balance,
    };
  }

  card.balance -= amount;
  const payment = await mockRedeemPayment({
    amount,
    label: params?.label ?? 'Gift card',
    checkoutFulfillmentTarget: params?.checkoutFulfillmentTarget,
  });
  return {
    success: true,
    amount,
    card: { cardNumber: card.cardNumber, balance: card.balance },
    transactionId: `mock-gift-card-transaction-${Date.now()}`,
    offline: false,
    order: payment.order,
    saleFinalized: payment.saleFinalized,
    remainingBalance: payment.remainingBalance,
    timestamp: new Date().toISOString(),
  };
};
