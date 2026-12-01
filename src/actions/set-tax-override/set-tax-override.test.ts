import { beforeEach, describe, expect, it, vi } from 'vitest';
import { setTaxOverride } from './action';
import { mockSetTaxOverride } from './mock';
import { mockAddCustomSale } from '../add-custom-sale/mock';
import { mockGetCurrentCart } from '../get-current-cart/mock';
import { MOCK_CART, MOCK_STATION, MOCK_USER, resetMockCart } from '../../demo/database';

vi.mock('../../client', () => ({
  commandFrameClient: {
    call: vi.fn(),
  },
}));

import { commandFrameClient } from '../../client';

const mockCall = vi.mocked(commandFrameClient).call;

const seedCart = () => {
  resetMockCart();
  MOCK_CART.products = [
    { id: 'p-cut', internalId: 'line-cut', name: 'Haircut', price: 4000, quantity: 1, taxTableId: 'hst' } as never,
    { id: 'p-wax', internalId: 'line-wax', name: 'Wax', price: 1500, quantity: 1, taxTableId: 'hst' } as never,
  ];
  MOCK_CART.reservations = [{ internalId: 'booking-1', name: 'Beard trim', price: 2000, total: 2000 } as never];
  MOCK_CART.customSales = [{ id: 'cs-1', name: 'Tip jar', applyTaxes: true, quantity: 1, price: 500 } as never];
};

const lines = () => [...MOCK_CART.products, ...(MOCK_CART.reservations ?? []), ...(MOCK_CART.customSales ?? [])];

describe('setTaxOverride action', () => {
  it('calls commandFrameClient with setTaxOverride and params', async () => {
    mockCall.mockResolvedValue({ success: true });

    await setTaxOverride({ internalId: 'line-cut', taxOff: true, note: 'Status card' });

    expect(mockCall).toHaveBeenCalledWith('setTaxOverride', {
      internalId: 'line-cut',
      taxOff: true,
      note: 'Status card',
    });
  });
});

describe('setTaxOverride mock', () => {
  beforeEach(seedCart);

  it('turns tax off on one line, recorded as not charged by staff, and getCurrentCart shows it', async () => {
    const response = await mockSetTaxOverride({ internalId: 'line-cut', taxOff: true, note: '  Status card  ' });

    expect(response).toMatchObject({ success: true, internalId: 'line-cut', taxOff: true });
    expect(response.taxOverride).toMatchObject({
      treatment: 'not_charged',
      source: 'staff',
      userId: MOCK_USER.id,
      stationId: MOCK_STATION._id,
      note: 'Status card',
    });

    const { cart } = await mockGetCurrentCart();
    expect(cart.products[0].taxOverride?.treatment).toBe('not_charged');
    expect(cart.products[1].taxOverride).toBeUndefined();
    expect(cart.taxOverride).toBeUndefined();
  });

  it('reaches bookings and custom sales by their ids', async () => {
    await mockSetTaxOverride({ internalId: 'booking-1', taxOff: true });
    await mockSetTaxOverride({ internalId: 'cs-1', taxOff: true });

    expect(MOCK_CART.reservations![0].taxOverride?.source).toBe('staff');
    expect(MOCK_CART.customSales![0].taxOverride?.source).toBe('staff');
    // Turning tax off never rewrites what the custom sale asked for.
    expect(MOCK_CART.customSales![0].applyTaxes).toBe(true);
  });

  it('turns tax back on for a line', async () => {
    await mockSetTaxOverride({ internalId: 'line-cut', taxOff: true });
    const response = await mockSetTaxOverride({ internalId: 'line-cut', taxOff: false });

    expect(response.taxOverride).toBeNull();
    expect(MOCK_CART.products[0].taxOverride).toBeUndefined();
  });

  it('turns tax off for the whole sale, on the cart and every line, and back on for all of them', async () => {
    const off = await mockSetTaxOverride({ taxOff: true });

    expect(off.internalId).toBeNull();
    expect(MOCK_CART.taxOverride?.treatment).toBe('not_charged');
    expect(lines().every((line) => line.taxOverride?.treatment === 'not_charged')).toBe(true);

    await mockSetTaxOverride({ taxOff: false });

    expect(MOCK_CART.taxOverride).toBeUndefined();
    expect(lines().every((line) => line.taxOverride === undefined)).toBe(true);
  });

  it('refuses to tax one line again while the whole sale is off, and changes nothing', async () => {
    await mockSetTaxOverride({ taxOff: true });
    await expect(mockSetTaxOverride({ internalId: 'line-wax', taxOff: false })).rejects.toThrow(
      'Turn the whole sale back on first',
    );
    expect(MOCK_CART.taxOverride?.treatment).toBe('not_charged');
    expect(lines().every((line) => line.taxOverride?.treatment === 'not_charged')).toBe(true);
  });

  it("keeps a line's own earlier record when the whole sale is turned off", async () => {
    await mockSetTaxOverride({ internalId: 'line-cut', taxOff: true, note: 'Status card' });
    await mockSetTaxOverride({ taxOff: true });
    expect(MOCK_CART.products[0].taxOverride?.note).toBe('Status card');
    expect(MOCK_CART.products[1].taxOverride).toEqual(MOCK_CART.taxOverride);
  });

  it('refuses an internalId that is passed but empty, rather than changing the whole sale', async () => {
    for (const internalId of [undefined, null, '']) {
      await expect(mockSetTaxOverride({ internalId, taxOff: true } as never)).rejects.toThrow('omit the key');
    }
    expect(MOCK_CART.taxOverride).toBeUndefined();
  });

  it('drops a blank note and, when turning tax off, refuses one over 500 characters or one that is not text', async () => {
    const blank = await mockSetTaxOverride({ internalId: 'line-cut', taxOff: true, note: '   ' });
    expect(blank.taxOverride).not.toHaveProperty('note');

    await expect(mockSetTaxOverride({ internalId: 'line-cut', taxOff: true, note: 'x'.repeat(501) })).rejects.toThrow(
      'longer than 500 characters',
    );
    await expect(mockSetTaxOverride({ internalId: 'line-cut', taxOff: true, note: 42 as never })).rejects.toThrow(
      'note must be text',
    );
  });

  it('ignores the note when turning tax back on, as the host does', async () => {
    await mockSetTaxOverride({ internalId: 'line-cut', taxOff: true });
    const on = await mockSetTaxOverride({ internalId: 'line-cut', taxOff: false, note: 'x'.repeat(501) });
    expect(on).toMatchObject({ success: true, taxOverride: null });
    expect(MOCK_CART.products[0].taxOverride).toBeUndefined();
  });

  it('in whole-sale mode stamps a line added afterwards, and leaves new lines alone otherwise', async () => {
    await mockSetTaxOverride({ taxOff: true });
    const added = await mockAddCustomSale({ label: 'Gift wrap', price: 300 });
    const sale = MOCK_CART.customSales!.find((line) => line.id === added.customSaleId);
    expect(sale?.taxOverride).toEqual(MOCK_CART.taxOverride);

    await mockSetTaxOverride({ taxOff: false });
    const later = await mockAddCustomSale({ label: 'Card', price: 200 });
    expect(MOCK_CART.customSales!.find((line) => line.id === later.customSaleId)?.taxOverride).toBeUndefined();
  });

  it('refuses an unknown line and a missing taxOff', async () => {
    await expect(mockSetTaxOverride({ internalId: 'nope', taxOff: true })).rejects.toThrow(
      'no cart line with internalId "nope"',
    );
    await expect(mockSetTaxOverride({ internalId: 'line-cut' } as never)).rejects.toThrow('taxOff must be true');
  });
});
