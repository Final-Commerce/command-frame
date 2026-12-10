# acceptReturnRequest

Accepts a shopper's return request. The shopper is emailed the answer and sees it on the order in My Account.

**Action label:** a control whose press calls `acceptReturnRequest` carries `data-final-action="accept-return-request"`.

The answer is saved by the server, not on the station, so this command needs a connection.

## Parameters

```typescript
{
  id: string; // id of a request from getReturnRequests that is still 'requested'
}
```

## Response

```typescript
{
  success: boolean;
  returnRequest: CFReturnRequest; // the request, now 'accepted'
  timestamp: string;
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { returnRequests } = await command.getReturnRequests({ status: 'requested' });
const { returnRequest } = await command.acceptReturnRequest({ id: returnRequests[0].id });
```

## Notes

- Accepting only records the answer. It does not refund anything: refund the order as usual once the items are back.
- A request is answered once. Accepting or declining one that was already answered fails.
- The signed-in user of the station needs permission to update orders.

## Error Handling

Throws when:

- the station is offline
- `id` is missing
- the server refuses: the request is not found, it was already answered, or the signed-in user may not update orders. The server's message is passed on.
