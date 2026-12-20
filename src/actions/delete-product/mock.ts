import { MOCK_PRODUCTS } from '../../demo/database';
import { DeleteProduct, DeleteProductParams, DeleteProductResponse } from './types';

export const mockDeleteProduct: DeleteProduct = async (params: DeleteProductParams): Promise<DeleteProductResponse> => {
  console.log('[Mock] deleteProduct called', params);
  if (!params?.productId) throw new Error('productId is required');

  const index = MOCK_PRODUCTS.findIndex((p) => p._id === params.productId);
  if (index === -1) throw new Error(`deleteProduct: product ${params.productId} not found`);
  const [product] = MOCK_PRODUCTS.splice(index, 1);

  return {
    success: true,
    productId: product._id,
    deletedVariantIds: product.variants.map((v) => v._id),
    timestamp: new Date().toISOString(),
  };
};
