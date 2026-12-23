import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  MOCK_BOOKINGS,
  MOCK_BOOKING_RULES,
  MOCK_PRODUCT_HAIRCUT,
  resetMockCart,
  setMockDatabase,
  type MockBookingRules,
} from '../../demo/database';
import { mockGetBookingAvailability } from './mock';
import { mockHoldBooking } from '../hold-booking/mock';

vi.spyOn(console, 'log').mockImplementation(() => undefined);

const bookingsBefore = MOCK_BOOKINGS.length;
afterEach(() => {
  MOCK_BOOKINGS.splice(bookingsBefore);
  MOCK_BOOKING_RULES.splice(0);
  resetMockCart();
});

/** A class every day of the week, 07:00–08:00 and 18:00–19:00, twelve places each. */
const CLASS_RULES: MockBookingRules = {
  id: MOCK_PRODUCT_HAIRCUT.bookingRulesId!,
  ratePeriod: 'session',
  slot: {},
  window: {},
  availability: {},
  sessions: {
    sold: 'session',
    spots: 12,
    weekly: [0, 1, 2, 3, 4, 5, 6].flatMap((weekday) => [
      { weekday, startMinute: 7 * 60, endMinute: 8 * 60 },
      { weekday, startMinute: 18 * 60, endMinute: 19 * 60 },
    ]),
  },
};

const twoWeeks = () => mockGetBookingAvailability({ productId: MOCK_PRODUCT_HAIRCUT._id!, days: 14 });

describe('getBookingAvailability mock — dataset Booking rules', () => {
  it('keeps the built-in 30-minute appointment grid when the dataset brings no rules', async () => {
    const { availability } = await twoWeeks();
    expect(availability?.bookingMethod).toBeUndefined();
    expect(availability?.ratePeriod).toBe('slot');
    const first = availability!.slots[0]!;
    expect(Date.parse(first.endAt) - Date.parse(first.startAt)).toBe(30 * 60_000);
  });

  it('answers a session rule with scheduled sessions and their places', async () => {
    setMockDatabase({ bookingRules: [CLASS_RULES] });
    const { availability } = await twoWeeks();
    expect(availability?.bookingMethod).toBe('sessions');
    expect(availability?.ratePeriod).toBe('session');
    expect(availability!.slots.length).toBeGreaterThanOrEqual(13 * 2);
    for (const slot of availability!.slots) {
      expect(typeof slot.startAt).toBe('string');
      expect(Date.parse(slot.endAt) - Date.parse(slot.startAt)).toBe(60 * 60_000);
      expect(slot.resources[0]!.capacity).toBe(12);
    }
  });

  it('sells several places in one session and refuses the one that does not fit', async () => {
    setMockDatabase({ bookingRules: [CLASS_RULES] });
    const session = (await twoWeeks()).availability!.slots.find((slot) => slot.canStart && slot.free > 0)!;
    const resourceId = session.resources[0]!.resourceId;
    const ask = { productId: MOCK_PRODUCT_HAIRCUT._id!, resourceId, startAt: session.startAt, endAt: session.endAt };

    expect((await mockHoldBooking({ ...ask, qty: 5 })).success).toBe(true);
    expect((await mockHoldBooking({ ...ask, qty: 5 })).success).toBe(true);
    expect((await mockHoldBooking({ ...ask, qty: 5 })).success).toBe(false);

    const after = (await twoWeeks()).availability!.slots.find((slot) => slot.startAt === session.startAt)!;
    expect(after.resources.find((entry) => entry.resourceId === resourceId)!.free).toBe(2);
  });
});
