import type { ShipmentsRefusal } from '../get-shipments/types';

// Get Shipment Labels Types
//
// Links to print a shipment's labels, one per parcel. The links expire after about five
// minutes: ask again right before printing instead of keeping them.
//
// Served by the till only; a published website refuses it.

/** `not_found`: no such shipment. `no_label`: no label was bought for it yet. */
export type ShipmentLabelsRefusal = ShipmentsRefusal | 'not_found' | 'no_label';

export interface ShipmentLabelLink {
  /** Position in the shipment, from 1, as in `getShipments`. */
  parcel: number;
  trackingNumber: string | null;
  format: 'pdf' | 'zpl';
  /** A short-lived signed link to the label file. */
  url: string;
}

export interface GetShipmentLabelsParams {
  /** A `shipmentId` from `getShipments`. */
  shipmentId: string;
}

export interface GetShipmentLabelsResponse {
  success: boolean;
  /** Empty when `success` is false. */
  labels: ShipmentLabelLink[];
  /** A short-lived link to the customs form, when the carrier made one. */
  customsDocument?: string;
  /** Present when `success` is false. */
  reason?: ShipmentLabelsRefusal;
}

export type GetShipmentLabels = (params: GetShipmentLabelsParams) => Promise<GetShipmentLabelsResponse>;
