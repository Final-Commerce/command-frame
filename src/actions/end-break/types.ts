import type { GetTimeClockStatusResponse } from '../get-time-clock-status/types';

/** The active employee's time-clock state right after the change: the same shape `getTimeClockStatus` returns. */
export type EndBreakResponse = GetTimeClockStatusResponse;

export type EndBreak = () => Promise<EndBreakResponse>;
