# getLoyalty

Everything a loyalty screen needs about **this sale**: the company's programme, the member on the
sale, whether the customer on it can join, who is in front of the screen, and the rewards already
on the cart. Start every loyalty screen here, and again whenever the `loyalty` topic says something
changed.

Engage keeps the programme, every balance and every coupon. The host asks Engage with the sign-in
it already holds (a till through Hub, a website through public-api), and puts what Engage answers on
the cart itself, so a flow never handles a token, a key, a hold's id or a customer's email or phone. With no programme running, `program` is null;
with no coupons on either (`coupons` false), hide the loyalty button.

## Parameters

```typescript
interface GetLoyaltyParams {
  refresh?: boolean; // ask Engage again instead of answering from what the host knows
}
```

## Response

```typescript
interface GetLoyaltyResponse {
  success: boolean;
  reason?: string; // a refusal in words for the person (offline, …)
  refusal?: CFLoyaltyRefusal; // which one, to branch on
  loyalty: CFLoyaltyState; // always present; offline it is what the host last knew
  timestamp: string;
}

interface CFLoyaltyState {
  program: CFLoyaltyProgram | null;
  coupons?: boolean; // coupons are on: the customer on the sale is looked up for theirs, programme or not
  member: CFLoyaltyMember | null; // name, number, balance, headline, next, rewards (with `available`), offers
  offers?: CFLoyaltyOffer[]; // coupons waiting on the sale's customer when they have no card
  canJoin: boolean;
  mode: 'staff' | 'customer';
  checkPending: boolean; // customer mode: a code is waiting to be typed back
  applied: CFLoyaltyApplied[];
}
```

## Example

```typescript
const { loyalty } = await renderClient.getLoyalty();
if (!loyalty.program && !loyalty.coupons) return null; // neither: no button

if (loyalty.member) {
  showCard(loyalty.member.headline, loyalty.member.next);
  loyalty.member.rewards.filter((r) => r.available).forEach(showUseButton);
}
// Coupons waiting on them: on their card, or on them as a customer when they have none.
[...(loyalty.member?.offers ?? []), ...(loyalty.offers ?? [])].forEach(showCouponButton); // applyLoyaltyReward({ grantId })
```

## Who is in front of the screen

`mode` is decided on the server, never by the host or the flow:

- **`staff`** — a staffed till. The customer attached to the cart is looked up on their own
  (`cart`/`customer-assigned`), and [`findLoyaltyMember`](../find-loyalty-member/README.md) finds a
  card by its number, a phone or an email.
- **`customer`** — a website (always), or a station the shop marked in Engage (Promote → Loyalty →
  Stations) as one customers use themselves (a kiosk, a self-checkout). Nobody's card shows until a code sent to its phone or email came back:
  [`startLoyaltyCheck`](../start-loyalty-check/README.md), then
  [`confirmLoyaltyCheck`](../confirm-loyalty-check/README.md). A card number is printed on the card
  and a phone number is no secret, so typing one proves nothing.

Until Engage has said who uses a station, the host treats it as `customer`: a new kiosk never looks
anyone up before Engage answered. A staffed till asks Engage first on its first loyalty command, so
build for both and read `mode` from the answer.

## On a website

All seven loyalty commands work on a published website, always in customer mode. A shopper's card
shows the same way it does on a kiosk:

1. `getLoyalty()`. With `program` null there is no card to open: show no loyalty panel, but keep
   the coupon code box while `coupons` is on, because coupons don't need a programme. With both off,
   show nothing.
2. "Use your card": [`startLoyaltyCheck`](../start-loyalty-check/README.md) with the phone, email or
   card number they type, then [`confirmLoyaltyCheck`](../confirm-loyalty-check/README.md) with the
   code. Their card, rewards and offers come back; `canJoin` when they aren't a member yet, and
   [`joinLoyalty`](../join-loyalty/README.md) joins them with what the code proved.
3. A reward or an offer on their card: [`applyLoyaltyReward`](../apply-loyalty-reward/README.md)
   `{ rewardId }` or `{ grantId }`. A coupon code box at checkout: `applyLoyaltyReward({ code })`,
   no card needed.
4. [`startCheckout`](../start-checkout/README.md) as usual. The host sends the holds with the order,
   and the website's server prices them the way a till does, so the shopper pays the total they see.

What is different from a till:

- [`findLoyaltyMember`](../find-loyalty-member/README.md) is refused with `check_needed`: a number
  typed into a website proves nothing. Linking a card to a customer is a till's alone.
- `refusal: 'unavailable'` also when the website has no loyalty set up or can't reach it just now
  (never `not_found` for a loyalty route the website doesn't have).
  From `getLoyalty` as the page loads, hide the loyalty box and carry on; never block the bag. After
  the shopper tapped something (send a code, use a reward, apply a coupon code), show the `reason`
  where they tapped, so they know it didn't work. The bag and checkout carry on either way.
- At checkout, a hold that lapsed (20 minutes), or was used or released elsewhere, is refused with
  `loyalty_changed` (when the checkout starts or is priced again; at Pay, `payment-failed` with
  `resultCode: 'LoyaltyChanged'`): `startCheckout` rejects with a message starting `loyalty_changed:`, the host
  has taken it off the cart and published `loyalty`/`reward-removed` (`why: 'lapsed'`). Keep the
  shopper on the bag, show the message after the colon, and let them apply it again or pay the new
  total. See [`startCheckout`](../start-checkout/README.md#loyalty-and-coupons).
- Emptying the bag gives its holds back. A shopper who leaves the page keeps them until they lapse,
  so a reload or a 3-D Secure return finds the same bag.

In the mock, `setMockLoyaltyChannel('website')` answers like a website, and
`lapseMockLoyaltyHold(redemptionId)` makes the next `startCheckout` refuse that hold.

## Notes

- A coupon with a minimum spend (`discount.minSpendMinor`) goes on only once the sale reaches it
  (what the customer spends, not a gift card loaded on the sale), and comes off again if the cart
  drops under it. A customer's coupons and rewards come off the cart when they leave the sale or the
  cashier puts someone else on it.
- Earning and redeeming need no command: Engage earns from the saved sale and redeems the rewards on
  it on its own. A refund takes back what the sale earned and gives back the rewards used on it.
  Don't keep balances, stamps or points in custom tables.
- While a card is on the sale the host names it in the order's metadata (`engage.loyalty.member`),
  so the sale earns for that card even when nobody is on the cart as a customer. A flow leaves
  `engage.loyalty.*` keys alone.
- `offline` means the station can't reach loyalty. A slow answer (the host stops waiting after ten
  seconds) is `unavailable` with "Loyalty is slow to answer just now. Carry on with the sale.":
  show it small, never as offline.
- Never block a sale on loyalty: offline or refused, carry on and say so.
