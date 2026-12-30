import { MOCK_SHIPMENTS, MOCK_SHIPMENT_ORDERS } from '../../demo/shipments';
import type { GetShipments, GetShipmentsParams, GetShipmentsResponse } from './types';

/** Standalone mock: the demo shipments, filtered like the host filters them, on one page. */
export const mockGetShipments: GetShipments = async (params?: GetShipmentsParams): Promise<GetShipmentsResponse> => {
  console.log('[Mock] getShipments called', params);
  const shipments = MOCK_SHIPMENTS.filter(
    (shipment) =>
      (!params?.status || shipment.status === params.status) &&
      (!params?.orderId || shipment.orderId === params.orderId) &&
      (params?.manual === undefined || (shipment.carrier === 'manual') === params.manual) &&
      (params?.attention === undefined || (shipment.attention !== null) === params.attention),
  );
  if (!params?.withOrder) return { success: true, shipments };
  return {
    success: true,
    shipments: shipments.map((shipment) => ({ ...shipment, order: MOCK_SHIPMENT_ORDERS[shipment.shipmentId] ?? null })),
  };
};
