import type { SetTaxOverride, SetTaxOverrideParams, SetTaxOverrideResponse } from './types';
import { TAX_OVERRIDE_NOTE_MAX, type CFTaxOverride } from '../../CommonTypes';
import { MOCK_CART, MOCK_STATION, MOCK_USER, mockPublishEvent, safeSerialize } from '../../demo/database';

type OverridableLine = { taxOverride?: CFTaxOverride };

/** Every line of the demo cart that can carry an override: products, bookings, custom sales — keyed as getCurrentCart returns them. */
const cartLines = (): { key: string; line: OverridableLine }[] => [
  ...MOCK_CART.products.map((line) => ({ key: line.internalId ?? line.id, line })),
  ...(MOCK_CART.reservations ?? []).map((line) => ({ key: line.internalId, line })),
  ...(MOCK_CART.customSales ?? []).map((line) => ({ key: line.id, line })),
];

/**
 * Whole-sale mode: a line added while tax is off for the whole sale comes in untaxed, as on the host.
 * Called by the mock add-product, add-custom-sale and add-booking paths. Copies the record only; the
 * mock computes no tax.
 */
export function stampWholeSaleTaxOverride(): void {
  const record = MOCK_CART.taxOverride;
  if (!record) return;
  for (const { line } of cartLines()) {
    if (!line.taxOverride) line.taxOverride = { ...record };
  }
}

/** The note as the host takes it: trimmed, undefined when blank, refused when not text or too long. */
function noteOf(note: unknown): string | undefined {
  if (note === undefined || note === null) return undefined;
  if (typeof note !== 'string') throw new Error('setTaxOverride: note must be text');
  const trimmed = note.trim();
  if (trimmed.length > TAX_OVERRIDE_NOTE_MAX) {
    throw new Error(`setTaxOverride: note is longer than ${TAX_OVERRIDE_NOTE_MAX} characters`);
  }
  return trimmed || undefined;
}

/**
 * The demo host records the override exactly where the real host does (each line, and the cart in
 * whole-sale mode) so a flow can render it, but — like every other mock — it computes no tax.
 */
export const mockSetTaxOverride: SetTaxOverride = async (
  params: SetTaxOverrideParams,
): Promise<SetTaxOverrideResponse> => {
  console.log('[Mock] setTaxOverride called', params);

  if (!params || typeof params.taxOff !== 'boolean') {
    throw new Error('setTaxOverride: taxOff must be true (turn tax off) or false (turn it back on)');
  }
  // Only a tax-off records a note, so only a tax-off checks it (as the host does).
  const note = params.taxOff ? noteOf(params.note) : undefined;

  if (params.taxOff && !MOCK_USER?.id) {
    throw new Error(
      'setTaxOverride: no one is signed in on this till, so there is no one to record as turning tax off',
    );
  }

  const timestamp = new Date().toISOString();
  const record: CFTaxOverride | null = params.taxOff
    ? {
        treatment: 'not_charged',
        source: 'staff',
        userId: MOCK_USER.id,
        at: timestamp,
        stationId: MOCK_STATION?._id ?? null,
        ...(note ? { note } : {}),
      }
    : null;

  if ('internalId' in params && (typeof params.internalId !== 'string' || !params.internalId)) {
    throw new Error("setTaxOverride: internalId must be a cart line's id; omit the key to change the whole sale");
  }
  const internalId = params.internalId ?? null;
  if (internalId !== null && !params.taxOff && MOCK_CART.taxOverride) {
    throw new Error(
      'setTaxOverride: tax is off for the whole sale. Turn the whole sale back on first (omit internalId), ' +
        'then turn tax off on the lines that should stay untaxed.',
    );
  }
  const lines = cartLines();

  if (internalId === null) {
    if (record) MOCK_CART.taxOverride = record;
    else delete MOCK_CART.taxOverride;
    for (const { line } of lines) {
      // A line already untaxed keeps its own record (who, when, note); turning the sale on clears them all.
      if (record) line.taxOverride ??= { ...record };
      else delete line.taxOverride;
    }
  } else {
    const target = lines.find((entry) => entry.key === internalId);
    if (!target) {
      throw new Error(
        `setTaxOverride: no cart line with internalId "${internalId}". Pass a product's or booking's internalId, ` +
          `or a custom sale's id, as getCurrentCart returns them; omit internalId for the whole sale.`,
      );
    }
    if (record) target.line.taxOverride = record;
    else delete target.line.taxOverride;
  }

  mockPublishEvent('cart', 'tax-override-changed', {
    internalId,
    taxOverride: record,
    cart: safeSerialize(MOCK_CART),
  });

  return { success: true, internalId, taxOff: params.taxOff, taxOverride: record, timestamp };
};
