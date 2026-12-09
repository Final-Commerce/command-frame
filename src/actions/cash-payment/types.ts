import { CFOrder, CFPaymentTip } from '../../CommonTypes';

// Cash Payment Types
export interface CashPaymentParams {
  /**
   * The amount to pay with this tender, in integer MINOR currency units
   * (e.g. 1575 = $15.75 — see `getContext().minorUnits` for the currency's
   * exponent). Required whenever the balance due is greater than $0; may be
   * omitted only on a cart that already nets to a $0 balance due (e.g. fully
   * discounted), where it defaults to 0. Semantics against the cart's
   * balance due:
   *   - missing            → error, unless the balance due is $0 (→ 0)
   *   - less than balance  → partial payment (the POS enters a fixed
   *                          split-payment leg for this amount)
   *   - equal to balance   → full payment
   *   - more than balance  → error (overpayment is `tenderedAmount`'s job)
   */
  amount?: number;
  /**
   * Cash physically handed over by the customer, in integer MINOR currency
   * units. When provided, the POS computes the change itself (after applying
   * the company's cash-rounding setting to the charge) and does NOT open its
   * own change-calculator modal — the flow owns the tender UI. Must be >= the
   * (rounded) charge or the payment fails.
   * Pair with `getCashRoundingAmount` to display the rounded total before
   * collecting the tender.
   */
  tenderedAmount?: number;
  /**
   * @deprecated The change calculator now lives in the flow: call
   * `getCashRoundingAmount`, collect the tender in your own UI, and pass
   * `tenderedAmount` instead. When true (and `tenderedAmount` is absent) the
   * POS still opens its legacy change-calculator modal.
   */
  openChangeCalculator?: boolean;
  /**
   * A cash tip collected in the flow's own UI ("keep the change"). Recorded ON
   * TOP of `amount` (it never counts toward the balance due) and stored on the
   * payment like a card tip, so tip reports and tip-outs see it. The charge
   * becomes the (cash-rounded) `amount` plus the tip, so `tenderedAmount` must
   * cover both and `change` is what is left after both. Cash rounding applies
   * to `amount` only, never to the tip. Omit for no tip.
   */
  tip?: CFPaymentTip;
  /** Override the fulfillment state after full payment. kaching resolves the cascade. */
  checkoutFulfillmentTarget?: string;
}

export interface CashPaymentResponse {
  success: boolean;
  /** The amount paid with this tender, in integer MINOR currency units. Excludes the tip. */
  amount: number;
  /**
   * The tip recorded on top of `amount`, in integer MINOR currency units; 0 when none.
   * Absent from a host older than tips on payment commands (FT-396), which also ignores `params.tip` — read it as `tip ?? 0`, and treat `tip === undefined` after sending a tip as "not recorded".
   */
  tip?: number;
  /** @deprecated Mirror of the deprecated request flag. */
  openChangeCalculator: boolean;
  /**
   * Change due back to the customer in integer MINOR currency units.
   * Non-zero only when `tenderedAmount` exceeded the (cash-rounded) charge
   * plus any `tip`.
   * Display this — don't recompute it client-side: it accounts for cash
   * rounding.
   */
  change: number;
  /** Echo of the tendered cash (MINOR units) when it was provided. */
  tenderedAmount?: number;
  /**
   * Signed cash-rounding delta applied to the charge, in integer MINOR
   * currency units (positive = rounded up). 0 when the company has no
   * cash-rounding setting.
   */
  cashRounding: number;
  paymentType: string;
  order: CFOrder | null; // ActiveOrder | null
  timestamp: string;
  /** True when this tender settled the cart's remaining balance (the sale completed). */
  saleFinalized: boolean;
  /** Balance still due after this tender, in integer MINOR currency units (0 once the sale is finalized). */
  remainingBalance: number;
}

export type CashPayment = (params: CashPaymentParams) => Promise<CashPaymentResponse>;
