import type { GetTimeClockStatusResponse } from './types';

/**
 * The mock employee's shift, shared by the time clock mocks so that clocking in, taking a break
 * and clocking out in demo mode change what `getTimeClockStatus` reports next.
 * Starts clocked in two hours ago with no break taken.
 */
interface MockShift {
  clockInTime: string;
  breakStartedAt: string | null;
  totalBreakMinutes: number;
}

const MS_PER_MINUTE = 60_000;

let shift: MockShift | null = {
  clockInTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  breakStartedAt: null,
  totalBreakMinutes: 0,
};

export const mockShiftStatus = (): GetTimeClockStatusResponse => {
  const now = Date.now();
  if (!shift) return { success: true, timestamp: new Date(now).toISOString(), status: 'out', entry: null };
  const runningBreakMs = shift.breakStartedAt ? Math.max(0, now - new Date(shift.breakStartedAt).getTime()) : 0;
  const workedMs = Math.max(
    0,
    now - new Date(shift.clockInTime).getTime() - shift.totalBreakMinutes * MS_PER_MINUTE - runningBreakMs,
  );
  return {
    success: true,
    timestamp: new Date(now).toISOString(),
    status: shift.breakStartedAt ? 'on-break' : 'clocked-in',
    entry: { ...shift, workedMs },
  };
};

export const mockShiftClockIn = (): void => {
  if (shift) throw new Error('TIME_CLOCK_ALREADY_CLOCKED_IN: the employee already has an open shift');
  shift = { clockInTime: new Date().toISOString(), breakStartedAt: null, totalBreakMinutes: 0 };
};

export const mockShiftStartBreak = (): void => {
  if (!shift) throw new Error('TIME_CLOCK_NOT_CLOCKED_IN: the employee has no open shift');
  if (shift.breakStartedAt) throw new Error('TIME_CLOCK_ON_BREAK: the employee is already on a break');
  shift = { ...shift, breakStartedAt: new Date().toISOString() };
};

export const mockShiftEndBreak = (): void => {
  if (!shift) throw new Error('TIME_CLOCK_NOT_CLOCKED_IN: the employee has no open shift');
  if (!shift.breakStartedAt) throw new Error('TIME_CLOCK_NOT_ON_BREAK: the employee is not on a break');
  const minutes = Math.floor(Math.max(0, Date.now() - new Date(shift.breakStartedAt).getTime()) / MS_PER_MINUTE);
  shift = { ...shift, breakStartedAt: null, totalBreakMinutes: shift.totalBreakMinutes + minutes };
};

export const mockShiftClockOut = (): void => {
  if (!shift) throw new Error('TIME_CLOCK_NOT_CLOCKED_IN: the employee has no open shift');
  if (shift.breakStartedAt) throw new Error('TIME_CLOCK_ON_BREAK: end the break before clocking out');
  shift = null;
};
