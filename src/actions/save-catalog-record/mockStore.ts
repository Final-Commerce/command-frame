import { SYSTEM_FAMILIES, SYSTEM_UNITS } from '@final-commerce/common';
import type { CFCatalogRecord, CFCatalogRecordType } from './records';

/** The mocks' catalog records, by type then id. Seeded units and families are read from common, never stored. */
interface StoredRecord {
  id: string;
  isDeleted: boolean;
  record: object;
}
const store = new Map<CFCatalogRecordType, Map<string, StoredRecord>>();

const bucket = (type: CFCatalogRecordType): Map<string, StoredRecord> => {
  if (!store.has(type)) store.set(type, new Map());
  return store.get(type)!;
};

export function readMockRecord<T extends CFCatalogRecordType>(type: T, id: string): CFCatalogRecord<T> | undefined {
  const stored = bucket(type).get(id);
  return stored && !stored.isDeleted ? (stored.record as CFCatalogRecord<T>) : undefined;
}

export function writeMockRecord<T extends CFCatalogRecordType>(type: T, id: string, record: CFCatalogRecord<T>): void {
  bucket(type).set(id, { id, isDeleted: false, record });
}

/** Returns false when there was no live record to delete. */
export function deleteMockRecord(type: CFCatalogRecordType, id: string): boolean {
  const stored = bucket(type).get(id);
  if (!stored || stored.isDeleted) return false;
  stored.isDeleted = true;
  return true;
}

export function listMockRecords<T extends CFCatalogRecordType>(type: T): CFCatalogRecord<T>[] {
  const own = [...bucket(type).values()].filter((s) => !s.isDeleted).map((s) => s.record as CFCatalogRecord<T>);
  if (type === 'unit') return [...(SYSTEM_UNITS as CFCatalogRecord<T>[]), ...own];
  if (type === 'unitFamily') return [...(SYSTEM_FAMILIES as CFCatalogRecord<T>[]), ...own];
  return own;
}

export const mockId = (): string =>
  Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
