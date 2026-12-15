# findLoyaltyMember

**Staff mode only.** Finds a card by its number (typed, or scanned off the card's barcode), a phone
or an email, and makes it the member on this sale.

A card found while the cart has a customer, and that isn't linked to anyone yet, is **not** linked on
its own: a wrong scan or a friend's card would stay on that customer for good. The answer says
`canLink: true`; ask the cashier ("Link this card to Giuseppe Verdi?") and, on yes, find it again
with `link: true`. From then on that customer's sales earn on the card.

A card that belongs to **another customer** than the one on the cart is never put on that sale on
its own: the customer on the cart would earn for it. Nothing changes, `member` is `null` and the
answer says `otherCustomer: { name }`; ask the cashier ("This card is Kira's. Make it Kira's sale?")
and, on yes, find it again with `switchCustomer: true`. The customer on the cart leaves the sale (with
any reward or coupon that came with them, given back), the card's customer goes on the cart, and the
card is on the sale. A card whose customer this till doesn't have yet is refused (`not_found`). On a
sale with no customer, a card's own customer goes on the cart without asking.

The customer attached to the cart needs no call: the host looks them up when they're assigned and
publishes `loyalty`/`member-changed`.

In customer mode, and so always on a website, it is refused with `refusal: 'check_needed'`: use
[`startLoyaltyCheck`](../start-loyalty-check/README.md) instead. `link` is a till's alone.

## Parameters

```typescript
interface FindLoyaltyMemberParams {
  cardNumber?: string; // the nine digits on the card
  phone?: string;
  email?: string;
  link?: boolean; // link the card to the sale's customer: only after the cashier said yes
  switchCustomer?: boolean; // the card's customer instead of the one on the cart: only after the cashier said yes
}
```

## Response

```typescript
interface FindLoyaltyMemberResponse {
  success: boolean;
  reason?: string;
  refusal?: CFLoyaltyRefusal;
  member?: CFLoyaltyMember | null; // null: nobody has that card, number or email
  canJoin?: boolean;
  canLink?: boolean; // unlinked card, customer on the sale: ask, then call again with link: true
  otherCustomer?: { name: string | null }; // another customer's card: ask, then call again with switchCustomer: true
  timestamp: string;
}
```

## Example

```typescript
let found = await renderClient.findLoyaltyMember({ cardNumber: scanned });
if (!found.success) return toast(found.reason);
if (found.otherCustomer) {
  if (!(await confirm(`This card is ${found.otherCustomer.name ?? 'another customer'}'s. Make it their sale?`))) return;
  found = await renderClient.findLoyaltyMember({ cardNumber: scanned, switchCustomer: true });
  if (!found.success) return toast(found.reason);
}
if (found.canLink && (await confirm(`Link this card to ${customer.name}?`)))
  await renderClient.findLoyaltyMember({ cardNumber: scanned, link: true });
if (!found.member && found.canJoin) offerToJoin();
```
