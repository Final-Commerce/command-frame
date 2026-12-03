import { mockShiftStartBreak, mockShiftStatus } from '../get-time-clock-status/mock-shift';
import { StartBreak, StartBreakResponse } from './types';

export const mockStartBreak: StartBreak = (): Promise<StartBreakResponse> => {
  console.log('[Mock] startBreak called');

  mockShiftStartBreak();

  return Promise.resolve(mockShiftStatus());
};
