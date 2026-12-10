/**
 * Decline return request action
 * Calls the declineReturnRequest action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { DeclineReturnRequest, DeclineReturnRequestParams, DeclineReturnRequestResponse } from './types';

export const declineReturnRequest: DeclineReturnRequest = async (
  params: DeclineReturnRequestParams,
): Promise<DeclineReturnRequestResponse> => {
  return await commandFrameClient.call<DeclineReturnRequestParams, DeclineReturnRequestResponse>(
    'declineReturnRequest',
    params,
  );
};
