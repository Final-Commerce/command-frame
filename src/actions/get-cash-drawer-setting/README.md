# getCashDrawerSetting

Returns the station's "When to open the cash drawer" setting, so a flow can follow it.

**Action label:** a control whose press calls `getCashDrawerSetting` carries `data-final-action="get-cash-drawer-setting"`.

The POS never opens the drawer on its own after a sale: the flow decides, by calling [openCashDrawer](../open-cash-drawer/README.md). This command tells the flow what the station asked for in its printer settings.

## Parameters

None

## Response

```typescript
{
  success: boolean;
  policy: 'everySale' | 'never' | null;
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { policy } = await command.getCashDrawerSetting();
if (policy !== 'never') {
  await command.openCashDrawer();
}
```

## Notes

- `policy` is `null` when the station never sent the setting. A browser station has no such setting.
- Read-only. The setting is changed in station home, under Printer settings.
- Works offline.

## Error Handling

None
