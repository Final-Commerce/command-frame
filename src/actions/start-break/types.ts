import type { GetTimeClockStatusResponse } from '../get-time-clock-status/types';

/** The active employee's time-clock state right after the change: the same shape `getTimeClockStatus` returns. */
export type StartBreakResponse = GetTimeClockStatusResponse;

export type StartBreak = () => Promise<StartBreakResponse>;
