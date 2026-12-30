import { MOCK_SHIPMENTS } from '../../demo/shipments';
import type { CreateShipmentLabel, CreateShipmentLabelParams, CreateShipmentLabelResponse } from './types';

/** Standalone mock: the demo shipment that waits for a label gets one; nothing is kept. */
export const mockCreateShipmentLabel: CreateShipmentLabel = async (
  params: CreateShipmentLabelParams,
): Promise<CreateShipmentLabelResponse> => {
  console.log('[Mock] createShipmentLabel called', params);
  const shipment = MOCK_SHIPMENTS.find((candidate) => candidate.shipmentId === params.shipmentId);
  if (!shipment) return { success: false, reason: 'not_found' };
  if (shipment.attention?.reason === 'label_unknown') {
    return {
      success: false,
      reason: 'refused',
      message:
        'A label may already have been made for this parcel. Final support is checking it with the carrier. No new label can be created until then.',
    };
  }
  if (shipment.labelReady) {
    return { success: false, reason: 'refused', message: 'This shipment already has a label.' };
  }
  const parcels = shipment.parcels.map((parcel) => ({ ...parcel, trackingNumber: `MOCK${parcel.parcel}` }));
  return {
    success: true,
    shipment: {
      ...shipment,
      status: 'label_created',
      parcels,
      trackingNumbers: parcels.map((parcel) => parcel.trackingNumber),
      labelReady: true,
    },
  };
};
