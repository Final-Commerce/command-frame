import type { GiftCardRefusal } from '../get-gift-card/types';

export interface AddEgiftCardParams {
  /**
   * What to put on the card, in integer MINOR currency units (e.g. 5000 = $50.00). At most
   * 1000000 (10,000.00) on a till and 50000 (500.00) on a website: `getGiftCardSettings` answers
   * the limit that applies as `maxAmount`.
   */
  amount: number;
  /** Where the card is emailed once the order is paid. The host trims and lower-cases it. */
  recipientEmail: string;
  /** Shown in the email's greeting. At most 100 characters; longer text is cut. */
  recipientName?: string;
  /** "{senderName} sent you a gift card". At most 100 characters; longer text is cut. */
  senderName?: string;
  /** The buyer's note, shown in the email as written. At most 500 characters; longer text is cut. */
  message?: string;
  /** Shown on the cart line and the receipt. Defaults to "E-gift card for <name or email>". */
  label?: string;
}

export interface AddEgiftCardSuccess {
  success: true;
  /** The cart line's id, for `removeNonRevenueItem`. */
  externalId: string;
  /** In integer MINOR currency units. */
  amount: number;
  /** The address as it will be sent to. */
  recipientEmail: string;
  label: string;
  timestamp: string;
}

export type AddEgiftCardResponse = AddEgiftCardSuccess | GiftCardRefusal;

export type AddEgiftCard = (params?: AddEgiftCardParams) => Promise<AddEgiftCardResponse>;
