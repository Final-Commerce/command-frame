import type { CFReturnRequest } from '../get-return-requests/types';

export interface AcceptReturnRequestParams {
  /** `id` of a request from getReturnRequests that is still `requested`. */
  id: string;
}

export interface AcceptReturnRequestResponse {
  success: boolean;
  /** The request as answered. */
  returnRequest: CFReturnRequest;
  timestamp: string;
}

export type AcceptReturnRequest = (params: AcceptReturnRequestParams) => Promise<AcceptReturnRequestResponse>;
