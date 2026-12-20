import { CFProductVariant } from '../../CommonTypes';

// previewVariants: pure math, no writes. The variant matrix a flow shows as a live
// preview table while options are picked, with a stable dedup key ("Color:Red|Size:S")
// and client-side ids for new combos.
export interface PreviewVariantsParams {
  selectedOptions: { name: string; values: string[] }[];
  existingVariants?: CFProductVariant[];
  defaults: { price: number; outletIds: string[] };
}

export interface PreviewVariantsResponse {
  success: boolean;
  /** New combos as ready-to-submit variant docs (client-generated _id, inventory seeds {outletId, stock: 0}). Attributes always carry concrete values (generated from selectedOptions), so they feed saveProduct's variants.add without narrowing. */
  additions: (Omit<CFProductVariant, '_id' | 'attributes'> & {
    _id: string;
    attributes: { name: string; value: string }[];
  })[];
  /** Existing variants whose combos survive the new option set. */
  existing: CFProductVariant[];
  /** Ids of attribute-less placeholder variants that should be deleted when additions land. */
  autoDeleteIds: string[];
  timestamp: string;
}

export type PreviewVariants = (params: PreviewVariantsParams) => Promise<PreviewVariantsResponse>;
