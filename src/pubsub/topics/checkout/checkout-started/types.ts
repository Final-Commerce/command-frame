import type { TopicEvent } from "../../../types";
import type { CheckoutGiftCard } from "../../../../actions/apply-gift-card/types";

/**
 * Payload for checkout-started event
 *
 * The order EXISTS and is unpaid. `serverTotal` is the server's own price for
 * the cart, in integer minor units — the browser never sends a price, so this
 * is the first and only authoritative total.
 */
export interface CheckoutStartedPayload {
    orderId: string;
    receiptId: string;
    serverTotal: number;
    currency: string;
    /**
     * `ready` — the payment fields are mounted and the shopper can pay.
     * `unavailable` — the order exists but no payment could be started, so the
     * shopper has NOT been charged.
     * `covered` — gift cards pay for the whole order, so there are no payment fields.
     */
    paymentStatus: "ready" | "unavailable" | "covered";
    /** The gift cards on the order (see `applyGiftCard`). Absent when the order was never asked to take one. */
    giftCards?: CheckoutGiftCard[];
    /** What the gift cards pay together, integer minor units. */
    giftCardTotal?: number;
    /** What is left to pay by card: `serverTotal` less `giftCardTotal`, integer minor units. */
    amountDue?: number;
    /** True when the gift cards pay for the whole order. */
    covered?: boolean;
    /** True when the bag changed and the server took the gift cards off the order. */
    giftCardsReleased?: boolean;
    /** One-time password for reading this order back. Returned only on the first create. */
    orderPassword?: string;
}

/**
 * Typed event for checkout-started
 */
export type CheckoutStartedEvent = TopicEvent<CheckoutStartedPayload>;
