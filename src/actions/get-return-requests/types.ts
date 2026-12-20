import type { ShopperReturnMethod, ShopperReturnStatus } from '@final-commerce/common';

/** A shopper's ask to send items of an online order back. The store answers it once. */
export interface CFReturnRequest {
  id: string;
  orderId: string;
  /** The order's receipt number, when it has one. */
  receiptId: string | null;
  /** The email on the order. */
  email: string;
  items: { name: string; quantity: number }[];
  /** How the shopper wants to send the items back. */
  method: ShopperReturnMethod;
  /** The shopper's note. */
  note: string | null;
  /** `requested` until the store answers, then `accepted` or `declined`. */
  status: ShopperReturnStatus;
  requestedAt: string | null;
  decidedAt: string | null;
  declineReason: string | null;
  /** The shopper was emailed the store's answer. False on a request still waiting. */
  emailed: boolean;
}

export interface GetReturnRequestsParams {
  /** Only requests in this status. Left out = all of them. */
  status?: ShopperReturnStatus;
}

export interface GetReturnRequestsResponse {
  success: boolean;
  /** Newest first, at most 200. */
  returnRequests: CFReturnRequest[];
  timestamp: string;
}

export type GetReturnRequests = (params?: GetReturnRequestsParams) => Promise<GetReturnRequestsResponse>;
