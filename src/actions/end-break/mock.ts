import { mockShiftEndBreak, mockShiftStatus } from '../get-time-clock-status/mock-shift';
import { EndBreak, EndBreakResponse } from './types';

export const mockEndBreak: EndBreak = (): Promise<EndBreakResponse> => {
  console.log('[Mock] endBreak called');

  mockShiftEndBreak();

  return Promise.resolve(mockShiftStatus());
};
