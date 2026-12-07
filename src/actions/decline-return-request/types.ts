import type { CFReturnRequest } from '../get-return-requests/types';

export interface DeclineReturnRequestParams {
  /** `id` of a request from getReturnRequests that is still `requested`. */
  id: string;
  /** Shown to the shopper. At most 500 characters. */
  reason?: string;
}

export interface DeclineReturnRequestResponse {
  success: boolean;
  /** The request as answered. */
  returnRequest: CFReturnRequest;
  timestamp: string;
}

export type DeclineReturnRequest = (params: DeclineReturnRequestParams) => Promise<DeclineReturnRequestResponse>;
