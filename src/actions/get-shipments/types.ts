import type { CarrierId, ShipmentStatus } from '@final-commerce/common';

// Get Shipments Types
//
// The company's carrier shipments, newest first, a page at a time: what a "To ship" screen
// lists. Read only. The host asks Hub with the sign-in it already holds.
//
// Served by the till only; a published website refuses it.

/** Why the host could not answer. Never thrown: the answer carries it. */
export type ShipmentsRefusal = 'offline' | 'failed';

export interface ShipmentParcelView {
  /** Position in the shipment, from 1. The same number `getShipmentLabels` gives its label. */
  parcel: number;
  /** Null until a label is bought (or the merchant records one for a manual shipment). */
  trackingNumber: string | null;
  weightG: number;
}

/** A shipment's order, as a "To ship" list shows it. */
export interface ShipmentOrderView {
  /** The order number the shopper and the store see, e.g. "ON-002-000017". */
  receiptId: string;
  /** When the order was placed, ISO 8601. */
  createdAt: string;
  /** The name given at checkout, else the name the parcel goes to. */
  customerName: string;
  /** Only the lines this shipment carries, with the quantity it carries. `attributes` is the variant ("Size: M"). */
  lines: { name: string; sku?: string; attributes?: string; quantity: number }[];
}

/**
 * Why a shipment needs someone before anything else is done with it. `label_unknown`: the carrier
 * did not answer clearly, a label may exist, and only Final support clears it. More reasons may be
 * added: show an unknown one as "needs a look".
 */
export type ShipmentAttentionReason =
  | 'label_unknown'
  | 'address_rejected'
  | 'void_failed'
  | 'order_cancelled'
  | 'delivery_problem'
  | 'returning'
  | 'tracking_stale'
  | 'handover_failed';

export interface ShipmentAttentionView {
  reason: ShipmentAttentionReason;
  /** Hub's own sentence about what happened, when it has one. */
  detail: string | null;
}

export interface ShipmentView {
  shipmentId: string;
  orderId: string;
  carrier: CarrierId | `${CarrierId}`;
  /** The carrier's name to show, e.g. "Canada Post". */
  carrierLabel: string;
  /** The carrier's service code, e.g. "DOM.EP". Null when none was chosen. */
  service: string | null;
  /** The carrier's own name for the service, e.g. "FedEx Economy". Null until a label is made. */
  serviceName: string | null;
  status: ShipmentStatus | `${ShipmentStatus}`;
  /** Every parcel's tracking number that is known, in parcel order. */
  trackingNumbers: string[];
  parcels: ShipmentParcelView[];
  /** A label is bought and not voided: `getShipmentLabels` has something to print. */
  labelReady: boolean;
  /**
   * Set while the shipment needs someone, else null. With `label_unknown` no label can be made
   * until Final support clears it: `getShipmentLabelPrice` and `createShipmentLabel` answer `refused`.
   */
  attention: ShipmentAttentionView | null;
  /** Only when asked with `withOrder: true`. Null when the order is gone. */
  order?: ShipmentOrderView | null;
}

export interface GetShipmentsParams {
  /** Only shipments in this status, e.g. `awaiting_label` or `label_created`. */
  status?: ShipmentStatus | `${ShipmentStatus}`;
  /** Only this order's shipments. */
  orderId?: string;
  /**
   * `false`: only parcels a carrier label is made for. `true`: only parcels the store sends itself
   * (carrier `manual`). Left out: both.
   */
  manual?: boolean;
  /**
   * `false`: only shipments that need no one. `true`: only those that need someone (`attention`
   * is set). Left out: both.
   */
  attention?: boolean;
  /** `true`: each shipment gains `order` (order number, date, customer, the lines it carries). */
  withOrder?: boolean;
  /** The `nextCursor` of the previous page. */
  cursor?: string;
}

export interface GetShipmentsResponse {
  success: boolean;
  /** Empty when `success` is false. */
  shipments: ShipmentView[];
  /** Pass it back as `cursor` for the next page. Missing on the last page. */
  nextCursor?: string;
  /** Present when `success` is false. */
  reason?: ShipmentsRefusal;
}

export type GetShipments = (params?: GetShipmentsParams) => Promise<GetShipmentsResponse>;
