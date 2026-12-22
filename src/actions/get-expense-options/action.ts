/**
 * Get expense options action
 * Calls the getExpenseOptions action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { GetExpenseOptions, GetExpenseOptionsResponse } from './types';

export const getExpenseOptions: GetExpenseOptions = async (): Promise<GetExpenseOptionsResponse> => {
  return await commandFrameClient.call<undefined, GetExpenseOptionsResponse>('getExpenseOptions', undefined);
};
