import { commandFrameClient } from '../../client';

import type {
  CFDeletableProductSetupType,
  DeleteProductSetup,
  DeleteProductSetupParams,
  DeleteProductSetupResponse,
} from './types';

export const deleteProductSetup: DeleteProductSetup = async <T extends CFDeletableProductSetupType>(
  params: DeleteProductSetupParams<T>,
) => {
  return await commandFrameClient.call<DeleteProductSetupParams<T>, DeleteProductSetupResponse<T>>(
    'deleteProductSetup',
    params,
  );
};
