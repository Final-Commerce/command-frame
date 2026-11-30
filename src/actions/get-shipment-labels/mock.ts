import { MOCK_SHIPMENTS } from '../../demo/shipments';
import type { GetShipmentLabels, GetShipmentLabelsParams, GetShipmentLabelsResponse } from './types';

/** Standalone mock: a placeholder link per parcel of a demo shipment that has its label. */
export const mockGetShipmentLabels: GetShipmentLabels = async (
  params: GetShipmentLabelsParams,
): Promise<GetShipmentLabelsResponse> => {
  console.log('[Mock] getShipmentLabels called', params);
  const shipment = MOCK_SHIPMENTS.find((candidate) => candidate.shipmentId === params.shipmentId);
  if (!shipment) return { success: false, labels: [], reason: 'not_found' };
  if (!shipment.labelReady) return { success: false, labels: [], reason: 'no_label' };
  return {
    success: true,
    labels: shipment.parcels.map((parcel) => ({
      parcel: parcel.parcel,
      trackingNumber: parcel.trackingNumber,
      format: 'pdf',
      url: `https://example.com/labels/${shipment.shipmentId}/${parcel.parcel}.pdf`,
    })),
  };
};
