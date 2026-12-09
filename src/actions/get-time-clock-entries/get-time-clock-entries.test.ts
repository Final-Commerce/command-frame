import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockGetTimeClockEntries } from './mock';
import { MAX_TIME_CLOCK_DAYS } from './types';

vi.spyOn(console, 'log').mockImplementation(() => undefined);

describe('getTimeClockEntries mock (FT-369)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Mid-afternoon on 2026-11-30: Mario (09:00–17:00) is still on shift, Luigi (16:00–23:00) too.
    vi.setSystemTime(new Date('2026-11-30T16:30:00.000Z'));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns completed shifts for each day in the inclusive range, oldest first', async () => {
    const res = await mockGetTimeClockEntries({ from: '2026-11-28', to: '2026-11-29' });
    expect(res.rangeStart).toBe('2026-11-28T00:00:00.000Z');
    expect(res.rangeEnd).toBe('2026-11-30T00:00:00.000Z');
    expect(res.entries.map((e) => `${e.employeeId}@${e.clockInTime.slice(0, 13)}`)).toEqual([
      'user_mario@2026-11-28T09',
      'user_luigi@2026-11-28T16',
      'user_mario@2026-11-29T09',
      'user_luigi@2026-11-29T16',
    ]);
    expect(res.entries.every((e) => e.status === 'completed' && e.clockOutTime)).toBe(true);
    // 8h shift minus a 30 min break.
    expect(res.entries[0].workedMs).toBe(7.5 * 3_600_000);
  });

  it('defaults to a single day when to is omitted, and leaves out running shifts', async () => {
    const res = await mockGetTimeClockEntries({ from: '2026-11-30' });
    expect(res.entries).toEqual([]);
  });

  it("status 'all' includes shifts still running, with no clock-out", async () => {
    const res = await mockGetTimeClockEntries({ from: '2026-11-30', status: 'all' });
    expect(res.entries.map((e) => [e.employeeId, e.status, e.clockOutTime])).toEqual([
      ['user_mario', 'open', null],
      ['user_luigi', 'open', null],
    ]);
  });

  it('filters by employee, current role and outlet', async () => {
    const day = { from: '2026-11-29' };
    expect((await mockGetTimeClockEntries({ ...day, employeeIds: ['user_luigi'] })).entries).toHaveLength(1);
    const byRole = await mockGetTimeClockEntries({ ...day, roleIds: ['role_manager'] });
    expect(byRole.entries.map((e) => [e.employeeId, e.roleName])).toEqual([['user_mario', 'Manager']]);
    expect((await mockGetTimeClockEntries({ ...day, outletId: 'outlet_elsewhere' })).entries).toEqual([]);
  });

  it('rejects a malformed or reversed range', async () => {
    await expect(mockGetTimeClockEntries({ from: '2026-11-29T00:00:00Z' })).rejects.toThrow(/TIME_CLOCK_INVALID_RANGE/);
    await expect(mockGetTimeClockEntries({ from: '2026-11-29', to: '2026-11-28' })).rejects.toThrow(
      /TIME_CLOCK_INVALID_RANGE/,
    );
  });

  it("refuses more than the host's MAX_TIME_CLOCK_DAYS, and non-array id filters", async () => {
    expect(MAX_TIME_CLOCK_DAYS).toBe(400);
    await expect(mockGetTimeClockEntries({ from: '2025-01-01', to: '2026-06-01' })).rejects.toThrow(
      /TIME_CLOCK_INVALID_RANGE: at most 400 days/,
    );
    await expect(
      mockGetTimeClockEntries({ from: '2026-11-16', employeeIds: 'user_mario' as unknown as string[] }),
    ).rejects.toThrow(/employeeIds must be an array/);
  });
});
