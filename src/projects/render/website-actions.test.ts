import { describe, expect, it } from 'vitest';
import { WEBSITE_ACTIONS, WEBSITE_ONLY_ACTIONS } from './website-actions';
import type { GiftCardRefusalCode } from '../../actions/get-gift-card/types';
import type { GetGiftCardSettingsResponse } from '../../actions/get-gift-card-settings/types';

const website: readonly string[] = WEBSITE_ACTIONS;
const websiteOnly: readonly string[] = WEBSITE_ONLY_ACTIONS;

describe('the website contract', () => {
  it('names each command once', () => {
    expect(new Set(website).size).toBe(website.length);
    expect(new Set(websiteOnly).size).toBe(websiteOnly.length);
  });

  it('lists every website-only command as a website command', () => {
    for (const action of websiteOnly) expect(website).toContain(action);
  });

  // A shopper buys an e-gift card for someone; the till sells them too, so none of the three is website-only.
  it('lets a shopper put an e-gift card in the bag and take it out again', () => {
    for (const action of ['getGiftCardSettings', 'addEgiftCard', 'removeNonRevenueItem']) {
      expect(website).toContain(action);
      expect(websiteOnly).not.toContain(action);
    }
  });

  // The till has the command too, so it is not website-only.
  it('lets a shopper ask what a gift card holds', () => {
    expect(website).toContain('getGiftCard');
    expect(websiteOnly).not.toContain('getGiftCard');
  });

  // Paying a website order with a gift card exists only on a website: the till spends one with `redeemGiftCard`.
  it('lets a shopper pay an online order with a gift card, on a website only', () => {
    for (const action of ['applyGiftCard', 'removeGiftCard', 'completeCheckout']) {
      expect(website).toContain(action);
      expect(websiteOnly).toContain(action);
    }
  });

  // Spending a card through the till's pay command and loading one by its number stay on the till.
  it('keeps the till ways of spending and loading a gift card off a website', () => {
    for (const action of ['redeemGiftCard', 'addGiftCardLoad', 'addNonRevenueItem']) {
      expect(website).not.toContain(action);
    }
  });

  // Money given to a customer comes out of the till's drawer.
  it('keeps customer payouts off a website', () => {
    for (const action of ['addCustomPayout', 'editCustomPayout', 'reversePayout', 'payOutCash'])
      expect(website).not.toContain(action);
  });
});

describe('the e-gift types a website flow reads', () => {
  it('has a refusal for an order that already holds the most e-gift cards', () => {
    const code: GiftCardRefusalCode = 'too-many-in-cart';
    expect(code).toBe('too-many-in-cart');
  });

  it('answers the per-order limit beside the amounts, and a till may leave it out', () => {
    const till: GetGiftCardSettingsResponse = {
      success: true,
      presetAmounts: [2500],
      allowCustomAmount: true,
      maxAmount: 1_000_000,
      timestamp: '2026-12-08T00:00:00.000Z',
    };
    const site: GetGiftCardSettingsResponse = { ...till, maxAmount: 50_000, maxPerOrder: 5 };
    expect(till.maxPerOrder).toBeUndefined();
    expect(site.maxPerOrder).toBe(5);
  });
});
