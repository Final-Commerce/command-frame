/**
 * Get return requests action
 * Calls the getReturnRequests action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { GetReturnRequests, GetReturnRequestsParams, GetReturnRequestsResponse } from './types';

export const getReturnRequests: GetReturnRequests = async (
  params?: GetReturnRequestsParams,
): Promise<GetReturnRequestsResponse> => {
  return await commandFrameClient.call<GetReturnRequestsParams | undefined, GetReturnRequestsResponse>(
    'getReturnRequests',
    params,
  );
};
