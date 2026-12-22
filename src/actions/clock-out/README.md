# clockOut

Ends the active employee's shift.

**Action label:** a control whose press calls `clockOut` carries `data-final-action="clock-out"`.

It always acts on the employee who is signed in on the station. A flow cannot clock another employee in or out. The POS stamps the time, the outlet and the station itself, and writes the same shift record station home writes, so the shift shows in station home and in the Hub's time clock.

## Parameters

None

## Response

The active employee's time-clock state right after the change, in the same shape as [getTimeClockStatus](../get-time-clock-status/README.md): `status: 'out'` and `entry: null`.

```typescript
{
  success: boolean;
  timestamp: string;
  status: 'out' | 'clocked-in' | 'on-break';
  entry: TimeClockEntry | null;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { status } = await command.clockOut();
```

## Notes

- Works offline. The change is saved on the station and synced when the connection is back.
- An employee has one open shift at a time, across every station of the company.

## Error Handling

Each error message starts with a code a flow can branch on. Throws when:

- the active employee has no open shift (`TIME_CLOCK_NOT_CLOCKED_IN`), or is on a break (`TIME_CLOCK_ON_BREAK`): end the break first
- nobody is signed in (`TIME_CLOCK_NO_USER`)
- the station has no company, outlet or station selected (`TIME_CLOCK_NO_COMPANY`, `TIME_CLOCK_MISSING_CONTEXT`)
