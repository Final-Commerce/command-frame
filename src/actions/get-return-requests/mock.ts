import type { CFReturnRequest, GetReturnRequests, GetReturnRequestsParams, GetReturnRequestsResponse } from './types';

/** The mocks' return requests. acceptReturnRequest and declineReturnRequest answer them in place. */
export const MOCK_RETURN_REQUESTS: CFReturnRequest[] = [
  {
    id: 'mock_return_1',
    orderId: 'mock_order_1',
    receiptId: '1042',
    email: 'shopper@example.com',
    items: [{ name: 'Linen shirt', quantity: 1 }],
    method: 'mail',
    note: 'Too small',
    status: 'requested',
    requestedAt: '2026-12-05T15:30:00.000Z',
    decidedAt: null,
    declineReason: null,
    emailed: false,
  },
  {
    id: 'mock_return_2',
    orderId: 'mock_order_2',
    receiptId: '1038',
    email: 'other@example.com',
    items: [{ name: 'Candle', quantity: 2 }],
    method: 'mail',
    note: null,
    status: 'accepted',
    requestedAt: '2026-12-01T10:00:00.000Z',
    decidedAt: '2026-12-02T09:00:00.000Z',
    declineReason: null,
    emailed: true,
  },
];

export const mockGetReturnRequests: GetReturnRequests = (
  params?: GetReturnRequestsParams,
): Promise<GetReturnRequestsResponse> => {
  console.log('[Mock] getReturnRequests called', params);
  const returnRequests = MOCK_RETURN_REQUESTS.filter((request) => !params?.status || request.status === params.status);
  return Promise.resolve({ success: true, returnRequests, timestamp: new Date().toISOString() });
};
