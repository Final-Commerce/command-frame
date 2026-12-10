import { buildEgiftLineMetadata } from '@final-commerce/common';
import { MOCK_CART, MOCK_GIFT_CARD_SETTINGS } from '../../demo/database';
import { mockGiftCardRefusal } from '../get-gift-card/mock';
import type { AddEgiftCard, AddEgiftCardParams, AddEgiftCardResponse } from './types';

// Same checks and answers as the host: the line goes on the demo cart; no card is made and no email is sent.
export const mockAddEgiftCard: AddEgiftCard = async (params?: AddEgiftCardParams): Promise<AddEgiftCardResponse> => {
  console.log('[Mock] addEgiftCard called', params);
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
  if (!MOCK_GIFT_CARD_SETTINGS.allowCustomAmount && !MOCK_GIFT_CARD_SETTINGS.presetAmounts.includes(amount)) {
    return mockGiftCardRefusal('invalid-amount', 'Gift cards are sold for the preset amounts only.');
  }
  const metadata = buildEgiftLineMetadata({
    recipientEmail: params?.recipientEmail,
    recipientName: params?.recipientName,
    senderName: params?.senderName,
    message: params?.message,
  });
  if (!metadata) return mockGiftCardRefusal('invalid-recipient-email', 'That email address does not look right.');

  const externalId = `mock-egift-card-line-${Date.now()}`;
  const label = params?.label?.trim() || `E-gift card for ${metadata.recipientName ?? metadata.recipientEmail}`;
  const lines = (MOCK_CART.nonRevenueItems ??= []);
  lines.push({ externalId, amount, label, metadata } as (typeof lines)[number]);
  MOCK_CART.total += amount;
  MOCK_CART.amountToBeCharged = (MOCK_CART.amountToBeCharged ?? 0) + amount;
  return {
    success: true,
    externalId,
    amount,
    recipientEmail: metadata.recipientEmail,
    label,
    timestamp: new Date().toISOString(),
  };
};
