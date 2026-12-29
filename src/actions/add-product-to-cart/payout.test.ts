import { beforeEach, describe, expect, it } from 'vitest';
import { MOCK_CART, MOCK_PRODUCTS, resetMockCart } from '../../demo/database';
import type { CFProduct } from '../../CommonTypes';
import { mockAddProductToCart } from './mock';

// A payout product is a normal product with `payout` set; the demo catalog has none, so one is added for the test.
const payoutProduct = (name: string, price: number, payout: CFProduct['payout']): CFProduct => {
  const base = MOCK_PRODUCTS[0] as unknown as CFProduct;
  const id = `payout-${name}`;
  return {
    ...base,
    _id: id,
    name,
    payout,
    composite: null,
    variants: [{ ...base.variants[0], _id: `${id}-v`, price }],
  };
};
const bottles = payoutProduct('Bottle return', 10, {});
const lottery = payoutProduct('Lottery payout', 0, { askAmount: true, askReference: true });

describe('a payout product in the preview', () => {
  beforeEach(() => {
    resetMockCart();
    for (const product of [bottles, lottery]) {
      if (!MOCK_PRODUCTS.some((candidate) => candidate._id === product._id)) MOCK_PRODUCTS.push(product as never);
    }
  });

  it('pays its price for each one, as a payout line and never a product line', async () => {
    const added = await mockAddProductToCart({ variantId: bottles.variants[0]._id, quantity: 24 });
    expect(added).toMatchObject({
      success: true,
      quantity: 24,
      payout: { unitAmount: 10, quantity: 24, amount: 240, payoutTotal: 240, cartTotal: -240 },
    });
    expect(added.internalId).toBe(added.payout?.externalId);
    expect(MOCK_CART.products).toHaveLength(0);
    expect(MOCK_CART.nonRevenueItems).toMatchObject([
      { type: 'customer-payout', label: 'Bottle return', amount: -240, quantity: 24, productId: bottles._id },
    ]);
  });

  it('counts the same fixed-price payout on one line', async () => {
    await mockAddProductToCart({ variantId: bottles.variants[0]._id });
    const again = await mockAddProductToCart({ variantId: bottles.variants[0]._id, quantity: 5 });
    expect(again.payout).toMatchObject({ quantity: 6, amount: 60, payoutTotal: 60 });
    expect(MOCK_CART.nonRevenueItems).toHaveLength(1);
  });

  it('takes the amount and the ticket number from the call, one line per ticket', async () => {
    const variantId = lottery.variants[0]._id;
    await mockAddProductToCart({ variantId, payout: { amount: 1000, reference: ' 0412 7781 ' } });
    await mockAddProductToCart({ variantId, payout: { amount: 500, reference: '0398 2214' } });
    expect(MOCK_CART.nonRevenueItems).toMatchObject([
      { amount: -1000, reference: '0412 7781', quantity: 1 },
      { amount: -500, reference: '0398 2214', quantity: 1 },
    ]);
    expect(MOCK_CART.payoutTotal).toBe(1500);
  });

  it('says what is missing, having no screen to ask on', async () => {
    const variantId = lottery.variants[0]._id;
    expect(await mockAddProductToCart({ variantId })).toMatchObject({
      success: false,
      reason: 'PAYOUT_DETAILS_REQUIRED: Lottery payout needs payout.amount and payout.reference',
    });
    expect(await mockAddProductToCart({ variantId, payout: { amount: 1000 } })).toMatchObject({
      success: false,
      reason: 'PAYOUT_DETAILS_REQUIRED: Lottery payout needs payout.reference',
    });
    expect(MOCK_CART.nonRevenueItems ?? []).toHaveLength(0);
  });

  it('refuses a fractional count, a discount, and more than the limit', async () => {
    const variantId = bottles.variants[0]._id;
    expect((await mockAddProductToCart({ variantId, quantity: 1.5 })).reason).toMatch(/^INVALID_PAYOUT: quantity/);
    expect(
      (await mockAddProductToCart({ variantId, discounts: [{ amount: 1, isPercent: false, label: 'x' }] })).reason,
    ).toMatch(/^INVALID_PAYOUT: Bottle return is a payout/);
    const prize = await mockAddProductToCart({
      variantId: lottery.variants[0]._id,
      payout: { amount: 60001, reference: '1' },
    });
    expect(prize).toMatchObject({ success: false });
    expect(prize.reason).toMatch(/^PAYOUT_LIMIT_EXCEEDED/);
    expect(MOCK_CART.nonRevenueItems ?? []).toHaveLength(0);
  });
});
