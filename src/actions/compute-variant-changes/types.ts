import { CFProductVariant } from '../../CommonTypes';
import type { CFVariantChanges } from '../save-product/types';

/**
 * computeVariantChanges: a pure diff for edit saves. No writes. The result is the shape
 * `saveProduct({ productId, variants: { change } })` takes.
 */
export interface ComputeVariantChangesParams {
  original: CFProductVariant[];
  edited: CFProductVariant[];
}

export interface ComputeVariantChangesResponse {
  success: boolean;
  /**
   * One entry per variant that differs, ready for `saveProduct`'s `variants.change`. Each `changes` holds
   * only the `CFVariantChanges` keys whose value differs. Never `inventory`: stock goes through
   * `adjustInventory`. A cleared `costPrice` or `stockVariantId` is `null`.
   */
  changes: { _id: string; changes: CFVariantChanges }[];
  timestamp: string;
}

export type ComputeVariantChanges = (params: ComputeVariantChangesParams) => Promise<ComputeVariantChangesResponse>;
