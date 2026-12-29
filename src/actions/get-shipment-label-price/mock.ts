import { MOCK_SHIPMENTS } from '../../demo/shipments';
import type { GetShipmentLabelPrice, GetShipmentLabelPriceParams, GetShipmentLabelPriceResponse } from './types';

/** Standalone mock: a demo shipment that waits for a label would get the service it was sold with. */
export const mockGetShipmentLabelPrice: GetShipmentLabelPrice = async (
  params: GetShipmentLabelPriceParams,
): Promise<GetShipmentLabelPriceResponse> => {
  console.log('[Mock] getShipmentLabelPrice called', params);
  const shipment = MOCK_SHIPMENTS.find((candidate) => candidate.shipmentId === params.shipmentId);
  if (!shipment) return { success: false, reason: 'not_found' };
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
      serviceChanged: false,
      sold: null,
    },
  };
};
