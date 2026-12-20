// getProductVisibility: the listed outlet ids are the ones where the product is hidden.
export interface GetProductVisibilityParams {
  productId: string;
}

export interface GetProductVisibilityResponse {
  success: boolean;
  hiddenOutletIds: string[];
  timestamp: string;
}

export type GetProductVisibility = (params: GetProductVisibilityParams) => Promise<GetProductVisibilityResponse>;
