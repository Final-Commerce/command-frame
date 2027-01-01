# cancelSubscriptionWithRefund

Ends a customer's subscription **now** and sends a request to refund the payment of its current billing period to the
card that paid. Nothing more is charged. It can't be undone: the subscription stays cancelled even if the refund is
refused.

The host does everything: it asks the person to confirm, finds the payment, asks the payment provider for the refund and
writes it on the order. Never calculate the amount, call `processPartialRefund` for the same order, or cancel separately.

## How it differs from a regular refund

|                             | `cancelSubscriptionWithRefund`                                    | `processPartialRefund`                          |
| --------------------------- | ----------------------------------------------------------------- | ----------------------------------------------- |
| What is refunded            | the whole payment of the current billing period                   | the items you select, from any refundable order |
| The subscription            | ends now                                                          | does not change                                 |
| When the refund is recorded | after the payment provider confirms it, usually within a few days | as soon as the provider accepts the request     |
| Partial refund              | no                                                                | yes                                             |
| Stock                       | one required choice for the whole period                          | a choice per item; back to stock when not given |
| A period that is over       | refused                                                           | not checked                                     |
| The provider refuses later  | nothing is recorded as refunded; the subscription stays cancelled | the refund stays recorded                       |

The records it leaves are the same as a regular refund's.

## Parameters

- `subscriptionId` (string, required)
- `stockAction` (`'RESTOCK' | 'REFUND_DAMAGE'`, required): what happens to the goods of the period. There is no default:
  ask the person.

## Response

```typescript
{
  success: boolean; // the request has been sent, not "the money is back"
  reason?: string; // why it was refused; show it as it is
  timestamp: string;
}
```

## The button

- **Action label:** `data-final-action="cancel-subscription-with-refund"`.
- **When to show it:** the subscription is `active` and its current period is paid and not over. Hide it on every other
  status.
- **Who:** people allowed to refund a subscription; the host checks and refuses the rest.
- **Where:** extensions in Hub (Manage). The till does not answer it yet. Never on a website: a shopper can't refund
  themselves, and the command is not available there.
- **Before calling,** ask one question with two choices, the second preselected: "Return to stock" (`RESTOCK`), "Don't
  return to stock" (`REFUND_DAMAGE`). For a subscription sold on a website offer only the second: its orders took nothing
  from stock, and `RESTOCK` is refused.

## Usage

```tsx
import { command } from '@final-commerce/command-frame';

const [stockAction, setStockAction] = useState<'RESTOCK' | 'REFUND_DAMAGE'>('REFUND_DAMAGE');

const cancelWithRefund = async () => {
  setIsSending(true);
  const result = await command.cancelSubscriptionWithRefund({ subscriptionId, stockAction });
  setIsSending(false);
  if (result.success) {
    showMessage('Subscription cancelled. The refund request has been sent.');
  } else {
    showError(result.reason);
  }
};
```

Don't say "refunded" after `success`: the provider's answer comes later. If the provider refuses, the owner can send the
request again from the subscription page in Hub while the period is not over.

## Error Handling

A refusal resolves `{ success: false, reason }`: `subscriptionId` or `stockAction` is missing, the subscription is not
active or is cancelled already, the period is over, a payment is in progress, the order was refunded already, it was not
paid by the subscription's card, its goods cannot return to stock, the person has no permission or did not confirm.

An exception or a timeout (5 minutes) does not mean nothing happened: read the subscription again before a second try. A
repeat never refunds twice.
