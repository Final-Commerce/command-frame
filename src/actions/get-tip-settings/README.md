# getTipSettings

Read-only: the tips setting this station runs on, as the POS resolved it. The station's own
setting wins, then its outlet's, then the running flow's, then the company's, then the built-in
default (on, 15 / 18 / 25 %). The POS's own tip prompt reads exactly this value.

**Action label:** a control whose press calls `getTipSettings` carries `data-final-action="get-tip-settings"`.

Use it when your flow collects the tip itself (and passes it as `tip` on
[`cashPayment`](../cash-payment/README.md), [`terminalPayment`](../terminal-payment/README.md) and the
other payment commands): show the tip step only when `enabled`, and offer the configured presets.
A tip you pass is recorded whatever this says, so following it is your flow's job.

## Parameters

None.

## Response

`Promise<GetTipSettingsResponse>`

| Field            | Type                              | Description                                                                       |
| :--------------- | :-------------------------------- | :-------------------------------------------------------------------------------- |
| `success`        | `boolean`                         | `true` when the setting was read.                                                 |
| `enabled`        | `boolean`                         | Tips are switched on for this station. When `false` the POS never asks for a tip. |
| `presets`        | [`CFTipPreset`](#cftippreset)`[]` | The configured presets, in order (normally three).                                |
| `noTipLabel`     | `string?`                         | Label for "no tip", when one was saved.                                           |
| `customTipLabel` | `string?`                         | Label for a custom tip, when one was saved.                                       |
| `timestamp`      | `string`                          | ISO date string.                                                                  |

### CFTipPreset

| Field     | Type      | Description                                                                                  |
| :-------- | :-------- | :------------------------------------------------------------------------------------------- |
| `percent` | `number`  | Whole percentage, 1–100.                                                                     |
| `label`   | `string?` | The label configured for it, e.g. `"Great"`. Absent when none was saved: show your own copy. |

## Example Usage

```typescript
import { command } from '@final-commerce/command-frame';

const tips = await command.getTipSettings();
if (tips.enabled) {
  // Offer the station's presets, e.g. [{ percent: 15 }, { percent: 18, label: 'Great' }, { percent: 25 }]
  const choices = tips.presets.map((p) => p.label ?? `${p.percent}%`);
}
```

## Notes

- Labels are absent when only the built-in default supplies them, so each screen can show its own
  (translated) copy.
- The value follows the settings as they change; read it when the tip step opens rather than once
  at start-up.
- Works offline: it reads the station's local copy of the settings.
