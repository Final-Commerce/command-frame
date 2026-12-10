import { mockShiftClockIn, mockShiftStatus } from '../get-time-clock-status/mock-shift';
import { ClockIn, ClockInResponse } from './types';

export const mockClockIn: ClockIn = (): Promise<ClockInResponse> => {
  console.log('[Mock] clockIn called');

  mockShiftClockIn();

  return Promise.resolve(mockShiftStatus());
};
