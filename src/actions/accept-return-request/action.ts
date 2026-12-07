/**
 * Accept return request action
 * Calls the acceptReturnRequest action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { AcceptReturnRequest, AcceptReturnRequestParams, AcceptReturnRequestResponse } from './types';

export const acceptReturnRequest: AcceptReturnRequest = async (
  params: AcceptReturnRequestParams,
): Promise<AcceptReturnRequestResponse> => {
  return await commandFrameClient.call<AcceptReturnRequestParams, AcceptReturnRequestResponse>(
    'acceptReturnRequest',
    params,
  );
};
