export interface GetCashDrawerBalanceResponse {
  success: boolean;
  /**
   * Expected cash in the drawer now, in integer MINOR currency units: the session's
   * opening amount plus and minus every cash entry since. Computed by the POS.
   * Null when the station has no open session.
   */
  balance: number | null;
  /** The opening amount of the session, in integer MINOR units. Null when there is no open session. */
  openingAmount: number | null;
  currency: string | null;
  sessionId: string | null;
  timestamp: string;
}

export type GetCashDrawerBalance = () => Promise<GetCashDrawerBalanceResponse>;
