import { MOCK_HIDDEN_OUTLETS } from '../../demo/database';
import { GetProductVisibility, GetProductVisibilityParams, GetProductVisibilityResponse } from './types';

export const mockGetProductVisibility: GetProductVisibility = async (
  params: GetProductVisibilityParams,
): Promise<GetProductVisibilityResponse> => {
  console.log('[Mock] getProductVisibility called', params);

  // No entry for the product = visible everywhere.
  return {
    success: true,
    hiddenOutletIds: [...(MOCK_HIDDEN_OUTLETS[params.productId] ?? [])],
    timestamp: new Date().toISOString(),
  };
};
