import type { CFProductSetupRecord, CFProductSetupType, CFProductSetups } from './records';

/** Without `id` a record of `type` is created from `fields`; with one, only the fields sent change. */
export type SaveProductSetupParams<T extends CFProductSetupType = CFProductSetupType> = {
  [K in T]:
    | { type: K; id?: undefined; fields: CFProductSetups[K]['create'] }
    | { type: K; id: string; fields: CFProductSetups[K]['edit'] };
}[T];

export interface SaveProductSetupResponse<T extends CFProductSetupType = CFProductSetupType> {
  success: boolean;
  type: T;
  /** The record as saved. */
  record: CFProductSetupRecord<T>;
  timestamp: string;
}

export type SaveProductSetup = <T extends CFProductSetupType>(
  params: SaveProductSetupParams<T>,
) => Promise<SaveProductSetupResponse<T>>;
