import { describe, it, expect, vi, beforeEach } from 'vitest';
import { cashPayment } from './action';
import { mockCashPayment } from './mock';
import { MOCK_CART, resetMockCart } from '../../demo/database';

vi.mock('../../client', () => ({
  commandFrameClient: {
    call: vi.fn(),
  },
}));

import { commandFrameClient } from '../../client';

const mockCall = vi.mocked(commandFrameClient).call;

describe('cashPayment action', () => {
  it('sends the tip to the host with the rest of the params', async () => {
    mockCall.mockResolvedValue({ success: true });

    await cashPayment({ amount: 4740, tenderedAmount: 6000, tip: { amount: 1260 } });

    expect(mockCall).toHaveBeenCalledWith('cashPayment', {
      amount: 4740,
      tenderedAmount: 6000,
      tip: { amount: 1260 },
    });
  });
});

describe('cashPayment mock', () => {
  beforeEach(() => {
    resetMockCart();
    MOCK_CART.products = [{ id: 'steak', quantity: 1, price: 4740 } as never];
    MOCK_CART.total = 4740;
    MOCK_CART.amountToBeCharged = 4740;
    MOCK_CART.remainingBalance = 4740;
  });

  it('takes part of the balance and leaves the sale open for the rest, as the host does', async () => {
    const first = await mockCashPayment({ amount: 1000, tenderedAmount: 2000 });

    expect(first).toMatchObject({
      success: true,
      amount: 1000,
      change: 1000,
      order: null,
      saleFinalized: false,
      remainingBalance: 3740,
    });

    const last = await mockCashPayment({ amount: 3740, tenderedAmount: 3740 });

    expect(last).toMatchObject({ success: true, saleFinalized: true, remainingBalance: 0 });
    expect(last.order).not.toBeNull();
  });

  it('reports no tip as 0 and leaves the change alone', async () => {
    const response = await mockCashPayment({ amount: 4740, tenderedAmount: 6000 });

    expect(response).toMatchObject({ success: true, amount: 4740, tip: 0, change: 1260 });
  });

  it('keeps the change: the tip is on top of the amount and nothing comes back', async () => {
    const response = await mockCashPayment({ amount: 4740, tenderedAmount: 6000, tip: { amount: 1260 } });

    expect(response).toMatchObject({ success: true, amount: 4740, tip: 1260, change: 0 });
  });

  it('gives back what is left after the amount and the tip', async () => {
    const response = await mockCashPayment({ amount: 4740, tenderedAmount: 6000, tip: { amount: 760 } });

    expect(response).toMatchObject({ amount: 4740, tip: 760, change: 500 });
  });

  it('puts the tip beside the amount on the order payment, owned by the named user', async () => {
    const response = await mockCashPayment({ amount: 4740, tip: { amount: 500, tipTo: 'user_server' } });

    const payment = response.order?.paymentMethods?.[0];
    expect(payment?.amount).toBe(4740);
    expect(payment?.tip).toMatchObject({ amount: 500, tipTo: 'user_server' });
  });

  it('refuses a tender that covers the amount but not the tip', async () => {
    const response = await mockCashPayment({ amount: 4740, tenderedAmount: 5000, tip: { amount: 500 } });

    expect(response).toMatchObject({ success: false, tip: 0, order: null });
    expect(MOCK_CART.remainingBalance).toBe(4740);
  });

  it('a tip of 0 is "no tip" (FC-2047)', async () => {
    const response = await mockCashPayment({ amount: 4740, tip: { amount: 0 } });

    expect(response).toMatchObject({ success: true, tip: 0 });
  });

  it('refuses a tip that is not 0 or a positive integer', async () => {
    for (const amount of [-100, 2.5]) {
      const response = await mockCashPayment({ amount: 4740, tip: { amount } });

      expect(response.success).toBe(false);
    }
    expect(MOCK_CART.remainingBalance).toBe(4740);
  });
});
