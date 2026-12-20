import { MOCK_RETURN_REQUESTS } from '../get-return-requests/mock';
import type { DeclineReturnRequest, DeclineReturnRequestParams, DeclineReturnRequestResponse } from './types';

export const mockDeclineReturnRequest: DeclineReturnRequest = (
  params: DeclineReturnRequestParams,
): Promise<DeclineReturnRequestResponse> => {
  console.log('[Mock] declineReturnRequest called', params);

  const index = MOCK_RETURN_REQUESTS.findIndex((request) => request.id === params?.id);
  if (index === -1) throw new Error('declineReturnRequest: return request not found');
  if (MOCK_RETURN_REQUESTS[index].status !== 'requested') {
    throw new Error('This return request was already answered');
  }

  const now = new Date().toISOString();
  MOCK_RETURN_REQUESTS[index] = {
    ...MOCK_RETURN_REQUESTS[index],
    status: 'declined',
    decidedAt: now,
    declineReason: params.reason?.trim() || null,
    emailed: true,
  };
  return Promise.resolve({ success: true, returnRequest: MOCK_RETURN_REQUESTS[index], timestamp: now });
};
