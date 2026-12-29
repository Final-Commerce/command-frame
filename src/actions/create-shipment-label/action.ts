/**
 * Create shipment label action
 * Calls the createShipmentLabel action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { CreateShipmentLabel, CreateShipmentLabelParams, CreateShipmentLabelResponse } from './types';

export const createShipmentLabel: CreateShipmentLabel = async (
  params: CreateShipmentLabelParams,
): Promise<CreateShipmentLabelResponse> => {
  return await commandFrameClient.call<CreateShipmentLabelParams, CreateShipmentLabelResponse>(
    'createShipmentLabel',
    params,
  );
};
