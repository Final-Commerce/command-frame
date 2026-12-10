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

A percentage of the subtotal or a fixed amount, in the merchant's order, told apart by `kind`.

| Field     | Type                    | Description                                                                                  |
| :-------- | :---------------------- | :------------------------------------------------------------------------------------------- |
| `kind`    | `'percent' \| 'amount'` | Which of the two fields below the preset carries.                                            |
| `percent` | `number`                | `kind: 'percent'`: whole percentage, 1–100.                                                  |
| `amount`  | `number`                | `kind: 'amount'`: fixed tip in integer MINOR units (200 = $2.00).                            |
| `label`   | `string?`               | The label configured for it, e.g. `"Great"`. Absent when none was saved: show your own copy. |

## Example Usage

```typescript
import { command } from '@final-commerce/command-frame';

const tips = await command.getTipSettings();
if (tips.enabled) {
  // Offer the station's presets, e.g. [{ kind: 'percent', percent: 15 }, { kind: 'amount', amount: 200 }]
  const choices = tips.presets.map((p) =>
    p.kind === 'percent' ? (p.label ?? `${p.percent}%`) : (p.label ?? `${(p.amount / 100).toFixed(2)}`),
  );
}
```

## Notes

- Labels are absent when only the built-in default supplies them, so each screen can show its own
  (translated) copy.
- The value follows the settings as they change; read it when the tip step opens rather than once
  at start-up.
- Works offline: it reads the station's local copy of the settings.
- Right after the POS starts, the read waits for the settings to load (a few seconds at most) and
  then fails with `TIP_SETTINGS_NOT_READY` rather than guessing; try again shortly.
