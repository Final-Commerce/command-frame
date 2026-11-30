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

export interface ShipmentView {
  shipmentId: string;
  orderId: string;
  carrier: CarrierId | `${CarrierId}`;
  /** The carrier's name to show, e.g. "Canada Post". */
  carrierLabel: string;
  /** The carrier's service code, e.g. "DOM.EP". Null when none was chosen. */
  service: string | null;
  status: ShipmentStatus | `${ShipmentStatus}`;
  /** Every parcel's tracking number that is known, in parcel order. */
  trackingNumbers: string[];
  parcels: ShipmentParcelView[];
  /** A label is bought and not voided: `getShipmentLabels` has something to print. */
  labelReady: boolean;
}

export interface GetShipmentsParams {
  /** Only shipments in this status, e.g. `awaiting_label` or `label_created`. */
  status?: ShipmentStatus | `${ShipmentStatus}`;
  /** Only this order's shipments. */
  orderId?: string;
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
