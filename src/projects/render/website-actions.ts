import type { RenderProviderActions } from './types';

/**
 * The commands a flow can call when it is published as a public website (the storefront channel).
 * Any other command throws "not available on the storefront channel" there. The same flow can be
 * deployed as a POS app or a website, so anything a shopper uses must stick to this list.
 *
 * The flow-facing source of truth: kaching's storefront allowlist is checked against it, and Flow's
 * prompt lists these names from it. Per-field website limits live on each command's own params
 * (see `GetProductsParams.limit`).
 */
export const WEBSITE_ACTIONS = [
  'getContext',
  'getFinalContext',
  'getActiveOutlet',
  'getOutlets',
  'setOutlet',
  'getProducts',
  'getCategories',
  'getTaxTables',
  'getActiveProduct',
  'setActiveProduct',
  'getCurrentCart',
  'addProductToCart',
  'removeProductFromCart',
  'updateCartItemQuantity',
  'clearCart',
  'addProductNote',
  'getProductModifierSelections',
  'setProductModifierSelections',
  'getCompositePrice',
  'getCompositeAvailability',
  'getBookingAvailability',
  'getBookingRentalEnds',
  'addBookingToCart',
  'removeBookingFromCart',
  'getAddressOptions',
  'setOrderAddress',
  'getShippingOptions',
  'selectShippingOption',
  'getCashRoundingAmount',
  // E-gift cards: a shopper may put them in their own bag and take them out again. The server checks
  // the amount again when the order is written, and the card is issued and emailed only after payment.
  // A shopper may also ask what a card holds, under tighter rules than the till's: the company has
  // turned gift cards on for its website, the card's PIN (or a long number when it has none), the
  // same "not found" for every refusal, and a limit on tries. Spending one and loading one by its
  // number stay on the till.
  'getGiftCardSettings',
  'addEgiftCard',
  'removeNonRevenueItem',
  'getGiftCard',
  'startCheckout',
  'attachCheckoutContact',
  // Paying the order with a gift card. The page names a card (its number and PIN) and never an
  // amount: the server holds what the card can cover and makes the payment form again for the rest.
  // When the cards cover everything there is no card form, and `completeCheckout` places the order.
  'applyGiftCard',
  'removeGiftCard',
  'completeCheckout',
  'resumeCheckout',
  'getCheckoutStatus',
  'getShopperAccount',
  'requestShopperCode',
  'signInShopper',
  'signOutShopper',
  'getShopperOrders',
  'getShopperOrder',
  'searchAddresses',
  'getAddressDetails',
  // Loyalty and coupons (Engage), always in customer mode on a website: a card opens only after a code
  // sent to its phone or email came back (startLoyaltyCheck, confirmLoyaltyCheck), joining uses only
  // what that code proved, and a coupon code typed at checkout needs no card. Card lookups by number,
  // phone or email (findLoyaltyMember) are refused with `check_needed`, and linking a card to a
  // customer is a till's alone. See src/actions/get-loyalty/README.md, "On a website".
  'getLoyalty',
  'findLoyaltyMember',
  'startLoyaltyCheck',
  'confirmLoyaltyCheck',
  'joinLoyalty',
  'applyLoyaltyReward',
  'removeLoyaltyReward',
  // Custom tables, READ ONLY, and only the tables the store has shared with its websites: a public one
  // (every row, the shared columns) or a per-customer one (the signed-in shopper's own rows). Anything
  // else resolves `success: false` with a `code` and a `reason` to show (see `GetCustomTableDataResponse`).
  'getCustomTableData',
  // Subscriptions: the plans, and the sign-up — the website sends only what the shopper chose, the server prices
  // period 1 and emails the link that pays it in My Account (see src/actions/start-subscription-checkout/README.md).
  'getSubscriptionPlans',
  'startSubscriptionCheckout',
] as const satisfies readonly (keyof RenderProviderActions)[];

/**
 * The website commands that exist ONLY on a website: a POS throws "not available on the POS channel"
 * for them. Online checkout (paying it with a gift card included), shopper accounts, the store
 * picker and address lookup.
 */
export const WEBSITE_ONLY_ACTIONS = [
  'setOutlet',
  'startCheckout',
  'resumeCheckout',
  'attachCheckoutContact',
  'applyGiftCard',
  'removeGiftCard',
  'completeCheckout',
  'getCheckoutStatus',
  'getShopperAccount',
  'requestShopperCode',
  'signInShopper',
  'signOutShopper',
  'getShopperOrders',
  'getShopperOrder',
  'searchAddresses',
  'getAddressDetails',
  'startSubscriptionCheckout',
] as const satisfies readonly WebsiteAction[];

export type WebsiteAction = (typeof WEBSITE_ACTIONS)[number];
