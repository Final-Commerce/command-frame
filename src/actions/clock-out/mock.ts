import { mockShiftClockOut, mockShiftStatus } from '../get-time-clock-status/mock-shift';
import { ClockOut, ClockOutResponse } from './types';

export const mockClockOut: ClockOut = (): Promise<ClockOutResponse> => {
  console.log('[Mock] clockOut called');

  mockShiftClockOut();

  return Promise.resolve(mockShiftStatus());
};
