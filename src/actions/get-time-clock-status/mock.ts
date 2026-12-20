import { mockShiftStatus } from './mock-shift';
import { GetTimeClockStatus, GetTimeClockStatusResponse } from './types';

export const mockGetTimeClockStatus: GetTimeClockStatus = async (
  params?: Record<string, never>,
): Promise<GetTimeClockStatusResponse> => {
  console.log('[Mock] getTimeClockStatus called', params);

  return mockShiftStatus();
};
