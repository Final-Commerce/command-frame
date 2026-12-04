// Soft delete; cascades to variants ONLY (§6.6).
export interface DeleteProductParams {
  productId: string;
}

export interface DeleteProductResponse {
  success: boolean;
  /**
   * Optional so a host that answered deleteProduct before these fields (Manage) keeps compiling;
   * the POS always sets both.
   */
  productId?: string;
  deletedVariantIds?: string[];
  timestamp: string;
}

export type DeleteProduct = (params: DeleteProductParams) => Promise<DeleteProductResponse>;
