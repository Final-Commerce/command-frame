import type { ShipmentLabelRefusal } from '../get-shipment-label-price/types';
import type { ShipmentView } from '../get-shipments/types';

// Void Shipment Label Types
//
// Cancels the shipment's label with the carrier; the shipment waits for a label again. Needs the
// Orders right on the active user's role, as in Hub. Online only. A voided label must not be used.
//
// Served by the till only; a published website refuses it.

export interface VoidShipmentLabelParams {
  /** A `shipmentId` from `getShipments`. */
  shipmentId: string;
}

export interface VoidShipmentLabelResponse {
  success: boolean;
  /** The shipment without its label, when `success` is true. */
  shipment?: ShipmentView;
  /** Present when `success` is false. On `failed`, read the shipment again before another try. */
  reason?: ShipmentLabelRefusal;
  /** With `refused`: Hub's sentence, ready to show. */
  message?: string;
}

export type VoidShipmentLabel = (params: VoidShipmentLabelParams) => Promise<VoidShipmentLabelResponse>;
