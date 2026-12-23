# resendSubscriptionPaymentLink

Sends period 1's payment link of a subscription again, when `createSubscription` (method `link`) answered
`firstPayment.delivery.email` or `sms` as `failed`. It resends the same live link: no new link, no new order. Show it as
"The email did not go out — send it again", and keep the QR on screen meanwhile.

## Parameters

- `subscriptionId` (string, required): from `createSubscription`'s response.

## Response

```typescript
{
  success: boolean;
  reason?: string; // why it was refused, e.g. the link is no longer live
  firstPayment?: {
    status: PaymentStatus; // `linkReady`
    paymentLink: { url: string; expiresAt: string };
    delivery: { email?: 'sent' | 'failed'; sms?: 'sent' | 'failed' };
  };
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const sent = await command.resendSubscriptionPaymentLink({ subscriptionId: result.subscriptionId });
if (!sent.success) return showError(sent.reason);
if (sent.firstPayment.delivery.email === 'failed') showError('The email did not go out');
```

## Error Handling

It does not throw: a failure resolves `{ success: false, reason }` when `subscriptionId` is missing, the device is
offline, or the server refuses — its message is the `reason`.
