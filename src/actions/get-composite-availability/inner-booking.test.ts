import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  MOCK_PRODUCT_HAIRCUT,
  MOCK_PRODUCT_PASTE_TRIO,
  MOCK_PRODUCTS,
  mockCompositeAtOutlet,
  setMockDatabase,
} from '../../demo/database';
import { CFProductType, type CFComposite, type CFProduct } from '../../CommonTypes';
import { mockGetCompositeAvailability } from './mock';
import { mockAddProductToCart } from '../add-product-to-cart/mock';

vi.spyOn(console, 'log').mockImplementation(() => undefined);

// BOM 1.7: a bookable inside an inner composite asks for a date and holds seats like one on the line (kaching B41).
const haircut = MOCK_PRODUCT_HAIRCUT.variants[0]._id;
const CUT_PACKAGE: Omit<CFComposite, 'needsDate'> = {
  available: true,
  basePrice: 5000,
  fromPrice: 5000,
  parts: [
    {
      _id: 'part_cut',
      name: 'Cut',
      required: true,
      min: 1,
      max: 1,
      defaultPick: { itemId: 'item_haircut', variantId: haircut },
      items: [
        {
          _id: 'item_haircut',
          variantId: haircut,
          categoryId: null,
          name: 'Haircut',
          extraCharge: 0,
          quantity: 1,
          cost: 0,
          unavailable: 'by_date',
          choices: [{ productId: MOCK_PRODUCT_HAIRCUT._id, variantId: haircut, name: 'Haircut', attributes: [] }],
        },
      ],
    },
  ],
};
const SALON_DAY: CFProduct = {
  ...MOCK_PRODUCT_PASTE_TRIO,
  _id: 'prod_salon_day',
  name: 'Salon Day',
  variants: [{ ...MOCK_PRODUCT_PASTE_TRIO.variants[0], _id: 'prod_salon_day_var_main', price: 6000 }],
  productType: CFProductType.COMPOSITE,
  modifiers: [],
  composite: {
    available: true,
    basePrice: 6000,
    fromPrice: 6000,
    parts: [
      {
        _id: 'part_package',
        name: 'Package',
        required: true,
        min: 1,
        max: 1,
        defaultPick: { itemId: 'item_cut_package', variantId: 'prod_cut_package_var_main' },
        items: [
          {
            _id: 'item_cut_package',
            variantId: 'prod_cut_package_var_main',
            categoryId: null,
            name: 'Cut package',
            extraCharge: 0,
            quantity: 1,
            cost: 0,
            unavailable: null,
            choices: [
              {
                productId: 'prod_cut_package',
                variantId: 'prod_cut_package_var_main',
                name: 'Cut package',
                attributes: [],
              },
            ],
            composite: CUT_PACKAGE,
          },
        ],
      },
    ],
  },
};

const defaults = [...MOCK_PRODUCTS];
beforeAll(() => setMockDatabase({ products: [...defaults, SALON_DAY] }));
afterAll(() => setMockDatabase({ products: defaults }));
const variantId = SALON_DAY.variants[0]._id;
const cutPackage = (cut: Record<string, unknown>) => ({
  itemId: 'item_cut_package',
  variantId: 'prod_cut_package_var_main',
  picks: [[{ itemId: 'item_haircut', variantId: haircut, ...cut }]],
});

describe('BOM 1.7 mock: a bookable inside an inner composite', () => {
  it('makes the outer composite ask for a date', () => {
    expect(mockCompositeAtOutlet(SALON_DAY.composite!).needsDate).toBe(true);
  });

  it("getCompositeAvailability counts the inner composite's picks; without them none is booked", async () => {
    expect(await mockGetCompositeAvailability({ variantId, composite: [cutPackage({})] })).toMatchObject({
      success: true,
    });
    const bare = [{ itemId: 'item_cut_package', variantId: 'prod_cut_package_var_main' }];
    expect(await mockGetCompositeAvailability({ variantId, composite: bare })).toMatchObject({
      success: false,
      reason: 'Salon Day: none of these picks is booked for a date',
    });
  });

  it("a resource on the inner composite's pick is refused in the host's words", async () => {
    const compositeSlot = { startAt: '2026-12-01T10:00:00.000Z' };
    expect(
      await mockAddProductToCart({ variantId, composite: [cutPackage({ resourceId: 'r-1' })], compositeSlot }),
    ).toMatchObject({ success: false, reason: "Cut package: a resource is chosen on the line's own picks only" });
  });
});
