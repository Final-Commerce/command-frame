import { MOCK_RETURN_REQUESTS } from '../get-return-requests/mock';
import type { AcceptReturnRequest, AcceptReturnRequestParams, AcceptReturnRequestResponse } from './types';

export const mockAcceptReturnRequest: AcceptReturnRequest = (
  params: AcceptReturnRequestParams,
): Promise<AcceptReturnRequestResponse> => {
  console.log('[Mock] acceptReturnRequest called', params);

  const index = MOCK_RETURN_REQUESTS.findIndex((request) => request.id === params?.id);
  if (index === -1) throw new Error('acceptReturnRequest: return request not found');
  if (MOCK_RETURN_REQUESTS[index].status !== 'requested') {
    throw new Error('This return request was already answered');
  }

  const now = new Date().toISOString();
  MOCK_RETURN_REQUESTS[index] = {
    ...MOCK_RETURN_REQUESTS[index],
    status: 'accepted',
    decidedAt: now,
    emailed: true,
  };
  return Promise.resolve({ success: true, returnRequest: MOCK_RETURN_REQUESTS[index], timestamp: now });
};
