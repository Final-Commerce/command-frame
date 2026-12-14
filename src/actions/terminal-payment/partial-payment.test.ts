import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { mockTerminalPayment } from './mock';
import { mockTapToPayPayment } from '../tap-to-pay-payment/mock';
import { mockCardPayment } from '../card-payment/mock';
import { MOCK_CART, resetMockCart } from '../../demo/database';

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

    expect(first).toMatchObject({ success: true, amount: 1000, order: null, saleFinalized: false, remainingBalance: 3740 });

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
