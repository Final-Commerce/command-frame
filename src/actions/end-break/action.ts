/**
 * End break action
 * Calls the endBreak action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { EndBreak, EndBreakResponse } from './types';

export const endBreak: EndBreak = async (): Promise<EndBreakResponse> => {
  return await commandFrameClient.call<undefined, EndBreakResponse>('endBreak', undefined);
};
