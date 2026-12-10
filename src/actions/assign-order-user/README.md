# assignOrderUser

Assigns a user to an order — e.g. the delivery driver — or unassigns it, with an optional `label` saying why (`'delivery'`, `'kitchen'`, anything). The order keeps a record of everyone who had it in `assignedUser`, a list of `{ userId, assignedAt, label?, unassignedAt? }` entries, oldest first, separate from `posData.employee` (the user who rang the order up). An assignment can also earn the order's sales and/or tips — see [Credit](#credit). Entries without `unassignedAt` are the current assignees. By default a label has one: assigning someone new under it ends the current assignee (their entry stays, with `unassignedAt` set) and adds the new one. Pass `mode: 'add'` to put several people on one label instead — see [Several people at one label](#several-people-at-one-label). The assignment syncs with the order, so other stations see it in their `orders` / `order-updated` events.

**Action label:** a control whose press calls `assignOrderUser` carries `data-final-action="assign-order-user"`.

## Parameters

`params: AssignOrderUserParams`

| Parameter  | Type                            | Required | Description                                                                                                                                                                                                                                                                                                                                                                                                    |
| :--------- | :------------------------------ | :------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `orderId`  | `string`                        | `false`  | Order to assign. Omit to target the live cart's order — which must already exist (a cart becomes an order when it's parked, paid or transitioned).                                                                                                                                                                                                                                                             |
| `userId`   | `string \| null`                | `true`   | User to assign, or `null` to unassign everyone at `label` (or everywhere). With `unassign: true`, the user to unassign.                                                                                                                                                                                                                                                                                        |
| `label`    | `string \| null`                | `false`  | Why the user is assigned: the status key when the flow defines statuses (e.g. `'out-for-delivery'`), else free text such as `'delivery'`. Omit for an unlabeled assignment. When unassigning, ends only this label's assignees; omit to end all.                                                                                                                                                               |
| `mode`     | `'replace' \| 'add'`            | `false`  | `'replace'` (default): the user takes over the label. `'add'`: the user joins the people already there, up to 10.                                                                                                                                                                                                                                                                                              |
| `unassign` | `boolean`                       | `false`  | With a `userId`: end that user's assignment (at `label`, or everywhere) and leave the others.                                                                                                                                                                                                                                                                                                                  |
| `credit`   | `('sales' \| 'tips')[] \| null` | `false`  | What the assignment earns while current — see [Credit](#credit). For someone new: `null` or `[]` = nothing; omit it to use the label's status setting. For the current holder: omit it to keep theirs, pass a list to change it (their entry ends and one with the same `assignedAt` and the new credit follows it), `[]` to remove it — `null` is refused. A kind other than `'sales'` / `'tips'` is refused. |

## Response

`Promise<AssignOrderUserResponse>`

| Field          | Type                    | Description                                                                                                                                                                                                                                                           |
| :------------- | :---------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `success`      | `boolean`               | `true` if the assignment was saved.                                                                                                                                                                                                                                   |
| `orderId`      | `string`                | The order that was updated.                                                                                                                                                                                                                                           |
| `assignedUser` | `CFOrderAssignedUser[]` | Everyone who has had the order after the call, oldest first: `{ userId, assignedAt, label?, unassignedAt?, credit?, assignedBy?, stationId? }` (ISO 8601; `assignedBy` / `stationId`: who made the assignment and where). Entries without `unassignedAt` are current. |
| `timestamp`    | `string`                | ISO date string of when the action occurred.                                                                                                                                                                                                                          |

## Example Usage

```typescript
import { command } from '@final-commerce/command-frame';

// Driver POS: claim a delivery
const { user } = await command.getActiveUser();
if (!user) throw new Error('No one is signed in');
await command.assignOrderUser({ orderId: 'order-id-123', userId: user.id, label: 'delivery' });

// "My deliveries"
const { orders } = await command.getOrders({
  assignedUserId: user.id,
  assignedUserLabel: 'delivery',
  fulfillmentState: 'partially_fulfilled',
});

// Deliveries nobody has claimed yet
const { orders: unclaimed } = await command.getOrders({
  orderType: 'delivery',
  assignedUserId: null,
  assignedUserLabel: 'delivery',
});

// Who has it now, and who had it before
const current = order.assignedUser?.filter((a) => !a.unassignedAt) ?? [];
const history = order.assignedUser ?? [];

// Hand it back — the driver's entry stays in the record, ended
await command.assignOrderUser({ orderId: 'order-id-123', userId: null, label: 'delivery' });
```

## Permissions and locks

Assigning yourself needs the role permission `claim_orders`; assigning or unassigning anyone else needs `assign_orders` — and so does claiming a label someone else holds in the default `'replace'` mode, since that ends their assignment and takes their credit (`mode: 'add'` to join them stays a claim); a change that moves who earns a **paid** order's sale or tip also needs `change_credit_after_payment`. All three are held unless the merchant switches them off for the role (Manage → Settings → Roles); a refused call throws an error starting `ASSIGN_PERMISSION_DENIED: `. Pre-check with `checkPermission`. Only active users with access to the order's outlet can be assigned; when neither the order nor the station has an outlet to check against, the call is refused rather than skipping the check.

Once the order's session has closed while it held credit (hub-api then sets `creditLockedAt` on the order), its credit is locked: a call that would change who earns its sale or tip is refused, and tip shares are no longer rewritten. Assignments that earn nothing can still change. Manage shows an order's assignees and credit read-only; it does not change them.

## Several people at one label

Two servers on one table, three stylists on one client: pass `mode: 'add'` and each call adds one person beside the ones already at the label (at most 10 current at once — an eleventh call is refused). To take one person off, name them with `unassign: true`; `userId: null` still clears the whole label.

```typescript
await command.assignOrderUser({ orderId, userId: ana.id, label: 'serving', mode: 'add' });
await command.assignOrderUser({ orderId, userId: leo.id, label: 'serving', mode: 'add' });
// Ana goes home; Leo stays
await command.assignOrderUser({ orderId, userId: ana.id, label: 'serving', unassign: true });
```

## Credit

An assignment can only say who works the order — sales stay with `posData.employee` and each tip with the user who took it (`tip.tipTo`) — or it can make the assignee **earn** a share:

- **`'tips'`** — a share of every tip on the order. The register writes each payment's `tip.shares` (`{ userId, amount }` per person, adding up to the tip) and rewrites them whenever the order's assignments change, so it works whether the tip was taken before or after the assignment. `tipTo` keeps recording who took the tip.
- **`'sales'`** — a share of the order's sales in staff and employee reports.

**When the call names no `credit`**, a new assignment gets its label's status setting: each of the flow's order statuses can say what the people assigned there earn (`credit: 'none' | 'tips' | 'sales_and_tips'` on the status, absent = none). A label that is not one of the flow's status keys earns nothing, and so does every assignment in a flow that defines no statuses: **credit is opt-in** — pass `credit` (or give the status a setting) for the assignee to earn anything. The setting is copied onto the assignment, so changing it later never changes past orders.

To change what the current holder earns, call again with the new list; to remove it, pass `credit: []`. `credit: null` is refused for someone who already holds the label (an omitted value that went through `?? null` must not silently take their credit away).

Shares are even between the **current** assignees holding that kind, in whole minor units; leftover cents go to the earliest-assigned person (CA$6.61 between two → 3.31 / 3.30). Ending an assignment (or replacing its holder) ends its credit; when nobody holds tip credit any more, the shares are cleared (`shares: null`) and `tipTo` earns the tip again. Refunds of a shared tip give back each person's part (`shares` on the refunded tip): a later partial refund is split over what each person still holds, so nobody gives back more than they were paid. A tip that has been refunded keeps its shares when the assignments change afterwards.

```typescript
// Barbershop: both barbers share the sale and the tip
await command.assignOrderUser({ orderId, userId: jim.id, label: 'barber-1', credit: ['sales', 'tips'] });
await command.assignOrderUser({ orderId, userId: andy.id, label: 'barber-2', credit: ['sales', 'tips'] });

// Delivery: the driver earns the whole tip; the cashier keeps the sale
await command.assignOrderUser({ orderId, userId: driver.id, label: 'delivery', credit: ['tips'] });

// Who earns this payment's tip
const earners = payment.tip?.shares ?? (payment.tip ? [{ userId: payment.tip.tipTo, amount: payment.tip.amount }] : []);
```

## Error Handling

Throws when:

- `userId` is neither a string nor `null`.
- `credit` is neither `null` nor a list of `'sales'` / `'tips'`.
- The user doesn't exist or is deleted (`User with ID <id> not found`).
- `orderId` is given but the order can't be found (`Order with ID <id> not found`).
- `orderId` is omitted and the live cart isn't an order yet.

## Notes

- Assigning the user who already has the order under the same label is a no-op: `assignedAt` keeps the original time (a different `credit` is the one thing it changes). A user who had it earlier and gets it back gets a new entry.
- Labels are compared exactly after trimming; a blank label is unlabeled. Different labels don't replace each other, so a cook (`'kitchen'`) and a driver (`'delivery'`) can both be current.
- Orders assigned before the list existed carry a single `{ userId, assignedAt }` object instead of a list until they are next assigned — read it as a one-entry list (`[].concat(order.assignedUser ?? [])`). The first assign or unassign converts it.
- The assignment doesn't change the order's payment or fulfillment state — move the order with [`applyTransition`](../apply-transition/README.md) separately.
- Filter by current assignee with [`getOrders`](../get-orders/README.md)' `assignedUserId` and `assignedUserLabel`.

## Events

- `orders` / `order-updated` with the updated order (including any rewritten `tip.shares`). Other stations receive the same event once the order syncs.
