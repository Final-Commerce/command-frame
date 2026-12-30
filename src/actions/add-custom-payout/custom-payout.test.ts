import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyMockPayment,
  MOCK_CART,
  MOCK_CASH_ENTRIES,
  MOCK_GIFT_CARDS,
  MOCK_ORDERS,
  mockCashBalance,
  mockRecordCashEntry,
  resetMockCart,
} from '../../demo/database';
import { mockAddCustomSale } from '../add-custom-sale/mock';
import { mockAddCartDiscount } from '../add-cart-discount/mock';
import { mockAddGiftCardLoad } from '../add-gift-card-load/mock';
import { mockCashPayment } from '../cash-payment/mock';
import { mockPayOutCash } from '../pay-out-cash/mock';
import { mockRedeemGiftCard } from '../redeem-gift-card/mock';
import { mockRemoveNonRevenueItem } from '../remove-non-revenue-item/mock';
import { mockEditCustomPayout } from '../edit-custom-payout/mock';
import { mockReversePayout } from '../reverse-payout/mock';
import { mockAddCustomPayout } from './mock';

const lottery = (price: number) => mockAddCustomPayout({ label: 'Lottery payout', price, reference: '0123' });
const buy = (price: number) => mockAddCustomSale({ name: 'Snacks', price, quantity: 1 } as never);

describe('custom payouts in the preview', () => {
  beforeEach(() => {
    resetMockCart();
    MOCK_CASH_ENTRIES.length = 0;
    MOCK_ORDERS.length = 0;
  });

  it('comes off the bill, and the rest is paid as usual', async () => {
    await buy(4000);
    expect(await lottery(1500)).toMatchObject({ payoutTotal: 1500, cartTotal: 2500 });
    expect(MOCK_CART).toMatchObject({ total: 2500, amountToBeCharged: 2500, subtotal: 4000 });

    const paid = await mockCashPayment({ amount: 2500 });
    expect(paid.order?.summary).toMatchObject({ total: 2500, payoutTotal: 1500, totalBeforePayout: 4000 });
    expect(paid.order?.nonRevenueItems).toMatchObject([{ type: 'customer-payout', amount: -1500, reference: '0123' }]);
  });

  it('completes with no money moving when both are equal', async () => {
    await buy(1500);
    await lottery(1500);
    expect(await mockCashPayment({ amount: 0 })).toMatchObject({ success: true, saleFinalized: true });
    expect(MOCK_CASH_ENTRIES).toHaveLength(0);
  });

  it('pays the difference in rounded cash and takes it off the drawer', async () => {
    const before = mockCashBalance();
    await buy(500);
    await lottery(1502);
    expect(MOCK_CART).toMatchObject({ total: -1002, amountToBeCharged: 0, remainingBalance: 0 });

    const paid = await mockPayOutCash();
    expect(paid).toMatchObject({ amountOwed: 1002, cashPaid: 1000, cashRounding: -2, balance: before - 1000 });
    const [tender] = paid.order!.paymentMethods;
    expect(tender.amount - (tender.cashRounding ?? 0)).toBe(-1002);
    expect(MOCK_CASH_ENTRIES).toMatchObject([{ type: 'customer-payout', amount: 1000 }]);
  });

  it('refuses every other way to pay a cart that owes the customer', async () => {
    await lottery(1500);
    expect((await mockCashPayment({ amount: 0 })).success).toBe(false);
    expect(() => applyMockPayment(0, 'card')).toThrow('CASH_OWED_TO_CUSTOMER');
  });

  it('refuses a payout the drawer cannot cover, and one there is no need for', async () => {
    await expect(mockPayOutCash()).rejects.toThrow('NOTHING_TO_PAY_OUT');
    mockRecordCashEntry('withdrawal', mockCashBalance() - 500);
    await lottery(1500);
    await expect(mockPayOutCash()).rejects.toThrow('NOT_ENOUGH_CASH');
    expect(MOCK_CART.total).toBe(-1500);
  });

  it('pays one ticket once: refused twice in the cart, and again after it was paid', async () => {
    const { externalId } = await lottery(1500);
    await expect(lottery(1500)).rejects.toThrow('PAYOUT_ALREADY_PAID: 0123 is already on this order');
    await mockEditCustomPayout({ externalId, price: 1600 });
    expect(MOCK_CART.payoutTotal).toBe(1600);
    await mockPayOutCash();

    await expect(lottery(1500)).rejects.toThrow(/PAYOUT_ALREADY_PAID: 0123 was already paid out on order /);
    const other = await mockAddCustomPayout({ label: 'Lottery payout', price: 500, reference: '0124' });
    await expect(mockEditCustomPayout({ externalId: other.externalId, reference: ' 0123 ' })).rejects.toThrow(
      'PAYOUT_ALREADY_PAID',
    );
    expect(MOCK_CART.payoutTotal).toBe(500);
  });

  it('takes a wrong payout back once, beside the right one on the same ticket', async () => {
    await lottery(5000);
    const { order } = await mockPayOutCash();
    const payout = { orderId: order!._id, externalId: order!.nonRevenueItems![0].externalId };

    await expect(mockReversePayout({ ...payout, externalId: 'nope' })).rejects.toThrow('INVALID_PAYOUT');
    expect(await mockReversePayout(payout)).toMatchObject({ amount: 5000, payoutTotal: -5000, cartTotal: 5000 });
    await expect(mockReversePayout(payout)).rejects.toThrow('PAYOUT_ALREADY_REVERSED');
    const line = MOCK_CART.nonRevenueItems![0];
    expect(line).toMatchObject({ label: 'Lottery payout', amount: 5000, reversedPayoutId: payout.externalId });
    await expect(mockEditCustomPayout({ externalId: line.externalId, price: 1 })).rejects.toThrow('INVALID_PAYOUT');

    expect(await lottery(1500)).toMatchObject({ payoutTotal: -3500, cartTotal: 3500 });
    const paid = await mockCashPayment({ amount: 3500 });
    expect(paid.order?.summary).toMatchObject({ total: 3500, payoutTotal: -3500, totalBeforePayout: 0 });

    await expect(mockReversePayout(payout)).rejects.toThrow('PAYOUT_ALREADY_REVERSED');
    await expect(lottery(1500)).rejects.toThrow('PAYOUT_ALREADY_PAID');
  });

  it('takes a payout on a gift card back from that card only', async () => {
    const card = MOCK_GIFT_CARDS.find((c) => c.status !== 'unsold' && !c.locked && c.balance >= 1500)!;
    await lottery(1500);
    await mockAddGiftCardLoad({ cardNumber: card.cardNumber, amount: 1500 });
    const { order } = await mockCashPayment({ amount: 0 });
    const onCard = [{ giftCardNumber: 'GC1000', amount: 1500 }];

    const back = { orderId: order!._id, externalId: order!.nonRevenueItems![0].externalId };
    expect(await mockReversePayout(back)).toMatchObject({ cartTotal: 1500, giftCards: onCard });
    expect(MOCK_CART.nonRevenueItems![0]).toMatchObject({ reversedGiftCards: onCard });
    await buy(500);
    await expect(mockCashPayment({ amount: 501 })).rejects.toThrow('REVERSAL_NEEDS_GIFT_CARD: 15.00');
    // The goods can be paid any way.
    expect(await mockCashPayment({ amount: 500 })).toMatchObject({ saleFinalized: false, remainingBalance: 1500 });
    expect(await mockRedeemGiftCard({ cardNumber: 'ANOTHER' })).toMatchObject({ code: 'reversal-needs-gift-card' });
    expect(await mockRedeemGiftCard({ cardNumber: card.cardNumber })).toMatchObject({
      success: true,
      saleFinalized: true,
      order: { summary: { total: 2000, payoutTotal: -1500 } },
    });
  });

  it('refuses a negative, fractional or missing amount, no name and a wrong quantity', async () => {
    for (const price of [-5, 0, 1.5, undefined as never])
      await expect(lottery(price)).rejects.toThrow('INVALID_PAYOUT');
    await expect(mockAddCustomPayout({ label: ' ', price: 5 })).rejects.toThrow('INVALID_PAYOUT');
    for (const quantity of [0, 1.5]) {
      await expect(mockAddCustomPayout({ label: 'Bottle return', price: 10, quantity })).rejects.toThrow(
        'INVALID_PAYOUT',
      );
    }
    expect(MOCK_CART.nonRevenueItems ?? []).toHaveLength(0);
  });

  it('pays the amount for each one, and a changed quantity changes the line in its place', async () => {
    const bottles = await mockAddCustomPayout({ label: 'Bottle return', price: 10, quantity: 24 });
    expect(bottles).toMatchObject({ price: 10, quantity: 24, payoutTotal: 240, cartTotal: -240 });
    await lottery(1000);

    expect(await mockEditCustomPayout({ externalId: bottles.externalId, quantity: 30 })).toMatchObject({
      label: 'Bottle return',
      price: 10,
      payoutTotal: 1300,
      cartTotal: -1300,
    });
    expect(MOCK_CART.nonRevenueItems).toMatchObject([
      { label: 'Bottle return', amount: -300, quantity: 30 },
      { label: 'Lottery payout', amount: -1000, quantity: 1, reference: '0123' },
    ]);
    await expect(mockEditCustomPayout({ externalId: 'nope', quantity: 2 })).rejects.toThrow('INVALID_PAYOUT');
  });

  it('survives a cart discount and can be taken off again', async () => {
    await buy(4000);
    const { externalId } = await lottery(1500);
    await mockAddCartDiscount({ amount: 50, isPercent: true, label: 'Half' } as never);
    expect(MOCK_CART.total).toBe(500);
    await mockRemoveNonRevenueItem({ externalId });
    expect(MOCK_CART).toMatchObject({ total: 2000, payoutTotal: 0, amountToBeCharged: 2000 });
  });
});
