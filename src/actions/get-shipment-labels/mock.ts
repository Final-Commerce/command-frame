import { MOCK_SHIPMENTS } from '../../demo/shipments';
import type { GetShipmentLabels, GetShipmentLabelsParams, GetShipmentLabelsResponse } from './types';

/** A 1 x 1 white PNG: the mock has no label to draw. */
const MOCK_LABEL_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGP4DwABAQEAsTj2FAAAAABJRU5ErkJggg==';

/** Standalone mock: a placeholder link per parcel of a demo shipment that has its label. */
export const mockGetShipmentLabels: GetShipmentLabels = async (
  params: GetShipmentLabelsParams,
): Promise<GetShipmentLabelsResponse> => {
  console.log('[Mock] getShipmentLabels called', params);
  const shipment = MOCK_SHIPMENTS.find((candidate) => candidate.shipmentId === params.shipmentId);
  if (!shipment) return { success: false, labels: [], reason: 'not_found' };
  if (!shipment.labelReady) return { success: false, labels: [], reason: 'no_label' };
  if (params.as === 'image') {
    return {
      success: true,
      labels: [],
      pictures: shipment.parcels.map((parcel) => ({
        parcel: parcel.parcel,
        trackingNumber: parcel.trackingNumber,
        format: 'png',
        dpi: 203,
        image: MOCK_LABEL_PNG,
      })),
      customsPages: [],
    };
  }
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
