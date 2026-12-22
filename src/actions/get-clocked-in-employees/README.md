# getClockedInEmployees

Returns everyone in the company who has an open shift right now, on a break or not.

**Action label:** a control whose press calls `getClockedInEmployees` carries `data-final-action="get-clocked-in-employees"`.

[getTimeClockStatus](../get-time-clock-status/README.md) answers for the signed-in employee only. This command answers for the whole team, the way station home shows a clock chip next to each colleague.

## Parameters

```typescript
{
  outletId?: string; // only employees who clocked in at this outlet. Default: every outlet
}
```

## Response

```typescript
{
  success: boolean;
  employees: ClockedInEmployee[]; // earliest clock-in first
  timestamp: string;
}

interface ClockedInEmployee {
  employeeId: string;
  employeeName: string;
  status: 'clocked-in' | 'on-break';
  clockInTime: string;           // ISO date string
  breakStartedAt: string | null; // ISO date string, or null when not on a break
  totalBreakMinutes: number;
  workedMs: number;              // as of this response
  outletId: string;              // where the shift was started
  outletName: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { employees } = await command.getClockedInEmployees();
const onBreak = employees.filter((employee) => employee.status === 'on-break');
```

## Notes

- Reads the station's own copy of the time clock, so it works offline. A shift started on another station shows once that station has synced.
- `workedMs` is a snapshot. Tick it in the flow from `clockInTime` instead of calling this on a timer.

## Error Handling

Throws when the station has no company selected (`TIME_CLOCK_NO_COMPANY`) or `outletId` is not a non-empty string.
