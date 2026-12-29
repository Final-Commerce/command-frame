/**
 * Void shipment label action
 * Calls the voidShipmentLabel action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { VoidShipmentLabel, VoidShipmentLabelParams, VoidShipmentLabelResponse } from './types';

export const voidShipmentLabel: VoidShipmentLabel = async (
  params: VoidShipmentLabelParams,
): Promise<VoidShipmentLabelResponse> => {
  return await commandFrameClient.call<VoidShipmentLabelParams, VoidShipmentLabelResponse>('voidShipmentLabel', params);
};
