import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MOCK_CART, MOCK_GIFT_CARDS, MOCK_GIFT_CARD_SETTINGS } from '../../demo/database';
import { mockGetGiftCard } from '../get-gift-card/mock';
import { mockRedeemGiftCard } from './mock';
import { mockAddGiftCardLoad } from '../add-gift-card-load/mock';
import { mockAddEgiftCard } from '../add-egift-card/mock';
import { mockGetGiftCardSettings } from '../get-gift-card-settings/mock';
import { mockProcessPartialRefund } from '../process-partial-refund/mock';
import { mockRedeemRefund } from '../redeem-refund/mock';

// The mocks answer the way the host does, so a flow built against them handles the real register.
describe('gift-card mocks', () => {
  const balances = MOCK_GIFT_CARDS.map((card) => card.balance);
  const cart = { ...MOCK_CART, products: [...MOCK_CART.products], nonRevenueItems: [] };

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    // A cart with one line and 30.00 due.
    MOCK_CART.products = [{ id: 'line-1', price: 3000, quantity: 1 } as (typeof MOCK_CART.products)[number]];
    MOCK_CART.total = 3000;
    MOCK_CART.amountToBeCharged = 3000;
    MOCK_CART.remainingBalance = 3000;
  });

  afterEach(() => {
    MOCK_GIFT_CARDS.forEach((card, index) => (card.balance = balances[index]));
    Object.assign(MOCK_CART, cart);
    // A fresh list each time: the mock adds to whatever list the cart holds.
    MOCK_CART.nonRevenueItems = [];
    vi.restoreAllMocks();
  });

  describe('getGiftCard', () => {
    it('answers with the balance, matching the trimmed number', async () => {
      await expect(mockGetGiftCard({ cardNumber: '  GC-1000 ' })).resolves.toMatchObject({
        success: true,
        card: { cardNumber: 'GC-1000', balance: 5000 },
      });
    });

    it('finds the card however its number is written with spaces or hyphens, as the host does', async () => {
      for (const cardNumber of ['GC1000', 'GC 1000', 'G-C-1000']) {
        await expect(mockGetGiftCard({ cardNumber })).resolves.toMatchObject({
          success: true,
          card: { balance: 5000 },
        });
      }
      await expect(mockGetGiftCard({ cardNumber: 'gc1000' })).resolves.toMatchObject({ code: 'not-found' });
    });

    it('an empty card is a card with a zero balance, not "not found"', async () => {
      await expect(mockGetGiftCard({ cardNumber: 'GC-EMPTY' })).resolves.toMatchObject({
        success: true,
        card: { balance: 0 },
      });
    });

    it('says not-found for an unknown number, never a zero balance', async () => {
      const answer = await mockGetGiftCard({ cardNumber: 'gc-1000' });
      expect(answer).toMatchObject({ success: false, code: 'not-found' });
      expect(answer).not.toHaveProperty('card');
    });

    it('on a website (a PIN is sent) finds a sold card only with its PIN, and never an unsold one', async () => {
      await expect(mockGetGiftCard({ cardNumber: 'GC-1000', pin: '123-456' })).resolves.toEqual({
        success: true,
        card: { cardNumber: 'GC1000', balance: 5000, status: 'active' },
        offline: false,
        timestamp: expect.any(String),
      });
      for (const [cardNumber, pin] of [
        ['GC-1000', '000000'],
        ['GC-UNSOLD-25', '252525'],
        ['GC-UNSOLD', '1234'],
        ['GC-NONE', '123456'],
      ]) {
        const answer = await mockGetGiftCard({ cardNumber, pin });
        expect(answer).toMatchObject({
          success: false,
          code: 'not-found',
          reason: 'No gift card matches that number and PIN.',
        });
      }
    });

    it('an empty or blank PIN is no PIN, as the host reads it: the till answers', async () => {
      for (const pin of ['', '   ']) {
        await expect(mockGetGiftCard({ cardNumber: 'GC-1000', pin })).resolves.toMatchObject({
          success: true,
          card: { cardNumber: 'GC-1000', balance: 5000 },
        });
      }
    });

    it('refuses what cannot be a card number', async () => {
      for (const cardNumber of ['', '   ', 'x'.repeat(65), JSON.parse('1000'), undefined]) {
        await expect(mockGetGiftCard({ cardNumber })).resolves.toMatchObject({
          success: false,
          code: 'invalid-card-number',
        });
      }
      await expect(mockGetGiftCard()).resolves.toMatchObject({ success: false, code: 'invalid-card-number' });
    });
  });

  describe('redeemGiftCard', () => {
    it('pays the amount due when no amount is given, and takes it from the card', async () => {
      const answer = await mockRedeemGiftCard({ cardNumber: 'GC-1000' });
      expect(answer).toMatchObject({
        success: true,
        amount: 3000,
        card: { cardNumber: 'GC-1000', balance: 2000 },
        saleFinalized: true,
        remainingBalance: 0,
      });
      expect(MOCK_GIFT_CARDS[0].balance).toBe(2000);
    });

    it('takes a smaller amount as a partial payment', async () => {
      await expect(mockRedeemGiftCard({ cardNumber: 'GC-2000', amount: 1000 })).resolves.toMatchObject({
        success: true,
        amount: 1000,
        card: { balance: 250 },
      });
    });

    it('refuses with the balance when the card holds less, and leaves the card alone', async () => {
      const answer = await mockRedeemGiftCard({ cardNumber: 'GC-2000' });
      expect(answer).toMatchObject({ success: false, code: 'insufficient-balance', balance: 1250 });
      expect(MOCK_GIFT_CARDS[1].balance).toBe(1250);
    });

    it('refuses an amount above what is due, zero, negative or not whole', async () => {
      for (const amount of [3001, 0, -5, 10.5, JSON.parse('"1000"')]) {
        await expect(mockRedeemGiftCard({ cardNumber: 'GC-1000', amount })).resolves.toMatchObject({
          success: false,
          code: 'invalid-amount',
        });
      }
      expect(MOCK_GIFT_CARDS[0].balance).toBe(5000);
    });

    it('refuses an unknown card, a bad number and an empty cart', async () => {
      await expect(mockRedeemGiftCard({ cardNumber: 'NOPE' })).resolves.toMatchObject({ code: 'not-found' });
      await expect(mockRedeemGiftCard({ cardNumber: ' ' })).resolves.toMatchObject({ code: 'invalid-card-number' });
      MOCK_CART.products = [];
      await expect(mockRedeemGiftCard({ cardNumber: 'GC-1000' })).resolves.toMatchObject({
        success: false,
        code: 'no-cart',
      });
    });
  });

  describe('addGiftCardLoad', () => {
    it('adds a line naming the card to the cart and credits nothing', async () => {
      const answer = await mockAddGiftCardLoad({ cardNumber: ' GC-NEW ', amount: 5000 });
      expect(answer).toMatchObject({ success: true, cardNumber: 'GCNEW', amount: 5000, label: 'Gift card GCNEW' });
      expect(MOCK_CART.nonRevenueItems).toEqual([
        expect.objectContaining({ amount: 5000, giftCardNumber: 'GCNEW', label: 'Gift card GCNEW' }),
      ]);
      expect(MOCK_CART.total).toBe(8000);
      // The card does not exist until the paid order reaches the server.
      await expect(mockGetGiftCard({ cardNumber: 'GC-NEW' })).resolves.toMatchObject({ code: 'not-found' });
    });

    it('refuses a second line for the same card, a bad number and a bad amount', async () => {
      await mockAddGiftCardLoad({ cardNumber: 'GC-1000', amount: 2500, label: 'Top up' });
      await expect(mockAddGiftCardLoad({ cardNumber: 'GC-1000', amount: 1000 })).resolves.toMatchObject({
        success: false,
        code: 'already-in-cart',
      });
      await expect(mockAddGiftCardLoad({ cardNumber: '  ', amount: 1000 })).resolves.toMatchObject({
        code: 'invalid-card-number',
      });
      for (const amount of [0, -100, 12.5, 1_000_000_001, JSON.parse('"5000"')]) {
        await expect(mockAddGiftCardLoad({ cardNumber: 'GC-2000', amount })).resolves.toMatchObject({
          success: false,
          code: 'invalid-amount',
        });
      }
      expect(MOCK_CART.nonRevenueItems).toHaveLength(1);
    });

    it('refuses a reload that would take the card over the maximum, with its balance, as the host does', async () => {
      // GC-1000 holds 5000; the demo maximum is 1_000_000.
      await expect(mockAddGiftCardLoad({ cardNumber: 'GC-1000', amount: 995_001 })).resolves.toMatchObject({
        success: false,
        code: 'invalid-amount',
        balance: 5000,
      });
      await expect(mockAddGiftCardLoad({ cardNumber: 'GC-1000', amount: 995_000 })).resolves.toMatchObject({
        success: true,
      });
    });
  });

  describe('addEgiftCard', () => {
    it('adds a line that says who the card is for, with no card number', async () => {
      const answer = await mockAddEgiftCard({
        amount: 5000,
        recipientEmail: ' Jo@Example.com ',
        recipientName: ' Jo ',
        message: 'Happy birthday',
      });
      expect(answer).toMatchObject({
        success: true,
        amount: 5000,
        recipientEmail: 'jo@example.com',
        label: 'E-gift card for Jo',
      });
      const line = MOCK_CART.nonRevenueItems?.slice(-1)[0] as { metadata?: unknown; giftCardNumber?: string };
      expect(line.metadata).toEqual({
        kind: 'egift',
        recipientEmail: 'jo@example.com',
        recipientName: 'Jo',
        message: 'Happy birthday',
      });
      expect(line.giftCardNumber).toBeUndefined();
      expect(MOCK_CART.total).toBe(8000);
    });

    it('labels the line with the email when there is no name, and takes several lines on one cart', async () => {
      await expect(mockAddEgiftCard({ amount: 2500, recipientEmail: 'a@b.co' })).resolves.toMatchObject({
        label: 'E-gift card for a@b.co',
      });
      await expect(mockAddEgiftCard({ amount: 2500, recipientEmail: 'a@b.co' })).resolves.toMatchObject({
        success: true,
      });
    });

    it('refuses an amount or an email it cannot use', async () => {
      for (const amount of [0, -5, 12.5, 1_000_001, undefined as unknown as number]) {
        await expect(mockAddEgiftCard({ amount, recipientEmail: 'a@b.co' })).resolves.toMatchObject({
          success: false,
          code: 'invalid-amount',
        });
      }
      for (const recipientEmail of ['', 'jo', 'jo@example', 'a@b.co, c@d.co']) {
        await expect(mockAddEgiftCard({ amount: 2500, recipientEmail })).resolves.toMatchObject({
          success: false,
          code: 'invalid-recipient-email',
        });
      }
    });

    it("is held to the company's preset amounts like a physical card", async () => {
      MOCK_GIFT_CARD_SETTINGS.allowCustomAmount = false;
      try {
        await expect(mockAddEgiftCard({ amount: 1234, recipientEmail: 'a@b.co' })).resolves.toMatchObject({
          success: false,
          code: 'invalid-amount',
        });
        await expect(mockAddEgiftCard({ amount: 2500, recipientEmail: 'a@b.co' })).resolves.toMatchObject({
          success: true,
        });
      } finally {
        MOCK_GIFT_CARD_SETTINGS.allowCustomAmount = true;
      }
    });
  });

  describe('getGiftCardSettings', () => {
    it("answers the demo company's presets, whether an amount may be typed, and the most a card takes", async () => {
      await expect(mockGetGiftCardSettings()).resolves.toMatchObject({
        success: true,
        presetAmounts: [2500, 5000, 10000],
        allowCustomAmount: true,
        maxAmount: 1_000_000,
      });
    });

    it('is what addGiftCardLoad holds an amount to', async () => {
      MOCK_GIFT_CARD_SETTINGS.allowCustomAmount = false;
      try {
        await expect(mockAddGiftCardLoad({ cardNumber: 'GC-P1', amount: 1234 })).resolves.toMatchObject({
          success: false,
          code: 'invalid-amount',
        });
        await expect(mockAddGiftCardLoad({ cardNumber: 'GC-P1', amount: 2500 })).resolves.toMatchObject({
          success: true,
        });
      } finally {
        MOCK_GIFT_CARD_SETTINGS.allowCustomAmount = true;
      }
    });
  });

  // Printed cards a shop imported from its supplier's list: live once a till sells one.
  describe('a card not sold yet', () => {
    it('getGiftCard says so, with the printed value when it has one; a live card is active', async () => {
      await expect(mockGetGiftCard({ cardNumber: 'GC-UNSOLD-25' })).resolves.toEqual({
        success: true,
        card: { cardNumber: 'GC-UNSOLD-25', balance: 0, status: 'unsold', faceValue: 2500 },
        offline: false,
        timestamp: expect.any(String),
      });
      const open = await mockGetGiftCard({ cardNumber: 'GC-UNSOLD' });
      expect(open).toMatchObject({ success: true, card: { status: 'unsold', balance: 0 } });
      expect((open as { card: object }).card).not.toHaveProperty('faceValue');
      await expect(mockGetGiftCard({ cardNumber: 'GC-1000' })).resolves.toMatchObject({
        card: { status: 'active' },
      });
    });

    it('redeemGiftCard refuses it with card-not-sold and takes nothing', async () => {
      const answer = await mockRedeemGiftCard({ cardNumber: 'GC-UNSOLD', amount: 100 });
      expect(answer).toMatchObject({ success: false, code: 'card-not-sold' });
      expect(MOCK_CART.amountToBeCharged).toBe(3000);
    });

    it('addGiftCardLoad sells a printed card for its value only, presets or not', async () => {
      await expect(mockAddGiftCardLoad({ cardNumber: 'GC-UNSOLD-25', amount: 5000 })).resolves.toMatchObject({
        success: false,
        code: 'amount-not-face-value',
        faceValue: 2500,
      });
      expect(MOCK_CART.nonRevenueItems).toHaveLength(0);
      MOCK_GIFT_CARD_SETTINGS.presetAmounts = [5000];
      MOCK_GIFT_CARD_SETTINGS.allowCustomAmount = false;
      try {
        await expect(mockAddGiftCardLoad({ cardNumber: 'GC-UNSOLD-25', amount: 2500 })).resolves.toMatchObject({
          success: true,
          amount: 2500,
        });
      } finally {
        MOCK_GIFT_CARD_SETTINGS.presetAmounts = [2500, 5000, 10000];
        MOCK_GIFT_CARD_SETTINGS.allowCustomAmount = true;
      }
    });

    it('addGiftCardLoad sells an open card like a new one: the sale rules, any amount they allow', async () => {
      MOCK_GIFT_CARD_SETTINGS.allowCustomAmount = false;
      try {
        await expect(mockAddGiftCardLoad({ cardNumber: 'GC-UNSOLD', amount: 1234 })).resolves.toMatchObject({
          code: 'invalid-amount',
        });
        await expect(mockAddGiftCardLoad({ cardNumber: 'GC-UNSOLD', amount: 10000 })).resolves.toMatchObject({
          success: true,
        });
      } finally {
        MOCK_GIFT_CARD_SETTINGS.allowCustomAmount = true;
      }
    });
  });

  describe('refunds onto a gift card', () => {
    const NOT_SOLD = "card-not-sold: This card has not been sold yet, so a refund can't go onto it.";

    it('processPartialRefund refuses the printed card not sold yet, named by the refund or by a leg', async () => {
      await expect(
        mockProcessPartialRefund({ openUI: false, giftCard: { referenceId: ' GC-UNSOLD-25 ' } }),
      ).rejects.toThrow(NOT_SOLD);
      await expect(
        mockProcessPartialRefund({
          openUI: false,
          legs: [{ transactionId: 'tx-1', amount: 500, giftCard: { referenceId: 'GC-UNSOLD-25' } }],
        }),
      ).rejects.toThrow(NOT_SOLD);
    });

    it('processPartialRefund lets an open card not sold yet, a live card and a new number take it', async () => {
      for (const referenceId of ['GC-UNSOLD', 'GC-1000', 'GC-NEW']) {
        await expect(mockProcessPartialRefund({ openUI: false, giftCard: { referenceId } })).resolves.toMatchObject({
          success: true,
        });
      }
    });

    it('redeemRefund puts no cash or card money on a gift card, but still on an extension card or store credit', async () => {
      await expect(mockRedeemRefund({ amount: 100, referenceId: 'GC-1000' })).rejects.toThrow(
        /^refund\.giftCardFromOtherTender: /,
      );
      await expect(
        mockRedeemRefund({ amount: 100, referenceId: 'EXT-1', extensionId: 'my-gift-cards' }),
      ).resolves.toMatchObject({ success: true });
      await expect(
        mockRedeemRefund({ amount: 100, referenceId: 'SC-1', processor: 'storeCredit' }),
      ).resolves.toMatchObject({ success: true });
    });
  });
});

describe('a card the shop locked', () => {
  const cart = { ...MOCK_CART, products: [...MOCK_CART.products], nonRevenueItems: [] };
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    MOCK_CART.products = [{ id: 'line-1', price: 3000, quantity: 1 } as (typeof MOCK_CART.products)[number]];
    MOCK_CART.total = 3000;
    MOCK_CART.amountToBeCharged = 3000;
    MOCK_CART.remainingBalance = 3000;
  });
  afterEach(() => {
    Object.assign(MOCK_CART, cart);
    MOCK_CART.nonRevenueItems = [];
    vi.restoreAllMocks();
  });

  it('is found at the till with locked: true and its balance, and refused for spending and loading', async () => {
    await expect(mockGetGiftCard({ cardNumber: 'GC-LOCKED' })).resolves.toMatchObject({
      success: true,
      card: { cardNumber: 'GC-LOCKED', balance: 2000, status: 'active', locked: true },
    });
    await expect(mockRedeemGiftCard({ cardNumber: 'GC-LOCKED', amount: 100 })).resolves.toMatchObject({
      success: false,
      code: 'card-locked',
    });
    await expect(mockAddGiftCardLoad({ cardNumber: 'GC-LOCKED', amount: 2500 })).resolves.toMatchObject({
      success: false,
      code: 'card-locked',
    });
  });

  it('is not found on a website, even with its PIN', async () => {
    await expect(mockGetGiftCard({ cardNumber: 'GC-LOCKED', pin: '424242' })).resolves.toMatchObject({
      success: false,
      code: 'not-found',
    });
  });
});
