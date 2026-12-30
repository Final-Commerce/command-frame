import type { ShipmentsRefusal } from '../get-shipments/types';

// Get Shipment Label Price Types
//
// What a shipment's label would be made with (carrier, service, parcels) and what the shopper
// paid for shipping at checkout. Read only: nothing is made. Show it before `createShipmentLabel`.
// What the label costs on the carrier account is never in the answer.
//
// Served by the till only; a published website refuses it.

/**
 * `not_found`: no such shipment. `refused`: Hub said no, and `message` is its sentence to show.
 * `no_permission`: the active user's role has no Orders right (create and void only).
 * `failed`: no clear answer. After `createShipmentLabel` or `voidShipmentLabel` the outcome is then
 * unknown: read the shipment again with `getShipments` before another try.
 */
export type ShipmentLabelRefusal = ShipmentsRefusal | 'not_found' | 'refused' | 'no_permission';

export interface ShipmentLabelService {
  carrier: string;
  /** The carrier's name to show, e.g. "FedEx". */
  carrierLabel: string;
  /** The carrier's service code. */
  service: string;
  /** The carrier's own name for the service. Null when it is not known. */
  serviceName: string | null;
}

/** One parcel as it is packed today, to show to whoever packs it. */
export interface ShipmentPackageView {
  /** The store's box by name. Null for an item that travels in its own packaging. */
  box: string | null;
  /** Outer size, millimetres. */
  size: { lengthMm: number; widthMm: number; heightMm: number };
  /** Total weight with the box, grams. */
  weightG: number;
}

export interface ShipmentLabelPriceView extends ShipmentLabelService {
  /** Minor units of `currency`: what the shopper paid for shipping at checkout. Null when not recorded. */
  shopperPaid: number | null;
  currency: string;
  /** How many parcels, so how many labels. */
  parcels: number;
  /** Each of those parcels: its box, size and weight. To read, not to change. */
  packages: ShipmentPackageView[];
  /**
   * True when the service sold at checkout has no price today: the fields above are the service
   * offered in its place, and `createShipmentLabel` needs `confirmReplacement` naming it.
   */
  serviceChanged: boolean;
  /** With `serviceChanged`: what checkout sold. */
  sold: ShipmentLabelService | null;
}

export interface GetShipmentLabelPriceParams {
  /** A `shipmentId` from `getShipments`. */
  shipmentId: string;
}

export interface GetShipmentLabelPriceResponse {
  success: boolean;
  /** Present when `success` is true. */
  price?: ShipmentLabelPriceView;
  /** Present when `success` is false. */
  reason?: ShipmentLabelRefusal;
  /** With `refused`: Hub's sentence, ready to show. */
  message?: string;
}

export type GetShipmentLabelPrice = (params: GetShipmentLabelPriceParams) => Promise<GetShipmentLabelPriceResponse>;
