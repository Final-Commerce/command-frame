/**
 * Get shipment label price action
 * Calls the getShipmentLabelPrice action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { GetShipmentLabelPrice, GetShipmentLabelPriceParams, GetShipmentLabelPriceResponse } from './types';

export const getShipmentLabelPrice: GetShipmentLabelPrice = async (
  params: GetShipmentLabelPriceParams,
): Promise<GetShipmentLabelPriceResponse> => {
  return await commandFrameClient.call<GetShipmentLabelPriceParams, GetShipmentLabelPriceResponse>(
    'getShipmentLabelPrice',
    params,
  );
};
