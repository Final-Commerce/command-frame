import { SYSTEM_FAMILIES, SYSTEM_UNITS } from '@final-commerce/common';
import type { CFProductSetupRecord, CFProductSetupType } from './records';

/** The mocks' setup records, by type then id. Seeded units and families are read from common, never stored. */
interface StoredRecord {
  id: string;
  isDeleted: boolean;
  record: object;
}
const store = new Map<CFProductSetupType, Map<string, StoredRecord>>();

const bucket = (type: CFProductSetupType): Map<string, StoredRecord> => {
  if (!store.has(type)) store.set(type, new Map());
  return store.get(type)!;
};

export function readMockRecord<T extends CFProductSetupType>(type: T, id: string): CFProductSetupRecord<T> | undefined {
  const stored = bucket(type).get(id);
  return stored && !stored.isDeleted ? (stored.record as CFProductSetupRecord<T>) : undefined;
}

export function writeMockRecord<T extends CFProductSetupType>(
  type: T,
  id: string,
  record: CFProductSetupRecord<T>,
): void {
  bucket(type).set(id, { id, isDeleted: false, record });
}

/** Returns false when there was no live record to delete. */
export function deleteMockRecord(type: CFProductSetupType, id: string): boolean {
  const stored = bucket(type).get(id);
  if (!stored || stored.isDeleted) return false;
  stored.isDeleted = true;
  return true;
}

export function listMockRecords<T extends CFProductSetupType>(type: T): CFProductSetupRecord<T>[] {
  const own = [...bucket(type).values()].filter((s) => !s.isDeleted).map((s) => s.record as CFProductSetupRecord<T>);
  if (type === 'unit') return [...(SYSTEM_UNITS as CFProductSetupRecord<T>[]), ...own];
  if (type === 'unitFamily') return [...(SYSTEM_FAMILIES as CFProductSetupRecord<T>[]), ...own];
  return own;
}

export const mockId = (): string =>
  Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
