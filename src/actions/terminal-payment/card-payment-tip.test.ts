import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { terminalPayment } from './action';
import { mockTerminalPayment } from './mock';
import { tapToPayPayment } from '../tap-to-pay-payment/action';
import { mockTapToPayPayment } from '../tap-to-pay-payment/mock';
import { MOCK_CART, resetMockCart } from '../../demo/database';

vi.mock('../../client', () => ({
  commandFrameClient: {
    call: vi.fn(),
  },
}));

import { commandFrameClient } from '../../client';

const mockCall = vi.mocked(commandFrameClient).call;

// A tip the flow collected on its own screen, passed with the card payment (FT-396).
describe('terminalPayment and tapToPayPayment actions', () => {
  it('send the tip to the host with the rest of the params', async () => {
    mockCall.mockResolvedValue({ success: true });

    await terminalPayment({ amount: 2550, paymentType: 'Cloud', tip: { amount: 400 } });
    await tapToPayPayment({ amount: 2550, tip: { amount: 400, tipTo: 'user_server' } });

    expect(mockCall).toHaveBeenCalledWith('terminalPayment', {
      amount: 2550,
      paymentType: 'Cloud',
      tip: { amount: 400 },
    });
    expect(mockCall).toHaveBeenCalledWith('tapToPayPayment', {
      amount: 2550,
      tip: { amount: 400, tipTo: 'user_server' },
    });
  });
});

describe.each([
  ['terminalPayment', mockTerminalPayment],
  ['tapToPayPayment', mockTapToPayPayment],
] as const)('%s mock', (name, pay) => {
  beforeEach(() => {
    // The mocks announce the card step with an alert; there is no window under test.
    vi.stubGlobal('window', { alert: vi.fn() });
    resetMockCart();
    MOCK_CART.products = [{ id: 'steak', quantity: 1, price: 2550 } as never];
    MOCK_CART.total = 2550;
    MOCK_CART.amountToBeCharged = 2550;
    MOCK_CART.remainingBalance = 2550;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the tip beside the amount and puts it on the order payment', async () => {
    const response = await pay({ amount: 2550, tip: { amount: 400, tipTo: 'user_server' } });

    expect(response).toMatchObject({ success: true, amount: 2550, tip: 400 });
    const payment = response.order?.paymentMethods?.[0];
    expect(payment?.amount).toBe(2550);
    expect(payment?.tip).toMatchObject({ amount: 400, tipTo: 'user_server' });
  });

  it('reports no tip as 0', async () => {
    const response = await pay({ amount: 2550 });

    expect(response.tip).toBe(0);
  });

  // FC-2047: the flow's own tip row said "None"; the reader must not ask again.
  it('a tip of 0 is "no tip": nothing added, nothing recorded, 0 reported', async () => {
    const response = await pay({ amount: 2550, tip: { amount: 0 } });

    expect(response.tip).toBe(0);
    const payment = response.order?.paymentMethods?.[0];
    expect(payment?.amount).toBe(2550);
    expect(payment?.tip ?? null).toBeNull();
  });

  it('refuses a tip that is not 0 or a positive integer', async () => {
    for (const amount of [-100, 2.5]) {
      await expect(pay({ amount: 2550, tip: { amount } })).rejects.toThrow(
        `${name}: tip.amount must be 0 (no tip) or a positive integer`,
      );
    }
    expect(MOCK_CART.remainingBalance).toBe(2550);
  });
});

// Review (#457): each leg of a split keeps the tip it was paid with, on its own payment — a
// tip on an earlier leg used to be echoed by its command but never reach the order.
describe('split payment tips (mock)', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { alert: vi.fn() });
    resetMockCart();
    MOCK_CART.products = [{ id: 'steak', quantity: 1, price: 6000 } as never];
    MOCK_CART.subtotal = 6000;
    MOCK_CART.total = 6000;
    MOCK_CART.amountToBeCharged = 6000;
    MOCK_CART.remainingBalance = 6000;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('records each leg as its own payment, with its own tip and the host-derived percentage', async () => {
    const first = await mockTerminalPayment({ amount: 2000, tip: { amount: 300, tipTo: 'user_a' } });
    expect(first.order).toBeNull();
    const last = await mockTapToPayPayment({ amount: 4000, tip: { amount: 600 } });

    const payments = last.order?.paymentMethods ?? [];
    expect(payments.map((p) => p.amount)).toEqual([2000, 4000]);
    expect(payments[0]?.tip).toMatchObject({ amount: 300, tipTo: 'user_a', percentage: 0.05 });
    expect(payments[1]?.tip).toMatchObject({ amount: 600, percentage: 0.1 });
  });

  it('starts the next sale with no legs left over', async () => {
    await mockTerminalPayment({ amount: 2000, tip: { amount: 300 } });
    resetMockCart();
    MOCK_CART.total = 1000;
    MOCK_CART.amountToBeCharged = 1000;
    MOCK_CART.remainingBalance = 1000;
    const only = await mockTerminalPayment({ amount: 1000 });
    expect(only.order?.paymentMethods).toHaveLength(1);
  });
});
