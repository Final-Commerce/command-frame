// Get Time Clock Entries Types
//
// READ-ONLY query: the clock-in shifts recorded in a date range, for reports
// built on hours worked (tip pools split by hours, hours per job site).
// Like getTimeClockStatus, nothing here clocks anyone in or out.
//
// Who sees what: shifts are payroll data. The signed-in user sees every
// employee's shifts only when their role holds the `view_time_clock` permission
// (off unless the merchant turns it on; owners and admins always may). Anyone
// else gets their OWN shifts only — `employeeIds` naming someone else is refused
// with `TIME_CLOCK_PERMISSION_DENIED`.
//
// Range: at most `MAX_TIME_CLOCK_DAYS` days (from..to inclusive); a longer one
// is refused with `TIME_CLOCK_INVALID_RANGE`. Errors start with their code.

/** The longest range one call may ask for, in days (from..to inclusive). */
export const MAX_TIME_CLOCK_DAYS = 400;

export type TimeClockShiftStatus = 'open' | 'on-break' | 'completed';

export interface GetTimeClockEntriesParams {
  /**
   * First day of the range, `YYYY-MM-DD`, inclusive. A day is the SHOP's local
   * day (see `timeZone` on the response), not a UTC day.
   */
  from: string;
  /** Last day of the range, `YYYY-MM-DD`, inclusive. Defaults to `from` (a single day). */
  to?: string;
  /**
   * Only these employees (user ids). Omit for everyone the caller may see (see "Who sees
   * what" above). Must be an array.
   */
  employeeIds?: string[];
  /**
   * Only employees who hold one of these roles NOW. A shift does not record the
   * role worked; the employee's current role is used. Must be an array.
   */
  roleIds?: string[];
  /** Only shifts worked at this outlet. Omit for every outlet in the company. */
  outletId?: string;
  /**
   * `completed` (default): clocked-out shifts only, the ones with final hours.
   * `all`: also shifts still running (`open` / `on-break`).
   */
  status?: 'completed' | 'all';
}

export interface TimeClockShift {
  /** The shift's id. */
  id: string;
  employeeId: string;
  /** The employee's current name; the name at clock-in when the employee is no longer on the team. */
  employeeName: string;
  /** The employee's CURRENT role id, or `null` (owners and staff no longer on the team hold none). */
  roleId: string | null;
  /** The employee's CURRENT role name, or `null`. */
  roleName: string | null;
  outletId: string;
  outletName: string;
  status: TimeClockShiftStatus;
  /** ISO date string, when the shift started. */
  clockInTime: string;
  /** ISO date string, when the shift ended. `null` while the shift is still running. */
  clockOutTime: string | null;
  /** Break time taken on the shift, in minutes. */
  totalBreakMinutes: number;
  /**
   * Milliseconds worked: clock-out minus clock-in minus breaks. For a shift
   * still running it is a snapshot at response time, as in getTimeClockStatus.
   */
  workedMs: number;
}

export interface GetTimeClockEntriesResponse {
  success: boolean;
  timestamp: string;
  /** IANA time zone the `from` / `to` days were read in, e.g. `America/St_Johns`. */
  timeZone: string;
  /** The exact range searched: shifts that CLOCKED IN at or after `rangeStart` and before `rangeEnd`. ISO date strings. */
  rangeStart: string;
  rangeEnd: string;
  /** Shifts in clock-in order, oldest first. */
  entries: TimeClockShift[];
}

export type GetTimeClockEntries = (params: GetTimeClockEntriesParams) => Promise<GetTimeClockEntriesResponse>;
