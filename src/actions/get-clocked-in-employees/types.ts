export interface ClockedInEmployee {
  employeeId: string;
  employeeName: string;
  status: 'clocked-in' | 'on-break';
  /** ISO date string of when the shift started. */
  clockInTime: string;
  /** ISO date string of when the current break started, or `null` when not on break. */
  breakStartedAt: string | null;
  /** Total break time accumulated on this shift so far, in minutes. */
  totalBreakMinutes: number;
  /** Milliseconds worked so far on this shift, as of when this response was generated. */
  workedMs: number;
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
