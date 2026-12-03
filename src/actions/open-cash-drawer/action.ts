/**
 * Open cash drawer action
 * Calls the openCashDrawer action on the parent window
 */

import { commandFrameClient } from '../../client';
import type { OpenCashDrawer, OpenCashDrawerParams, OpenCashDrawerResponse } from './types';

export const openCashDrawer: OpenCashDrawer = async (
  params?: OpenCashDrawerParams,
): Promise<OpenCashDrawerResponse> => {
  return await commandFrameClient.call<OpenCashDrawerParams | undefined, OpenCashDrawerResponse>(
    'openCashDrawer',
    params,
  );
};
