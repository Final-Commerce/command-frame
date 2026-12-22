import type { CashEntry } from '../get-cash-transactions/types';

// Open Cash Drawer Types
export interface OpenCashDrawerParams {
  /**
   * Write a "drawer opened" line in the cash ledger of the open session, so a
   * no-sale opening can be audited later. Default false: the drawer opens and
   * nothing is recorded, which is what a flow wants right after a cash sale
   * (the sale is already in the ledger).
   */
  log?: boolean;
  /** Reason shown next to the ledger line. Passing a note implies `log: true`. */
  note?: string;
}

export interface OpenCashDrawerResponse {
  success: boolean;
  /**
   * The ledger entry that was recorded, or null when nothing was logged (not
   * asked for, or no open session). Absent on hosts that do not support logging.
   */
  entry?: CashEntry | null;
  timestamp: string;
}

export type OpenCashDrawer = (params?: OpenCashDrawerParams) => Promise<OpenCashDrawerResponse>;
