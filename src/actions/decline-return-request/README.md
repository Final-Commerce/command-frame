# declineReturnRequest

Declines a shopper's return request, with an optional reason. The shopper is emailed the answer and sees it on the order in My Account.

**Action label:** a control whose press calls `declineReturnRequest` carries `data-final-action="decline-return-request"`.

The answer is saved by the server, not on the station, so this command needs a connection.

## Parameters

```typescript
{
  id: string; // id of a request from getReturnRequests that is still 'requested'
  reason?: string; // shown to the shopper, at most 500 characters
}
```

## Response

```typescript
{
  success: boolean;
  returnRequest: CFReturnRequest; // the request, now 'declined', with declineReason
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { returnRequest } = await command.declineReturnRequest({
  id: 'return-request-id',
  reason: 'Past the 30 day return window',
});
```

## Notes

- A request is answered once. Accepting or declining one that was already answered fails.
- The signed-in user of the station needs permission to update orders.

## Error Handling

Throws when:

- the station is offline
- `id` is missing, or `reason` is not text or is too long
- the server refuses: the request is not found, it was already answered, or the signed-in user may not update orders. The server's message is passed on.
