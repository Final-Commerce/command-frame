import type { CFProductSetupRecord, CFProductSetupType } from '../save-product-setup/records';

/** Categories are read with `getCategories`, custom stock actions with `getCustomStockActions`. */
export type CFListableProductSetupType = Exclude<CFProductSetupType, 'category' | 'customStockAction'>;

export interface GetProductSetupParams<T extends CFListableProductSetupType = CFListableProductSetupType> {
  type: T;
  /** Only these records. Omit for all of them. */
  ids?: string[];
}

export interface GetProductSetupResponse<T extends CFListableProductSetupType = CFListableProductSetupType> {
  success: boolean;
  type: T;
  /** Live records. Units and unit families include the seeded ones, which have `companyId: null`. */
  records: CFProductSetupRecord<T>[];
  timestamp: string;
}

export type GetProductSetup = <T extends CFListableProductSetupType>(
  params: GetProductSetupParams<T>,
) => Promise<GetProductSetupResponse<T>>;
