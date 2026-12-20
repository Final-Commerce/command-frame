import type { TimeClockEntry } from '../get-time-clock-status/types';

/** One open shift: the same shift fields `getTimeClockStatus` reports, plus who and where. */
export interface ClockedInEmployee extends TimeClockEntry {
  employeeId: string;
  employeeName: string;
  status: 'clocked-in' | 'on-break';
  /** Where the shift was started. */
  outletId: string;
  outletName: string;
}

export interface GetClockedInEmployeesParams {
  /** Only employees who clocked in at this outlet. Default: every outlet of the company. */
  outletId?: string;
}

export interface GetClockedInEmployeesResponse {
  success: boolean;
  /** Everyone with an open shift, on a break or not. Earliest clock-in first. */
  employees: ClockedInEmployee[];
  timestamp: string;
}

export type GetClockedInEmployees = (params?: GetClockedInEmployeesParams) => Promise<GetClockedInEmployeesResponse>;
