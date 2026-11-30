import { MOCK_SHIPMENTS } from '../../demo/shipments';
import type { GetShipments, GetShipmentsParams, GetShipmentsResponse } from './types';

/** Standalone mock: the demo shipments, filtered like the host filters them, on one page. */
export const mockGetShipments: GetShipments = async (params?: GetShipmentsParams): Promise<GetShipmentsResponse> => {
  console.log('[Mock] getShipments called', params);
  const shipments = MOCK_SHIPMENTS.filter(
    (shipment) =>
      (!params?.status || shipment.status === params.status) &&
      (!params?.orderId || shipment.orderId === params.orderId),
  );
  return { success: true, shipments };
};
