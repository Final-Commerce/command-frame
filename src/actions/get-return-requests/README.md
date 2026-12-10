# getReturnRequests

Lists shoppers' return requests: asks to send items of an online order back, made from My Account. It is the list Manage shows under return requests.

**Action label:** a control whose press calls `getReturnRequests` carries `data-final-action="get-return-requests"`.

The requests are read from the server, not from the station, so this command needs a connection.

## Parameters

```typescript
{
  status?: 'requested' | 'accepted' | 'declined'; // left out = all of them
}
```

## Response

```typescript
{
  success: boolean;
  returnRequests: CFReturnRequest[]; // newest first, at most 200
  timestamp: string;
}

interface CFReturnRequest {
  id: string;
  orderId: string;
  receiptId: string | null;
  email: string; // the email on the order
  items: { name: string; quantity: number }[];
  method: 'mail' | 'in-store'; // how the shopper wants to send the items back
  note: string | null;
  status: 'requested' | 'accepted' | 'declined';
  requestedAt: string | null;
  decidedAt: string | null;
  declineReason: string | null;
  emailed: boolean; // the shopper was emailed the answer
}
```

## Usage

```typescript
import { command } from '@final-commerce/command-frame';

const { returnRequests } = await command.getReturnRequests({ status: 'requested' });
```

Answer one with [acceptReturnRequest](../accept-return-request/README.md) or [declineReturnRequest](../decline-return-request/README.md).

## Notes

- The signed-in user of the station needs permission to read orders.

## Error Handling

Throws when:

- the station is offline
- `status` is not one of the three values
- the server refuses the read. The server's message is passed on.
