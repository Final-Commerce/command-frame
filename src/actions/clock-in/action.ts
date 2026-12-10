/**
 * Clock in action
 * Calls the clockIn action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { ClockIn, ClockInResponse } from './types';

export const clockIn: ClockIn = async (): Promise<ClockInResponse> => {
  return await commandFrameClient.call<undefined, ClockInResponse>('clockIn', undefined);
};
