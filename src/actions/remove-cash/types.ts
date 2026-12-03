import type { CashEntry } from '../get-cash-transactions/types';

export interface RemoveCashParams {
  /** Cash taken out of the drawer, in integer MINOR currency units (e.g. 2000 = $20.00). Must be a whole number above 0. */
  amount: number;
  /** Optional reason shown next to the entry in the cash ledger. */
  note?: string;
}

export interface RemoveCashResponse {
  success: boolean;
  /** The ledger entry that was recorded. */
  entry: CashEntry;
  /** Expected cash in the drawer after this entry, in integer MINOR units. */
  balance: number;
  timestamp: string;
}

export type RemoveCash = (params: RemoveCashParams) => Promise<RemoveCashResponse>;
