/**
 * Get time clock entries action
 * Calls the getTimeClockEntries action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { GetTimeClockEntries, GetTimeClockEntriesParams, GetTimeClockEntriesResponse } from './types';

export const getTimeClockEntries: GetTimeClockEntries = async (
  params: GetTimeClockEntriesParams,
): Promise<GetTimeClockEntriesResponse> => {
  return await commandFrameClient.call<GetTimeClockEntriesParams, GetTimeClockEntriesResponse>(
    'getTimeClockEntries',
    params,
  );
};
