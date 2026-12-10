import { CFOrder, CFPaymentTip } from '../../CommonTypes';

/** Params for extension-initiated payments; host routes by `paymentType`. */
export interface ExtensionPaymentParams {
  paymentType: string;
  processor?: string;
  /**
   * The amount to pay with this tender, in integer MINOR currency units
   * (e.g. 1575 = $15.75). Required. Semantics against the cart's balance
   * due: missing → error; less than balance → partial payment (fixed
   * split-payment leg); equal → full payment; more → error.
   */
  amount: number;
  label?: string;
  referenceId?: string;
  extensionId?: string;
  metadata?: Record<string, unknown>;
  /** Override the fulfillment state the order lands in on full payment (validated against the fulfillment state machine; invalid values throw). Omitted: preserve advanced fulfillment, auto-fulfill from draft/pending/on_hold. */
  checkoutFulfillmentTarget?: string;
  /** EMV data when the underlying payment carries one (typed as `IntegrationEmvData` by the integration wrapper). */
  emvData?: unknown;
  /** Processor fee in integer MINOR currency units; recorded on the order's paymentMethod.processorFee. */
  processorFee?: number;
  /**
   * A tip the extension collected with this payment. Recorded ON TOP of `amount`
   * (it never counts toward the balance due) and stored on the payment like a
   * card tip, so tip reports and tip-outs see it. The host only RECORDS it: the
   * extension must already have taken `amount` plus the tip from wherever the
   * money comes from (the gift card, its own card provider). Omit for no tip.
   *
   * Check the response: if `response.tip` is not the amount you sent (a host older than
   * tips on payment commands returns no `tip` at all and drops the one you sent), the tip
   * was NOT recorded — give it back to the customer (reverse the extra debit). Ship the
   * flow only to stations whose POS (kaching) has this feature.
   */
  tip?: CFPaymentTip;
}

export interface ExtensionPaymentResponse {
  success: boolean;
  amount: number | null;
  /**
   * The tip recorded on top of `amount`, in integer MINOR currency units; 0 when none.
   * Absent from a host older than tips on payment commands (FT-396), which also ignores `params.tip` — read it as `tip ?? 0`, and treat `tip === undefined` after sending a tip as "not recorded".
   */
  tip?: number;
  paymentType: string;
  order: CFOrder | null;
  timestamp: string;
  /** Change due back to the customer in integer MINOR currency units (0 for non-cash tenders). */
  change: number;
  /** Signed cash-rounding delta applied to the charge, in integer MINOR currency units (positive = rounded up); 0 when the company has no cash-rounding setting. */
  cashRounding: number;
  /** True when this tender settled the cart's remaining balance (the sale completed). */
  saleFinalized: boolean;
  /** Balance still due after this tender, in integer MINOR currency units (0 once the sale is finalized). */
  remainingBalance: number;
}

export type ExtensionPayment = (params?: ExtensionPaymentParams) => Promise<ExtensionPaymentResponse>;
