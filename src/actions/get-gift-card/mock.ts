import { isSameGiftCardNumber, normalizeGiftCardNumber } from '@final-commerce/common';
import { MOCK_CHECKOUT, MOCK_GIFT_CARDS } from '../../demo/database';
import type {
  GetGiftCard,
  GetGiftCardParams,
  GetGiftCardResponse,
  GiftCardRefusal,
  GiftCardRefusalCode,
} from './types';

/**
 * The card number as the host matches it (`normalizeGiftCardNumber`): without spaces or hyphens,
 * otherwise as typed. Null when it cannot be one.
 */
export function mockGiftCardNumber(value: unknown): string | null {
  return normalizeGiftCardNumber(value);
}

/** The demo card with that number, however either is written with spaces or hyphens. */
export function findMockGiftCard(cardNumber: string | null | undefined): (typeof MOCK_GIFT_CARDS)[number] | undefined {
  return cardNumber
    ? MOCK_GIFT_CARDS.find((candidate) => isSameGiftCardNumber(candidate.cardNumber, cardNumber))
    : undefined;
}

export function mockGiftCardRefusal(code: GiftCardRefusalCode, reason: string): GiftCardRefusal {
  return { success: false, code, reason, timestamp: new Date().toISOString() };
}

/** A PIN as the host compares it: spaces and hyphens dropped, upper-cased. */
const pinKey = (value: unknown): string => (typeof value === 'string' ? value.replace(/[\s-]/g, '').toUpperCase() : '');

/**
 * The demo card a website may use: found by its number AND its PIN, and sold. Null for anything
 * else, which a website is told as the one `not-found` (never which part was wrong).
 */
export function mockOnlineGiftCard(cardNumber: string, pin: unknown): (typeof MOCK_GIFT_CARDS)[number] | null {
  const card = findMockGiftCard(cardNumber);
  if (!card || card.status === 'unsold' || card.locked || !card.pin || !pinKey(pin)) return null;
  return pinKey(card.pin) === pinKey(pin) ? card : null;
}

export const MOCK_ONLINE_NOT_FOUND = 'No gift card matches that number and PIN.';

/** Was a PIN given? The host's test: a string with something in it once trimmed. */
export const mockPinGiven = (pin: unknown): boolean => typeof pin === 'string' && pin.trim() !== '';

/**
 * Same answers as the host, from the demo cards. A mock cannot tell a till from a website, so it
 * answers the website way when the call sends a PIN (a till never does; an empty one is no PIN, as
 * the host reads it) or a website checkout has been started: the card is found only with its PIN,
 * and only once sold.
 */
export const mockGetGiftCard: GetGiftCard = async (params?: GetGiftCardParams): Promise<GetGiftCardResponse> => {
  console.log('[Mock] getGiftCard called', { ...params, pin: params?.pin ? '(given)' : undefined });
  const cardNumber = mockGiftCardNumber(params?.cardNumber);
  if (!cardNumber) return mockGiftCardRefusal('invalid-card-number', 'A card number is 1 to 64 characters.');
  if (mockPinGiven(params?.pin) || MOCK_CHECKOUT.order) {
    const online = mockOnlineGiftCard(cardNumber, params?.pin);
    if (!online) return mockGiftCardRefusal('not-found', MOCK_ONLINE_NOT_FOUND);
    return {
      success: true,
      card: { cardNumber, balance: online.balance, status: 'active' },
      offline: false,
      timestamp: new Date().toISOString(),
    };
  }
  const card = findMockGiftCard(cardNumber);
  if (!card) return mockGiftCardRefusal('not-found', 'No gift card has that number.');
  return {
    success: true,
    card: {
      cardNumber: card.cardNumber,
      balance: card.balance,
      status: card.status ?? 'active',
      ...(card.faceValue ? { faceValue: card.faceValue } : {}),
      ...(card.locked ? { locked: true } : {}),
    },
    offline: false,
    timestamp: new Date().toISOString(),
  };
};
