import { MOCK_OUTLET_MAIN, MOCK_USERS } from '../../demo/database';
import { MAX_TIME_CLOCK_DAYS } from './types';
import type {
  GetTimeClockEntries,
  GetTimeClockEntriesParams,
  GetTimeClockEntriesResponse,
  TimeClockShift,
} from './types';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86_400_000;
const MS_PER_MINUTE = 60_000;
/** The mock company has no time zone, so mock days are UTC days. */
const MOCK_TIME_ZONE = 'UTC';
/** `CFActiveOutlet.id` is optional in the type; the demo outlet always has one. */
const MOCK_OUTLET_ID = MOCK_OUTLET_MAIN.id ?? 'outlet_main';

/** Each demo employee works one shift a day: start hour (UTC), length and break, in minutes. */
const MOCK_SHIFT_PATTERN: Record<string, { startHour: number; lengthMinutes: number; breakMinutes: number }> = {
  user_mario: { startHour: 9, lengthMinutes: 8 * 60, breakMinutes: 30 },
  user_luigi: { startHour: 16, lengthMinutes: 7 * 60, breakMinutes: 15 },
};

function parseDay(value: string, field: string): number {
  if (!DATE_ONLY.test(value)) {
    throw new Error(`TIME_CLOCK_INVALID_RANGE: ${field} must be a YYYY-MM-DD date, got "${value}"`);
  }
  const ms = Date.parse(`${value}T00:00:00.000Z`);
  if (Number.isNaN(ms)) throw new Error(`TIME_CLOCK_INVALID_RANGE: ${field} is not a real date: "${value}"`);
  return ms;
}

export const mockGetTimeClockEntries: GetTimeClockEntries = async (
  params: GetTimeClockEntriesParams,
): Promise<GetTimeClockEntriesResponse> => {
  console.log('[Mock] getTimeClockEntries called', params);

  for (const field of ['employeeIds', 'roleIds'] as const) {
    if (params[field] !== undefined && !Array.isArray(params[field])) {
      throw new Error(`TIME_CLOCK_INVALID_RANGE: ${field} must be an array of ids`);
    }
  }
  const startMs = parseDay(params.from, 'from');
  const endMs = parseDay(params.to ?? params.from, 'to') + MS_PER_DAY;
  if (endMs <= startMs) throw new Error('TIME_CLOCK_INVALID_RANGE: to is before from');
  // The host's limit, so a flow tested here cannot rely on a longer range.
  if ((endMs - startMs) / MS_PER_DAY > MAX_TIME_CLOCK_DAYS) {
    throw new Error(`TIME_CLOCK_INVALID_RANGE: at most ${MAX_TIME_CLOCK_DAYS} days per call`);
  }

  const nowMs = Date.now();
  const includeRunning = params.status === 'all';
  const employees = MOCK_USERS.filter(
    (user) =>
      (!params.employeeIds?.length || params.employeeIds.includes(user.id)) &&
      (!params.roleIds?.length || (user.role?.id != null && params.roleIds.includes(user.role.id))),
  );
  const outletMatches = !params.outletId || params.outletId === MOCK_OUTLET_ID;

  const entries: TimeClockShift[] = [];
  for (let dayMs = startMs; outletMatches && dayMs < endMs; dayMs += MS_PER_DAY) {
    for (const user of employees) {
      const pattern = MOCK_SHIFT_PATTERN[user.id];
      if (!pattern) continue;
      const clockInMs = dayMs + pattern.startHour * 60 * MS_PER_MINUTE;
      if (clockInMs > nowMs) continue; // no shifts in the future
      const clockOutMs = clockInMs + pattern.lengthMinutes * MS_PER_MINUTE;
      const running = clockOutMs > nowMs;
      if (running && !includeRunning) continue;

      entries.push({
        id: `tce_${user.id}_${new Date(dayMs).toISOString().slice(0, 10)}`,
        employeeId: user.id,
        employeeName: `${user.firstName} ${user.lastName}`.trim(),
        roleId: user.role?.id ?? null,
        roleName: user.role?.name ?? null,
        outletId: MOCK_OUTLET_ID,
        outletName: MOCK_OUTLET_MAIN.name ?? 'Main Kitchen',
        status: running ? 'open' : 'completed',
        clockInTime: new Date(clockInMs).toISOString(),
        clockOutTime: running ? null : new Date(clockOutMs).toISOString(),
        totalBreakMinutes: running ? 0 : pattern.breakMinutes,
        workedMs: running ? nowMs - clockInMs : (pattern.lengthMinutes - pattern.breakMinutes) * MS_PER_MINUTE,
      });
    }
  }

  entries.sort((a, b) => a.clockInTime.localeCompare(b.clockInTime));

  return {
    success: true,
    timestamp: new Date().toISOString(),
    timeZone: MOCK_TIME_ZONE,
    rangeStart: new Date(startMs).toISOString(),
    rangeEnd: new Date(endMs).toISOString(),
    entries,
  };
};
