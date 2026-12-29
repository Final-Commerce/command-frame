import {
  CUSTOMER_PAYOUT_LABEL_MAX_LENGTH,
  CUSTOMER_PAYOUT_MAX_PER_ORDER,
  CUSTOMER_PAYOUT_REFERENCE_MAX_LENGTH,
  isCustomerPayout,
  NonRevenueItemType,
} from '@final-commerce/common';
import { MOCK_CART, mockPublishEvent, mockSettleCartTotal } from '../../demo/database';
import type { CFProduct } from '../../CommonTypes';
import type { AddProductToCartParams, AddProductToCartResponse } from './types';

/**
 * A payout product never becomes a product line: it makes a customer-payout line. The same checks as the host, in the
 * same words — except that the host can ask the cashier for a missing amount or reference in its own pop-up, and the
 * mock has no screen to ask on.
 */
export function mockAddPayoutProduct(
  product: CFProduct,
  variant: CFProduct['variants'][number],
  params: AddProductToCartParams | undefined,
  quantity: number,
): AddProductToCartResponse {
  const refuse = (reason: string): AddProductToCartResponse => ({
    success: false,
    reason,
    productId: product._id,
    variantId: variant._id,
    internalId: '',
    name: product.name,
    quantity: 0,
    rows: [],
    modifiersTotal: 0,
    timestamp: new Date().toISOString(),
  });
  const settings = product.payout ?? {};

  if (
    params?.discounts?.length ||
    params?.fees?.length ||
    params?.modifiers?.length ||
    params?.composite?.length ||
    params?.notes?.length
  ) {
    return refuse(
      `INVALID_PAYOUT: ${product.name} is a payout: it takes no discounts, fees, modifiers, picks or notes`,
    );
  }
  if (!Number.isSafeInteger(quantity)) return refuse('INVALID_PAYOUT: quantity must be a whole number above 0');

  const reference = params?.payout?.reference?.trim() || undefined;
  const missing = [
    ...(settings.askAmount && params?.payout?.amount === undefined ? ['amount'] : []),
    ...(settings.askReference && !reference ? ['reference'] : []),
  ];
  if (missing.length) {
    return refuse(`PAYOUT_DETAILS_REQUIRED: ${product.name} needs payout.${missing.join(' and payout.')}`);
  }

  const unitAmount = settings.askAmount ? Number(params?.payout?.amount) : Math.round(Number(variant.price));
  if (!Number.isSafeInteger(unitAmount) || unitAmount <= 0) {
    return refuse(
      settings.askAmount
        ? 'INVALID_PAYOUT: payout.amount must be a whole number of minor units above 0'
        : `INVALID_PAYOUT: ${product.name} has no payout amount set`,
    );
  }
  if (reference && reference.length > CUSTOMER_PAYOUT_REFERENCE_MAX_LENGTH) {
    return refuse(`INVALID_PAYOUT: reference is at most ${CUSTOMER_PAYOUT_REFERENCE_MAX_LENGTH} characters`);
  }

  const amount = unitAmount * quantity;
  const payoutTotal = (MOCK_CART.payoutTotal ?? 0) + amount;
  if (payoutTotal > CUSTOMER_PAYOUT_MAX_PER_ORDER * 100) {
    return refuse(
      `PAYOUT_LIMIT_EXCEEDED: payouts on one order cannot be more than $${CUSTOMER_PAYOUT_MAX_PER_ORDER.toFixed(2)}`,
    );
  }

  if (!MOCK_CART.nonRevenueItems) MOCK_CART.nonRevenueItems = [];
  const lines = MOCK_CART.nonRevenueItems;
  // A fixed-price payout with no reference is counted on one line: 24 taps of Bottle return is one line of 24.
  let line = reference
    ? undefined
    : lines.find(
        (candidate) =>
          isCustomerPayout(candidate) &&
          candidate.productId === product._id &&
          !candidate.reference &&
          -Number(candidate.amount) === unitAmount * (candidate.quantity ?? 1),
      );
  if (line) {
    line.quantity = (line.quantity ?? 1) + quantity;
    line.amount = Number(line.amount) - amount;
  } else {
    line = {
      externalId: `mock-payout-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      type: NonRevenueItemType.CUSTOMER_PAYOUT,
      productId: product._id,
      label: product.name.slice(0, CUSTOMER_PAYOUT_LABEL_MAX_LENGTH),
      amount: -amount,
      applyTaxes: false,
      quantity,
      ...(reference ? { reference } : {}),
    };
    lines.push(line);
  }
  MOCK_CART.payoutTotal = payoutTotal;
  mockSettleCartTotal(MOCK_CART.total - amount);
  mockPublishEvent('cart', 'cart-created', {});

  return {
    success: true,
    productId: product._id,
    variantId: variant._id,
    internalId: line.externalId,
    name: product.name,
    quantity,
    rows: [],
    modifiersTotal: 0,
    payout: {
      externalId: line.externalId,
      unitAmount,
      quantity: line.quantity ?? quantity,
      amount: -Number(line.amount),
      ...(line.reference ? { reference: line.reference } : {}),
      payoutTotal,
      cartTotal: MOCK_CART.total,
    },
    timestamp: new Date().toISOString(),
  };
}
