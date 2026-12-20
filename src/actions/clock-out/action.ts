/**
 * Clock out action
 * Calls the clockOut action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { ClockOut, ClockOutResponse } from './types';

export const clockOut: ClockOut = async (): Promise<ClockOutResponse> => {
  return await commandFrameClient.call<undefined, ClockOutResponse>('clockOut', undefined);
};
