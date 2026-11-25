import { MOCK_GIFT_CARDS } from '../../demo/database';
import type {
  GetGiftCard,
  GetGiftCardParams,
  GetGiftCardResponse,
  GiftCardRefusal,
  GiftCardRefusalCode,
} from './types';

const CARD_NUMBER_MAX_LENGTH = 64;

/** The card number as the host matches it: trimmed, otherwise as typed. Null when it cannot be one. */
export function mockGiftCardNumber(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const cardNumber = value.trim();
  return cardNumber && cardNumber.length <= CARD_NUMBER_MAX_LENGTH ? cardNumber : null;
}

export function mockGiftCardRefusal(code: GiftCardRefusalCode, reason: string): GiftCardRefusal {
  return { success: false, code, reason, timestamp: new Date().toISOString() };
}

// Same answers as the host, from the demo cards.
export const mockGetGiftCard: GetGiftCard = async (params?: GetGiftCardParams): Promise<GetGiftCardResponse> => {
  console.log('[Mock] getGiftCard called', params);
  const cardNumber = mockGiftCardNumber(params?.cardNumber);
  if (!cardNumber) return mockGiftCardRefusal('invalid-card-number', 'A card number is 1 to 64 characters.');
  const card = MOCK_GIFT_CARDS.find((candidate) => candidate.cardNumber === cardNumber);
  if (!card) return mockGiftCardRefusal('not-found', 'No gift card has that number.');
  return {
    success: true,
    card: { cardNumber: card.cardNumber, balance: card.balance },
    offline: false,
    timestamp: new Date().toISOString(),
  };
};
