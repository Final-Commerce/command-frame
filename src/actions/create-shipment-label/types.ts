import type { ShipmentLabelRefusal } from '../get-shipment-label-price/types';
import type { ShipmentView } from '../get-shipments/types';

// Create Shipment Label Types
//
// Makes the shipment's label with the carrier, for the carrier and service the shopper chose and
// paid for at checkout. The store is not charged. Needs the Orders right on the active user's role,
// as in Hub. Online only. Then print it with `getShipmentLabels`.
//
// Served by the till only; a published website refuses it.

export interface CreateShipmentLabelParams {
  /** A `shipmentId` from `getShipments`. */
  shipmentId: string;
  /**
   * Only when `getShipmentLabelPrice` answered `serviceChanged`: the carrier and service it offered,
   * sent back once a person agreed to them. Without it such a label is refused.
   */
  confirmReplacement?: { carrier: string; service: string };
}

export interface CreateShipmentLabelResponse {
  success: boolean;
  /** The shipment with its label, when `success` is true. */
  shipment?: ShipmentView;
  /** Present when `success` is false. On `failed`, read the shipment again before another try. */
  reason?: ShipmentLabelRefusal;
  /** With `refused`: Hub's sentence, ready to show. */
  message?: string;
}

export type CreateShipmentLabel = (params: CreateShipmentLabelParams) => Promise<CreateShipmentLabelResponse>;
