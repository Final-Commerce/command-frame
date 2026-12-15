# applyLoyaltyReward

Puts a reward, an offer on the member's card, or a coupon code on the cart, in ONE call: the host
holds it at Engage (a reward's stamps or points come off now) and adds its discount to the cart
itself, under the reward's name ("A drink on us"), and names the hold in the order's metadata
(`engage.loyalty.<redemptionId>`): that is how Engage redeems it when the sale is saved, so a flow
leaves those metadata keys alone. A flow never writes a loyalty discount with `addCartDiscount` or
`addProductDiscount`.

Anything the host can't put on a cart (a reward with no amount, a percentage outside 1 to 100) is
refused with `unavailable` and its stamps go straight back.

| Kind                                      | Where it goes                                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `amount_off`, `percent_off` on everything | The cart's discount                                                                              |
| `percent_off` on some products            | A discount on each matching line                                                                 |
| `free_item`                               | A discount on the cheapest matching line with one unit; on a line with more, the cart's discount |

The cart has **one** cart-discount slot. When it holds another discount, a cart-wide reward is
refused (`cart_discount_taken`) rather than overwriting it: say so and let the cashier choose.

A member can use the same reward more than once on a sale (two free coffees): each Use holds one
more, and a second free item goes on a line the first didn't take. With nowhere left for it, or
nothing left on the sale for a reward to take off (a free item already made the sale nothing, or
would leave a reward on the cart's discount nothing to take off), it is refused with
`nothing_to_discount` and its `reason`. A reward or an offer on the member's card is checked
against the cart **before** it is held, so a refused Use spends nothing; a typed code is checked once
held and given straight back when it can't go on.

The hold lasts 20 minutes. The host gives it back when the discount comes off the cart, the member
leaves the sale or the cart is cleared, and settles it with the order when the sale is paid.

## On a website

Customer mode, always. A reward or an offer on a card needs the card opened with a code first
(`check_needed` otherwise); a coupon `code` needs no card, which is what a coupon box at checkout
calls. The box stays when `getLoyalty` says `program: null` with `coupons` on: coupons don't need a
programme. A refusal's `reason` is Engage's own words for the shopper ("This coupon works at staffed
stations only."), sometimes with no more specific `refusal` than `unavailable`: show `reason` by
the box. The discount goes on the shopper's bag the same way, so the total they see is the one
[`startCheckout`](../start-checkout/README.md) charges: the host sends the holds with the order and
the website's server prices them like a till. One order takes at most five holds.

A hold that lapsed before they paid is refused at checkout with `loyalty_changed` (see
[`startCheckout`](../start-checkout/README.md#loyalty-and-coupons)); applying it again holds it anew.

## Parameters

```typescript
interface ApplyLoyaltyRewardParams {
  rewardId?: string; // a reward of the member on this sale
  grantId?: string; // a coupon on their card (`member.offers`), or waiting on the customer on the sale (`loyalty.offers`)
  code?: string; // a coupon code; needs no member
}
```

## Response

```typescript
interface ApplyLoyaltyRewardResponse {
  success: boolean;
  reason?: string;
  refusal?: CFLoyaltyRefusal; // unavailable, check_needed, cart_discount_taken, nothing_to_discount, not_found, used_up, offline
  applied?: CFLoyaltyApplied; // redemptionId, label, where it went, expiresAt
  timestamp: string;
}
```

## Example

```typescript
const { loyalty } = await renderClient.getLoyalty();
const ready = loyalty.member?.rewards.find((r) => r.available);
if (ready) {
  const used = await renderClient.applyLoyaltyReward({ rewardId: ready.id });
  if (!used.success) toast(used.reason);
}
```

A coupon box at checkout, on a website or a till:

```typescript
const used = await renderClient.applyLoyaltyReward({ code: typed.trim() });
if (!used.success) return showError(used.reason); // "That code isn't one this shop gave out."
showApplied(used.applied!.name); // the bag's total already includes it
```
