import { commandFrameClient } from '../../client';
import type { CFProductSetupType } from './records';
import type { SaveProductSetup, SaveProductSetupParams, SaveProductSetupResponse } from './types';

export const saveProductSetup: SaveProductSetup = async <T extends CFProductSetupType>(
  params: SaveProductSetupParams<T>,
) => {
  return await commandFrameClient.call<SaveProductSetupParams<T>, SaveProductSetupResponse<T>>(
    'saveProductSetup',
    params,
  );
};
