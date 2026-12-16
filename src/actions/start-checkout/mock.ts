import { StartCheckout, StartCheckoutOrder, StartCheckoutParams, StartCheckoutResponse } from './types';
import type { CheckoutGiftCards } from '../apply-gift-card/types';
import { MOCK_CART, MOCK_CHECKOUT, MOCK_COMPANY, MOCK_GIFT_CARDS, mockPublishEvent } from '../../demo/database';
import { mockLoyaltyAtCheckout } from '../../demo/loyalty';

/**
 * How the mock order is paid: the demo gift cards held against it and what is left for the card
 * form. The same shape `applyGiftCard` and `removeGiftCard` answer with.
 */
export function mockCheckoutGiftCards(): CheckoutGiftCards {
  const serverTotal = MOCK_CHECKOUT.order?.serverTotal ?? 0;
  const giftCards = MOCK_CHECKOUT.giftCards.map(({ holdId, last4, amount }) => ({ holdId, last4, amount }));
  const giftCardTotal = giftCards.reduce((sum, card) => sum + card.amount, 0);
  const amountDue = Math.max(0, serverTotal - giftCardTotal);
  const covered = giftCards.length > 0 && amountDue === 0;
  return { giftCards, giftCardTotal, amountDue, covered, paymentStatus: covered ? 'covered' : 'ready' };
}

/**
 * The mock order is placed: what was held is taken from the demo cards, and the checkout is over.
 * A new `startCheckout` makes a new order.
 */
export function finishMockCheckout(): void {
  for (const held of MOCK_CHECKOUT.giftCards) {
    const card = MOCK_GIFT_CARDS.find((candidate) => candidate.cardNumber === held.cardNumber);
    if (card) card.balance -= held.amount;
  }
  MOCK_CHECKOUT.order = null;
  MOCK_CHECKOUT.giftCards = [];
}

/**
 * Draw the mock payment fields for what is left to pay. Called again whenever a gift card goes on
 * or comes off, as the real payment fields are made again for the new amount.
 *
 * The mounted box is deliberately labelled as a mock. The real command mounts the provider's
 * hosted card fields (iframes owned by the payment provider); nothing here takes a card number,
 * and the placeholder must never look like it does. Its button publishes `payment-completed` so a
 * flow's subscriber, the only way the outcome ever arrives, can be exercised in preview.
 *
 * When gift cards cover the order there are no fields, as on the published site: the page shows
 * its own "Place order" button, which calls `completeCheckout`.
 */
export function renderMockPaymentFields(): void {
  const order = MOCK_CHECKOUT.order;
  const container =
    typeof document === 'undefined' || !MOCK_CHECKOUT.container
      ? null
      : document.querySelector(MOCK_CHECKOUT.container);
  if (!order || !container) return;

  const { amountDue, covered } = mockCheckoutGiftCards();
  container.replaceChildren();
  if (covered) return;

  const box = document.createElement('div');
  box.setAttribute('data-mock-checkout', 'true');
  box.style.cssText =
    'border:1px dashed #9aa;border-radius:8px;padding:16px;font:14px system-ui,sans-serif;text-align:center;color:#334';
  const label = document.createElement('div');
  label.textContent = 'Mock payment fields — the published site shows the real hosted card fields here.';
  label.style.cssText = 'margin-bottom:12px;opacity:.75';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = `Simulate paying ${(amountDue / 100).toFixed(2)} ${order.currency}`;
  button.style.cssText =
    'padding:10px 16px;border:0;border-radius:6px;background:#111;color:#fff;font-size:14px;cursor:pointer';
  button.addEventListener('click', () => {
    button.disabled = true;
    finishMockCheckout();
    // `Authorised` is what the real provider reports for a successful card
    // entry. It is NOT settlement — see the checkout topic docs.
    mockPublishEvent('checkout', 'payment-completed', {
      orderId: order.orderId,
      receiptId: order.receiptId,
      resultCode: 'Authorised',
    });
  });
  box.appendChild(label);
  box.appendChild(button);
  container.appendChild(box);
}

/**
 * Standalone mock of the storefront checkout.
 *
 * It mirrors the REFUSALS of the real command (empty cart,
 * container not on the page) in the same order, because those are what a
 * builder actually hits first — a mock that accepted anything would let a
 * checkout screen look finished and fail on the published site.
 *
 * Like the real command it keeps ONE order for the visit: calling it again after the bag changed
 * re-prices that order. Gift cards put on the order with `applyGiftCard` stay on it while the
 * total is the same; when the total changed they are taken off and the answer says so
 * (`giftCardsReleased`), as the server does.
 */
export const mockStartCheckout: StartCheckout = async (params: StartCheckoutParams): Promise<StartCheckoutResponse> => {
  console.log('[Mock] startCheckout called', params);

  if (!params) throw new Error('Params required');
  // No email check: contact is optional now, because checkout starts on arrival.
  // Refusing here would make "start on arrival" fail in PREVIEW while working on
  // the published site, which is the worst way for this to be wrong.
  if (!params.container || typeof params.container !== 'string') {
    throw new Error(
      'startCheckout: container must be a CSS selector string (e.g. "#card-fields") — a DOM element cannot cross the command boundary',
    );
  }

  const lineCount = (MOCK_CART.products?.length ?? 0) + (MOCK_CART.customSales?.length ?? 0);
  if (!lineCount) {
    throw new Error('startCheckout: cannot check out an empty cart');
  }

  // Resolved BEFORE the order is "created", exactly as the real command does:
  // finding out the selector is wrong after an order exists would leave an
  // unpaid order behind for a typo that cost nothing to catch first.
  const container = typeof document === 'undefined' ? null : document.querySelector(params.container);
  if (!container) {
    throw new Error(`startCheckout: checkout container "${params.container}" was not found on the page`);
  }

  // A reward or coupon Engage no longer holds is refused before any order exists, like the server's
  // 409: it comes off the bag and the shopper stays there to see the new total (website mode only).
  const loyaltyChanged = mockLoyaltyAtCheckout();
  if (loyaltyChanged) throw new Error(loyaltyChanged);

  const serverTotal = Math.round(MOCK_CART.amountToBeCharged || MOCK_CART.total);
  const currency = (MOCK_COMPANY.settings as { currency?: string } | undefined)?.currency ?? 'USD';
  const suffix = String(Date.now()).slice(-6);
  const previous = MOCK_CHECKOUT.order;
  // The bag changed under gift cards that were held for the old total: they come off.
  const giftCardsReleased = !!previous && previous.serverTotal !== serverTotal && MOCK_CHECKOUT.giftCards.length > 0;
  if (giftCardsReleased) MOCK_CHECKOUT.giftCards = [];
  MOCK_CHECKOUT.order = {
    orderId: previous?.orderId ?? `mock-order-${suffix}`,
    receiptId: previous?.receiptId ?? `ON-001-${suffix}`,
    serverTotal,
    currency,
  };
  MOCK_CHECKOUT.container = params.container;

  const payment = mockCheckoutGiftCards();
  const order: StartCheckoutOrder = {
    ...MOCK_CHECKOUT.order,
    paymentStatus: payment.paymentStatus,
    orderPassword: `mock-pw-${suffix}`,
    // Only once a gift card has been on the order, so a checkout that never saw one reads as before.
    ...(payment.giftCards.length || giftCardsReleased
      ? {
          giftCards: payment.giftCards,
          giftCardTotal: payment.giftCardTotal,
          amountDue: payment.amountDue,
          covered: payment.covered,
          ...(giftCardsReleased ? { giftCardsReleased } : {}),
        }
      : {}),
  };

  mockPublishEvent('checkout', 'checkout-started', { ...order });
  renderMockPaymentFields();

  return {
    success: true,
    timestamp: new Date().toISOString(),
    order,
  };
};
