import { commandFrameClient } from '../../client';
import type { SaveProduct, SaveProductParams, SaveProductResponse } from './types';

export const saveProduct: SaveProduct = async (params) => {
  return await commandFrameClient.call<SaveProductParams, SaveProductResponse>('saveProduct', params);
};
