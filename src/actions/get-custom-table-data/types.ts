/**
 * Why a published website did not get a table's rows. Only the website runtime sets it; a till or the
 * App never does.
 * - `table_not_shared`: the store does not share this table with its websites (an unknown table reads
 *   the same).
 * - `sign_in_required`: the table is shared per customer, and no shopper is signed in on this website.
 * - `unavailable`: the server could not answer (offline, or a failure). Safe to try again later.
 */
export type GetCustomTableDataRefusal = 'table_not_shared' | 'sign_in_required' | 'unavailable';

export interface GetCustomTableDataResponse<T = any> {
  success: boolean;
  data: T[];
  timestamp: string;
  /** Website only, with `success: false`: why there are no rows. */
  code?: GetCustomTableDataRefusal;
  /** Website only, with `success: false`: a short sentence a page can show the shopper as it is. */
  reason?: string;
}

export interface GetCustomTableDataParams {
  /** Table name (kebab-case). Required — the handler throws if it is absent. */
  tableName: string;
  /**
   * Optional query filter. On a website it filters only the rows and columns the store shares, with the
   * same query engine as the till.
   */
  query?: any;
  /** Pagination offset */
  offset?: number;
  /** Pagination limit */
  limit?: number;
}

/**
 * Read a custom table's rows.
 *
 * On a till or in the App: every row of the store's table, from the local copy.
 *
 * On a published website (read only): only a table the store has shared with its websites. A public
 * table is published on the internet and gives every row to anyone, so it never holds anything about one
 * person; a per-customer table gives only the signed-in shopper's own rows. Either way a row carries only
 * the shared columns (see the README's "Designing a table for websites"). Anything else resolves
 * `success: false` with `code` and `reason`;
 * a refusal never throws on a website, so a page shows `reason` instead of breaking. A `query` the engine
 * cannot run still throws, as it does on a till.
 */
export type GetCustomTableData = <T = any>(params?: GetCustomTableDataParams) => Promise<GetCustomTableDataResponse<T>>;
