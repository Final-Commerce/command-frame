import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mockTerminalPayment } from './mock';
import { mockTapToPayPayment } from '../tap-to-pay-payment/mock';
import { mockCardPayment } from '../card-payment/mock';
import { MOCK_CART, mockPaymentOutcome, resetMockCart } from '../../demo/database';

// A split: each card mock answers a part of the balance as the host does — the sale stays open, with what is left.
describe.each([
  ['terminalPayment', mockTerminalPayment],
  ['tapToPayPayment', mockTapToPayPayment],
  ['cardPayment', mockCardPayment],
] as const)('%s mock, paying part of the balance', (_name, pay) => {
  beforeEach(() => {
    // The mocks announce the card step with an alert; there is no window under test.
    vi.stubGlobal('window', { alert: vi.fn() });
    resetMockCart();
    MOCK_CART.products = [{ id: 'steak', quantity: 1, price: 4740 } as never];
    MOCK_CART.total = 4740;
    MOCK_CART.amountToBeCharged = 4740;
    MOCK_CART.remainingBalance = 4740;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('leaves the sale open with the rest to pay, then finalizes on the last part', async () => {
    const first = await pay({ amount: 1000 });

    expect(first).toMatchObject({
      success: true,
      amount: 1000,
      order: null,
      saleFinalized: false,
      remainingBalance: 3740,
    });

    // No amount: the mock charges what is left.
    const last = await pay();

    expect(last).toMatchObject({ success: true, amount: 3740, saleFinalized: true, remainingBalance: 0 });
    expect(last.order).not.toBeNull();
  });

  it('finalizes a payment for the whole balance at once', async () => {
    const whole = await pay({ amount: 4740 });

    expect(whole).toMatchObject({ success: true, saleFinalized: true, remainingBalance: 0 });
    expect(whole.order).not.toBeNull();
  });
});

// The one rule the payment mocks answer by.
describe('mockPaymentOutcome', () => {
  beforeEach(() => {
    resetMockCart();
  });

  it('finalizes with nothing left when the payment produced the order', () => {
    MOCK_CART.remainingBalance = 3740; // the cart of the NEXT sale says nothing about this one
    expect(mockPaymentOutcome('cashPayment', { _id: 'order_1' } as never)).toEqual({
      saleFinalized: true,
      remainingBalance: 0,
    });
  });

  it('leaves the sale open with what the cart still owes when there is no order yet', () => {
    MOCK_CART.remainingBalance = 3740;
    expect(mockPaymentOutcome('cashPayment', null)).toEqual({ saleFinalized: false, remainingBalance: 3740 });
  });

  it('throws when no order came back and nothing is left to pay, naming the command', () => {
    MOCK_CART.remainingBalance = 0;
    expect(() => mockPaymentOutcome('terminalPayment', null)).toThrow(
      'terminalPayment: the payment left nothing to pay but produced no order',
    );
    MOCK_CART.remainingBalance = undefined as never;
    expect(() => mockPaymentOutcome('cardPayment', null)).toThrow(/cardPayment: .*produced no order/);
  });
});
