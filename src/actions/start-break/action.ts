/**
 * Start break action
 * Calls the startBreak action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { StartBreak, StartBreakResponse } from './types';

export const startBreak: StartBreak = async (): Promise<StartBreakResponse> => {
  return await commandFrameClient.call<undefined, StartBreakResponse>('startBreak', undefined);
};
