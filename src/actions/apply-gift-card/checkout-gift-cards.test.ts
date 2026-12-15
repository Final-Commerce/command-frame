import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MOCK_CART, MOCK_CHECKOUT, MOCK_GIFT_CARDS, mockSubscribeToTopic } from '../../demo/database';
import { mockStartCheckout } from '../start-checkout/mock';
import { mockApplyGiftCard } from './mock';
import { mockRemoveGiftCard } from '../remove-gift-card/mock';
import { mockCompleteCheckout } from '../complete-checkout/mock';
import type { ApplyGiftCardSuccess } from './types';

/** A stand-in for the page: one container, and the elements the mock payment box is built from. */
function fakePage() {
  const clicks: Array<() => void> = [];
  const container = {
    children: [] as { text: string }[],
    replaceChildren() {
      this.children = [];
    },
    appendChild(child: { text: string }) {
      this.children.push(child);
    },
    /** The mock pay button's label, or null when no payment fields are drawn. */
    get payButton(): string | null {
      return this.children[0]?.text ?? null;
    },
  };
  const element = () => {
    const node = {
      text: '',
      textContent: '',
      disabled: false,
      style: { cssText: '' },
      setAttribute: () => undefined,
      addEventListener: (_type: string, handler: () => void) => clicks.push(handler),
      appendChild(child: { textContent: string }) {
        node.text = child.textContent;
      },
    };
    return node;
  };
  vi.stubGlobal('document', {
    querySelector: (selector: string) => (selector === '#card-fields' ? container : null),
    createElement: element,
  });
  return { container, pay: () => clicks[clicks.length - 1]?.() };
}

// The mocks answer the way the published site does, so a checkout page built in preview works there.
describe('paying a mock website order with a gift card', () => {
  const balances = MOCK_GIFT_CARDS.map((card) => card.balance);
  const cart = { ...MOCK_CART, products: [...MOCK_CART.products], nonRevenueItems: [] };
  let page: ReturnType<typeof fakePage>;
  let published: Array<{ type: string; data: Record<string, unknown> }> = [];
  // Subscribed once: the demo bus keeps every subscriber, so one per test would record each event again.
  mockSubscribeToTopic('checkout', (event: { type: string; data: Record<string, unknown> }) => {
    published.push(event);
  });
  const start = () => mockStartCheckout({ container: '#card-fields' });
  /** A demo card's PIN, as the shopper types it. */
  const pinOf = (cardNumber: string) => MOCK_GIFT_CARDS.find((card) => card.cardNumber === cardNumber)?.pin;
  const apply = (cardNumber: string) => mockApplyGiftCard({ cardNumber, pin: pinOf(cardNumber) });
  const applied = async (cardNumber: string) => (await apply(cardNumber)) as ApplyGiftCardSuccess;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    page = fakePage();
    published = [];
    // A bag with one line and 30.00 due.
    MOCK_CART.products = [{ id: 'line-1' } as (typeof MOCK_CART.products)[number]];
    MOCK_CART.total = 3000;
    MOCK_CART.amountToBeCharged = 3000;
  });

  afterEach(() => {
    MOCK_GIFT_CARDS.forEach((card, index) => (card.balance = balances[index]));
    Object.assign(MOCK_CART, cart);
    MOCK_CART.nonRevenueItems = [];
    MOCK_CHECKOUT.order = null;
    MOCK_CHECKOUT.container = null;
    MOCK_CHECKOUT.giftCards = [];
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('needs a started checkout', async () => {
    await expect(apply('GC-1000')).resolves.toMatchObject({
      success: false,
      code: 'checkout-not-started',
    });
    // As the host: a card with no PIN is not-found before the checkout is looked at.
    for (const pin of [undefined, '', '  ']) {
      await expect(mockApplyGiftCard({ cardNumber: 'GC-1000', pin })).resolves.toMatchObject({
        success: false,
        code: 'not-found',
      });
    }
    await expect(mockRemoveGiftCard()).resolves.toMatchObject({ success: false, code: 'checkout-not-started' });
    await expect(mockCompleteCheckout()).resolves.toMatchObject({ success: false, code: 'checkout-not-started' });
  });

  it('holds what the card can cover and draws the payment fields again for the rest', async () => {
    const { order } = await start();
    expect(order).toMatchObject({ serverTotal: 3000, paymentStatus: 'ready' });
    expect(order).not.toHaveProperty('giftCards');
    expect(page.container.payButton).toContain('30.00');

    // GC-2000 holds 12.50, less than the 30.00 due: all of it is held.
    const answer = await applied('GC-2000');
    expect(answer).toMatchObject({
      success: true,
      giftCards: [{ last4: '2000', amount: 1250 }],
      giftCardTotal: 1250,
      amountDue: 1750,
      covered: false,
      paymentStatus: 'ready',
      cardBalance: 0,
    });
    expect(answer.giftCards[0].holdId).toBeTruthy();
    expect(page.container.payButton).toContain('17.50');
    // Held, not spent: the card still shows its balance until the order is placed.
    expect(MOCK_GIFT_CARDS[1].balance).toBe(1250);
  });

  it('covers the order with a card that holds enough, and takes the payment fields away', async () => {
    await start();
    const answer = await applied('GC-1000');
    expect(answer).toMatchObject({
      giftCards: [{ last4: '1000', amount: 3000 }],
      giftCardTotal: 3000,
      amountDue: 0,
      covered: true,
      paymentStatus: 'covered',
      cardBalance: 2000,
    });
    expect(page.container.payButton).toBeNull();
  });

  it('pays with two cards, the second for what the first left', async () => {
    await start();
    await applied('GC-2000');
    const answer = await applied('GC-1000');
    expect(answer.giftCards.map((card) => [card.last4, card.amount])).toEqual([
      ['2000', 1250],
      ['1000', 1750],
    ]);
    expect(answer).toMatchObject({ giftCardTotal: 3000, amountDue: 0, covered: true, cardBalance: 3250 });
  });

  it('refuses what the published site refuses, and changes nothing', async () => {
    await start();
    await expect(mockApplyGiftCard({ cardNumber: '' })).resolves.toMatchObject({ code: 'invalid-card-number' });
    await expect(mockApplyGiftCard({ cardNumber: 'gc-1000', pin: '123456' })).resolves.toMatchObject({
      success: false,
      code: 'not-found',
      reason: 'No gift card matches that number and PIN.',
    });
    await expect(apply('GC-EMPTY')).resolves.toMatchObject({ code: 'empty-card' });
    expect(MOCK_CHECKOUT.giftCards).toEqual([]);

    await applied('GC-2000');
    // The same card again has nothing left to hold.
    await expect(apply('GC-2000')).resolves.toMatchObject({ code: 'empty-card' });
    await applied('GC-1000');
    await expect(apply('GC-1000')).resolves.toMatchObject({ code: 'nothing-due' });
  });

  it('takes no card that has not been sold yet, with the same answer as an unknown one', async () => {
    await start();
    // Even with its PIN: a printed card is used online only once a till has sold it.
    await expect(apply('GC-UNSOLD-25')).resolves.toMatchObject({
      success: false,
      code: 'not-found',
      reason: 'No gift card matches that number and PIN.',
    });
    expect(MOCK_CHECKOUT.giftCards).toHaveLength(0);
  });

  it('takes a card only with its PIN, and says not-found for a missing or wrong one', async () => {
    await start();
    for (const pin of [undefined, '', '654321']) {
      await expect(mockApplyGiftCard({ cardNumber: 'GC-1000', pin })).resolves.toMatchObject({
        success: false,
        code: 'not-found',
        reason: 'No gift card matches that number and PIN.',
      });
    }
    // A card with no PIN is an in-store card: not-found online too.
    MOCK_GIFT_CARDS.push({ cardNumber: 'GC-STORE', balance: 1000 });
    try {
      await expect(mockApplyGiftCard({ cardNumber: 'GC-STORE', pin: '123456' })).resolves.toMatchObject({
        code: 'not-found',
      });
    } finally {
      MOCK_GIFT_CARDS.pop();
    }
    expect(MOCK_CHECKOUT.giftCards).toHaveLength(0);
    // Typed with a space, as a printed PIN often is.
    await expect(mockApplyGiftCard({ cardNumber: 'GC-1000', pin: '123 456' })).resolves.toMatchObject({
      success: true,
    });
  });

  it('takes at most three gift cards on one order', async () => {
    const demoCards = MOCK_GIFT_CARDS.length;
    MOCK_GIFT_CARDS.push(
      { cardNumber: 'GC-A', balance: 100, pin: '1111' },
      { cardNumber: 'GC-B', balance: 100, pin: '2222' },
    );
    try {
      await start();
      for (const cardNumber of ['GC-A', 'GC-B', 'GC-2000']) await applied(cardNumber);
      await expect(apply('GC-1000')).resolves.toMatchObject({ code: 'too-many-cards' });
    } finally {
      MOCK_GIFT_CARDS.splice(demoCards);
    }
  });

  it('does not let a gift card pay for an e-gift card', async () => {
    MOCK_CART.nonRevenueItems = [
      { externalId: 'egift-1', amount: 2500, metadata: { kind: 'egift', recipientEmail: 'a@b.co' } },
    ] as typeof MOCK_CART.nonRevenueItems;
    await start();
    await expect(apply('GC-1000')).resolves.toMatchObject({
      success: false,
      code: 'not-allowed-for-order',
    });
  });

  it('takes one card off by its hold, or all of them, and brings the payment fields back', async () => {
    await start();
    const first = await applied('GC-2000');
    await applied('GC-1000');
    expect(page.container.payButton).toBeNull();

    await expect(mockRemoveGiftCard({ holdId: first.giftCards[0].holdId })).resolves.toMatchObject({
      success: true,
      giftCards: [{ last4: '1000', amount: 1750 }],
      amountDue: 1250,
      covered: false,
      paymentStatus: 'ready',
    });
    expect(page.container.payButton).toContain('12.50');

    await expect(mockRemoveGiftCard()).resolves.toMatchObject({ giftCards: [], giftCardTotal: 0, amountDue: 3000 });
    expect(page.container.payButton).toContain('30.00');
  });

  it('keeps the cards when checkout starts again for the same bag, and takes them off when the bag changed', async () => {
    const first = await start();
    await applied('GC-2000');

    const again = await start();
    expect(again.order).toMatchObject({
      orderId: first.order.orderId,
      receiptId: first.order.receiptId,
      giftCards: [{ last4: '2000', amount: 1250 }],
      amountDue: 1750,
      covered: false,
    });
    expect(again.order).not.toHaveProperty('giftCardsReleased');

    MOCK_CART.total = 4000;
    MOCK_CART.amountToBeCharged = 4000;
    const changed = await start();
    expect(changed.order).toMatchObject({
      orderId: first.order.orderId,
      serverTotal: 4000,
      giftCards: [],
      giftCardTotal: 0,
      amountDue: 4000,
      covered: false,
      giftCardsReleased: true,
      paymentStatus: 'ready',
    });
    expect(published.filter((event) => event.type === 'checkout-started').slice(-1)[0]?.data).toMatchObject({
      giftCardsReleased: true,
    });
  });

  it('places a covered order: the cards are charged and payment-completed is published', async () => {
    const { order } = await start();
    await applied('GC-1000');

    await expect(mockCompleteCheckout()).resolves.toMatchObject({
      success: true,
      orderId: order.orderId,
      receiptId: order.receiptId,
    });
    expect(MOCK_GIFT_CARDS[0].balance).toBe(2000);
    expect(published[published.length - 1]).toMatchObject({
      type: 'payment-completed',
      data: { orderId: order.orderId, receiptId: order.receiptId, resultCode: 'Authorised' },
    });
    // The checkout is over: the next one is a new order.
    await expect(mockCompleteCheckout()).resolves.toMatchObject({ code: 'checkout-not-started' });
    expect((await start()).order.orderId).toBeTruthy();
  });

  it('does not place an order with something still due', async () => {
    await start();
    await applied('GC-2000');
    await expect(mockCompleteCheckout()).resolves.toMatchObject({ success: false, code: 'not-covered' });
    expect(MOCK_GIFT_CARDS[1].balance).toBe(1250);
  });

  it('charges the held part when the rest is paid in the mock payment fields', async () => {
    await start();
    await applied('GC-2000');
    page.pay();
    expect(MOCK_GIFT_CARDS[1].balance).toBe(0);
    expect(published[published.length - 1]).toMatchObject({ type: 'payment-completed' });
    expect(MOCK_CHECKOUT.order).toBeNull();
  });
});
