import { MOCK_SHIPMENTS } from '../../demo/shipments';
import type { GetShipmentLabelPrice, GetShipmentLabelPriceParams, GetShipmentLabelPriceResponse } from './types';

/** Standalone mock: a demo shipment that waits for a label would get the service it was sold with. */
export const mockGetShipmentLabelPrice: GetShipmentLabelPrice = async (
  params: GetShipmentLabelPriceParams,
): Promise<GetShipmentLabelPriceResponse> => {
  console.log('[Mock] getShipmentLabelPrice called', params);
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
  return {
    success: true,
    price: {
      carrier: shipment.carrier,
      carrierLabel: shipment.carrierLabel,
      service: shipment.service ?? '',
      serviceName: null,
      shopperPaid: 1499,
      currency: 'CAD',
      parcels: shipment.parcels.length,
      packages: shipment.parcels.map((parcel) => ({
        box: 'Small box',
        size: { lengthMm: 300, widthMm: 200, heightMm: 100 },
        weightG: parcel.weightG,
      })),
      serviceChanged: false,
      sold: null,
    },
  };
};
