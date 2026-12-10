# getTimeClockEntries

Returns the clock-in shifts recorded in a date range, so a flow can build
reports on hours worked: a tip pool split by hours, hours per role, hours per
outlet, payroll exports.

**Action label:** a control whose press calls `getTimeClockEntries` carries `data-final-action="get-time-clock-entries"`.

**This command is READ-ONLY.** It does not clock anyone in or out. For the
signed-in employee's own running shift, use
[getTimeClockStatus](../get-time-clock-status/README.md).

## Parameters

`GetTimeClockEntriesParams`

| Field         | Type                   | Required | Description                                                                                             |
| :------------ | :--------------------- | :------- | :------------------------------------------------------------------------------------------------------ |
| `from`        | `string`               | Yes      | First day, `YYYY-MM-DD`, inclusive. Read as the **shop's local day**, not a UTC day.                    |
| `to`          | `string`               | No       | Last day, `YYYY-MM-DD`, inclusive. Defaults to `from`.                                                  |
| `employeeIds` | `string[]`             | No       | Only these employees (user ids). See "Who sees what".                                                   |
| `roleIds`     | `string[]`             | No       | Only employees who hold one of these roles **now**.                                                     |
| `outletId`    | `string`               | No       | Only shifts worked at this outlet. Omit for every outlet in the company.                                |
| `status`      | `'completed' \| 'all'` | No       | `completed` (default): clocked-out shifts only. `all`: also shifts still running (`open` / `on-break`). |

### Which shifts are in the range

A shift belongs to the range when it **clocked in** inside it, from 00:00 on
`from` up to (not including) 00:00 the day after `to`, in the shop's time zone.
A shift that starts at 22:00 on the last day of a pay period and ends at 02:00
the next morning counts in full in that pay period. This matches Merchant Hub's
Clock In / Clock Out screen.

The shop's time zone is the outlet's (the `outletId` you pass, else the
station's own outlet), falling back to the company's — never the device's own
zone. The response names the zone it used and the exact instants it searched.

### Who sees what

Shifts are payroll data. The signed-in user sees **every** employee's shifts
only when their role holds the `view_time_clock` permission — off unless the
merchant turns it on (Manage → Settings → Roles); owners and admins always may.
Anyone else gets **their own shifts only**: leaving `employeeIds` out returns
just theirs, and naming anyone else is refused with
`TIME_CLOCK_PERMISSION_DENIED`. Pre-check with `checkPermission('view_time_clock')`.

### Roles

A shift does not record the role worked. `roleIds` and the `roleId` /
`roleName` on each row are the employee's **current** role, so someone who
changed role mid-period is counted under their new role for every shift.

## Response

`Promise<GetTimeClockEntriesResponse>`

| Field        | Type               | Description                                                                     |
| :----------- | :----------------- | :------------------------------------------------------------------------------ |
| `success`    | `boolean`          | Always `true`; problems throw (see below).                                      |
| `timestamp`  | `string`           | ISO date string, when this response was generated.                              |
| `timeZone`   | `string`           | IANA zone the days were read in, e.g. `America/St_Johns`.                       |
| `rangeStart` | `string`           | ISO instant: shifts clocked in at or after this.                                |
| `rangeEnd`   | `string`           | ISO instant: shifts clocked in before this.                                     |
| `entries`    | `TimeClockShift[]` | The shifts, oldest clock-in first. Every match is returned; there is no paging. |

### `TimeClockShift`

```typescript
interface TimeClockShift {
  id: string;
  employeeId: string;
  employeeName: string; // current name; the name at clock-in if they have left
  roleId: string | null; // CURRENT role; null for owners and staff who have left
  roleName: string | null;
  outletId: string;
  outletName: string;
  status: 'open' | 'on-break' | 'completed';
  clockInTime: string; // ISO
  clockOutTime: string | null; // ISO; null while the shift is running
  totalBreakMinutes: number;
  workedMs: number; // clock-out − clock-in − breaks; a snapshot for a running shift
}
```

## Example Usage

Hours per role for a two-week tip pool:

```typescript
import { command } from '@final-commerce/command-frame';

const { entries, timeZone } = await command.getTimeClockEntries({
  from: '2026-11-16',
  to: '2026-11-29',
  roleIds: [kitchenRoleId, runnerRoleId, hostRoleId],
});

const hoursByEmployee = new Map<string, number>();
for (const shift of entries) {
  hoursByEmployee.set(shift.employeeId, (hoursByEmployee.get(shift.employeeId) ?? 0) + shift.workedMs / 3_600_000);
}
console.log(`Hours for 16–29 Nov (${timeZone})`, hoursByEmployee);
```

## Error Handling

Errors start with their code:

- `TIME_CLOCK_INVALID_RANGE: …` — `from` or `to` is not a real `YYYY-MM-DD`
  date, `to` is before `from`, the range is longer than `MAX_TIME_CLOCK_DAYS`
  (400 days, exported), or `employeeIds` / `roleIds` is not an array.
- `TIME_CLOCK_NO_TIME_ZONE: …` — neither the outlet nor the company has a valid
  time zone. The days cannot be read as the shop's, so the call is refused rather
  than cut in some other zone; set one in Settings.
- `TIME_CLOCK_PERMISSION_DENIED: …` — `employeeIds` names someone other than
  the signed-in user, who lacks `view_time_clock`.

An empty `entries` array is the normal answer when nobody worked in the range.

## Notes

- Reads the station's local copy of the shifts, so it works offline. A shift
  clocked on another station appears once that station has synced.
- Take ids from [getUsers](../get-users/README.md) and
  [getRoles](../get-roles/README.md) for the `employeeIds` and `roleIds`
  filters; names are not accepted.
