/**
 * Get shipment labels action
 * Calls the getShipmentLabels action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { GetShipmentLabels, GetShipmentLabelsParams, GetShipmentLabelsResponse } from './types';

export const getShipmentLabels: GetShipmentLabels = async (
  params: GetShipmentLabelsParams,
): Promise<GetShipmentLabelsResponse> => {
  return await commandFrameClient.call<GetShipmentLabelsParams, GetShipmentLabelsResponse>('getShipmentLabels', params);
};
