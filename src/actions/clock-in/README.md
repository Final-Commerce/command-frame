# clockIn

Starts a shift for the active employee.

**Action label:** a control whose press calls `clockIn` carries `data-final-action="clock-in"`.

It always acts on the employee who is signed in on the station. A flow cannot clock another employee in or out. The POS stamps the time, the outlet and the station itself, and writes the same shift record station home writes, so the shift shows in station home and in the Hub's time clock.

## Parameters

None

## Response

The active employee's time-clock state right after the change, in the same shape as [getTimeClockStatus](../get-time-clock-status/README.md): `status: 'clocked-in'` with the new shift.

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

const { status } = await command.clockIn();
```

## Notes

- Works offline. The change is saved on the station and synced when the connection is back.
- An employee has one open shift at a time, across every station of the company.

## Error Handling

Each error message starts with a code a flow can branch on. Throws when:

- the active employee already has an open shift (`TIME_CLOCK_ALREADY_CLOCKED_IN`)
- nobody is signed in (`TIME_CLOCK_NO_USER`)
- the station has no company, outlet or station selected (`TIME_CLOCK_NO_COMPANY`, `TIME_CLOCK_MISSING_CONTEXT`)
