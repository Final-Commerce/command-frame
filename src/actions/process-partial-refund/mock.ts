import { ProcessPartialRefund, ProcessPartialRefundParams, ProcessPartialRefundResponse } from './types';
import { MOCK_DECLINES, MOCK_GIFT_CARDS } from '../../demo/database';
import { mockGiftCardNumber } from '../get-gift-card/mock';

/** The most a gift card holds, in minor units (`GIFT_CARD_AMOUNT_MAX` in the host). */
const MOCK_GIFT_CARD_MAX = 1_000_000;

export const mockProcessPartialRefund: ProcessPartialRefund = async (
  params?: ProcessPartialRefundParams,
): Promise<ProcessPartialRefundResponse> => {
  // The mock has no split-payment modal or order engine, so `openUI` (default
  // true on the real command), `legs` (the headless per-tender allocation), a
  // per-leg `giftCard` destination (mixed returns) and the top-level `giftCard`
  // routing are all inert here — the shape is accepted and echoed, nothing
  // else. No gift card is credited.
  //
  // The rules worth mirroring are the mutual exclusion and the unsold-card
  // refusal below, so a flow built against the mock fails the same way it will
  // against the runtime.
  if (params?.legs && params?.giftCard) {
    throw new Error(
      'refund.giftCardAndLegs: pass either `legs` (you allocate) or `giftCard` (the engine allocates), not both',
    );
  }

  // A printed card not sold yet, or a locked one, takes no refund: the host refuses before writing
  // anything. The mock knows the demo cards, so it refuses one named as a destination
  // (`GC-UNSOLD-25`, `GC-LOCKED`).
  const destinations = [params?.giftCard, ...(params?.legs ?? []).map((leg) => leg.giftCard)];
  for (const destination of destinations) {
    const cardNumber = mockGiftCardNumber(destination?.referenceId);
    const card = cardNumber ? MOCK_GIFT_CARDS.find((candidate) => candidate.cardNumber === cardNumber) : undefined;
    if (card?.status === 'unsold' && typeof card.faceValue === 'number') {
      throw new Error("card-not-sold: This card has not been sold yet, so a refund can't go onto it.");
    }
    // A card the shop locked takes no refund (the host reads the lock off the server or the till's copy).
    if (card?.locked) {
      throw new Error(
        "card-locked: This card is locked, so a refund can't go onto it. It must be unlocked in the back office first.",
      );
    }
  }

  // A card holds up to 10,000.00 (minor units, as `addGiftCardLoad` enforces): the host refuses a
  // refund that would take one over it. Only an amount the flow states can be checked here.
  const credits = [
    params?.giftCard,
    ...(params?.legs ?? []).map((leg) => (leg.giftCard ? { ...leg.giftCard, amount: leg.amount } : undefined)),
  ];
  for (const credit of credits) {
    const cardNumber = mockGiftCardNumber(credit?.referenceId);
    if (!cardNumber || typeof credit?.amount !== 'number') continue;
    const balance = MOCK_GIFT_CARDS.find((candidate) => candidate.cardNumber === cardNumber)?.balance ?? 0;
    if (balance + credit.amount > MOCK_GIFT_CARD_MAX) {
      throw new Error(
        `card-full: A gift card can hold up to ${(MOCK_GIFT_CARD_MAX / 100).toFixed(2)}. ` +
          `This card can take ${(Math.max(0, MOCK_GIFT_CARD_MAX - balance) / 100).toFixed(2)} more, ` +
          "so this refund can't go onto it. Refund onto another card.",
      );
    }
  }

  if (MOCK_DECLINES.refunds) {
    console.warn('[Mock] processPartialRefund failed — the mock dataset sets declines.refunds');
    throw new Error('Cloud refund failed');
  }

  console.log('[Mock] processPartialRefund called', {
    ...params,
    openUI: params?.openUI ?? true,
    legs: params?.legs ?? null,
    giftCard: params?.giftCard ?? null,
  });

  return {
    success: true,
    refundId: 'mock_refund_' + Date.now(),
    modalRaised: false,
    timestamp: new Date().toISOString(),
  };
};
