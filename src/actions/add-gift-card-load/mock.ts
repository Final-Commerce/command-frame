import { isSameGiftCardNumber } from '@final-commerce/common';
import { MOCK_CART, MOCK_GIFT_CARD_SETTINGS } from '../../demo/database';
import { findMockGiftCard, mockGiftCardNumber, mockGiftCardRefusal } from '../get-gift-card/mock';
import type { AddGiftCardLoad, AddGiftCardLoadParams, AddGiftCardLoadResponse } from './types';

// Same checks and answers as the host: the line goes on the demo cart and nothing is credited.
export const mockAddGiftCardLoad: AddGiftCardLoad = async (
  params?: AddGiftCardLoadParams,
): Promise<AddGiftCardLoadResponse> => {
  console.log('[Mock] addGiftCardLoad called', params);
  const cardNumber = mockGiftCardNumber(params?.cardNumber);
  if (!cardNumber) return mockGiftCardRefusal('invalid-card-number', 'A card number is 1 to 64 characters.');
  const amount = params?.amount;
  if (
    typeof amount !== 'number' ||
    !Number.isInteger(amount) ||
    amount <= 0 ||
    amount > MOCK_GIFT_CARD_SETTINGS.maxAmount
  ) {
    return mockGiftCardRefusal(
      'invalid-amount',
      'The amount must be a whole number of minor units, greater than zero.',
    );
  }
  // A printed card not sold yet goes for the value on it, whatever the presets are.
  const card = findMockGiftCard(cardNumber);
  if (card?.locked) return mockGiftCardRefusal('card-locked', 'This gift card is locked. Ask the shop to look at it.');
  const faceValue = card?.status === 'unsold' ? card.faceValue : undefined;
  if (faceValue) {
    if (amount !== faceValue) {
      return {
        ...mockGiftCardRefusal('amount-not-face-value', `This card is sold for its printed value, ${faceValue}.`),
        faceValue,
      };
    }
  } else if (!MOCK_GIFT_CARD_SETTINGS.allowCustomAmount && !MOCK_GIFT_CARD_SETTINGS.presetAmounts.includes(amount)) {
    return mockGiftCardRefusal('invalid-amount', 'Gift cards are sold for the preset amounts only.');
  }
  // A reload may not take the card over the limit, as the host refuses it; a card with no copy here is empty.
  const balance = Math.max(0, card?.balance ?? 0);
  if (balance + amount > MOCK_GIFT_CARD_SETTINGS.maxAmount) {
    return {
      ...mockGiftCardRefusal(
        'invalid-amount',
        `A card can hold up to ${MOCK_GIFT_CARD_SETTINGS.maxAmount}; this one holds ${balance}.`,
      ),
      balance,
    };
  }
  const lines = (MOCK_CART.nonRevenueItems ??= []);
  if (lines.some((line) => isSameGiftCardNumber((line as { giftCardNumber?: string }).giftCardNumber, cardNumber))) {
    return mockGiftCardRefusal('already-in-cart', 'This card is already on the cart. Remove that line to change it.');
  }

  const externalId = `mock-gift-card-line-${Date.now()}`;
  const label = params?.label?.trim() || `Gift card ${cardNumber}`;
  lines.push({ externalId, amount, label, giftCardNumber: cardNumber } as (typeof lines)[number]);
  MOCK_CART.total += amount;
  MOCK_CART.amountToBeCharged = (MOCK_CART.amountToBeCharged ?? 0) + amount;
  return { success: true, externalId, cardNumber, amount, label, timestamp: new Date().toISOString() };
};
