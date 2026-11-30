/**
 * Get shipments action
 * Calls the getShipments action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { GetShipments, GetShipmentsParams, GetShipmentsResponse } from './types';

export const getShipments: GetShipments = async (params?: GetShipmentsParams): Promise<GetShipmentsResponse> => {
  return await commandFrameClient.call<GetShipmentsParams | undefined, GetShipmentsResponse>('getShipments', params);
};
