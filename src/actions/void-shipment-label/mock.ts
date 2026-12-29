import { MOCK_SHIPMENTS } from '../../demo/shipments';
import type { VoidShipmentLabel, VoidShipmentLabelParams, VoidShipmentLabelResponse } from './types';

/** Standalone mock: the demo shipment that has its label waits for one again; nothing is kept. */
export const mockVoidShipmentLabel: VoidShipmentLabel = async (
  params: VoidShipmentLabelParams,
): Promise<VoidShipmentLabelResponse> => {
  console.log('[Mock] voidShipmentLabel called', params);
  const shipment = MOCK_SHIPMENTS.find((candidate) => candidate.shipmentId === params.shipmentId);
  if (!shipment) return { success: false, reason: 'not_found' };
  if (!shipment.labelReady) {
    return { success: false, reason: 'refused', message: 'This shipment has no label.' };
  }
  return {
    success: true,
    shipment: {
      ...shipment,
      status: 'awaiting_label',
      parcels: shipment.parcels.map((parcel) => ({ ...parcel, trackingNumber: null })),
      trackingNumbers: [],
      labelReady: false,
    },
  };
};
