import type { ShipmentsRefusal } from '../get-shipments/types';

// Get Shipment Labels Types
//
// Links to print a shipment's labels, one per parcel. The links expire after about five
// minutes: ask again right before printing instead of keeping them.
//
// With `as: 'image'` the answer holds no links: it holds the labels as pictures, which is what
// the `print` command takes.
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

/** One page of a label or of the customs form, as a picture. */
export interface ShipmentLabelPicture {
  format: 'png';
  /** Dots per inch: the picture's size on paper is its width and height in dots divided by this. */
  dpi: number;
  /** The PNG, base64, with no `data:` prefix: pass it to `print` as `data.image`. */
  image: string;
}

export interface ShipmentLabelPage extends ShipmentLabelPicture {
  /** Position in the shipment, from 1, as in `getShipments`. A label of several pages repeats it. */
  parcel: number;
  trackingNumber: string | null;
}

export interface GetShipmentLabelsParams {
  /** A `shipmentId` from `getShipments`. */
  shipmentId: string;
  /**
   * `'image'`: answer with `pictures` and `customsPages` in place of links. Only a PDF label has a
   * picture; a `zpl` label is refused with `no_label` and Hub's sentence in `message`.
   */
  as?: 'image';
}

export interface GetShipmentLabelsResponse {
  success: boolean;
  /** Empty when `success` is false. */
  labels: ShipmentLabelLink[];
  /** A short-lived link to the customs form, when the carrier made one. */
  customsDocument?: string;
  /** With `as: 'image'`: every label page, in parcel then page order. `labels` is then empty. */
  pictures?: ShipmentLabelPage[];
  /** With `as: 'image'`: the pages of the customs form, when the carrier made one. */
  customsPages?: ShipmentLabelPicture[];
  /** Present when `success` is false. */
  reason?: ShipmentLabelsRefusal;
  /** With `no_label`: Hub's sentence, when it gave one. */
  message?: string;
}

export type GetShipmentLabels = (params: GetShipmentLabelsParams) => Promise<GetShipmentLabelsResponse>;
