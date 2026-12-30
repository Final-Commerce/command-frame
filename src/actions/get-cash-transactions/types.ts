/**
 * One line of the cash ledger: money that went into or out of the cash drawer
 * during a register session, or a logged drawer opening.
 *
 * - `sale` / `refund`: a cash tender on an order, or cash handed back.
 * - `add` / `withdrawal`: cash put into or taken out of the drawer by staff.
 * - `customer-payout`: cash given to a customer (`payOutCash`), such as a lottery prize or a bottle deposit.
 * - `payout-reversal`: such cash given back (`reversePayout`) on an order that sells nothing. Into the drawer.
 * - `cash-drawer-opened`: the drawer was opened with no money moving (amount 0).
 */
export type CashEntryType =
  | 'sale'
  | 'refund'
  | 'add'
  | 'withdrawal'
  | 'customer-payout'
  | 'payout-reversal'
  | 'cash-drawer-opened';

export interface CashEntry {
  id: string;
  type: CashEntryType;
  /** Integer MINOR currency units (e.g. 1575 = $15.75). Never negative: the direction is given by `type`. */
  amount: number;
  /** Expected cash in the drawer right after this entry, in integer MINOR units. Computed by the POS. */
  balance: number;
  currency: string;
  note: string | null;
  /** The staff member who recorded the entry. Resolve the name with `getUsers`. */
  employeeId: string | null;
  orderId: string | null;
  refundId: string | null;
  sessionId: string;
  /** ISO 8601 */
  createdAt: string;
}

export interface GetCashTransactionsParams {
  /** Register session to read. Defaults to the open session on this station. */
  sessionId?: string;
  /** Page size. Default 100, maximum 500. */
  limit?: number;
  /** Entries to skip, newest first. Default 0. */
  offset?: number;
}

export interface GetCashTransactionsResponse {
  success: boolean;
  /** Newest first. Empty when there is no session to read. */
  entries: CashEntry[];
  /** Number of cash entries in the session, ignoring paging. */
  total: number;
  /** The session that was read, or null when the station has no open session and none was given. */
  sessionId: string | null;
  timestamp: string;
}

export type GetCashTransactions = (params?: GetCashTransactionsParams) => Promise<GetCashTransactionsResponse>;
