export * from './common-types';

// command-frame defines NO domain types of its own: every CF* data type is an
// alias of the canonical shape in @final-commerce/common/pos-types (single
// source of truth). Where command-frame's own code used an older/diverged shape,
// it has been updated to the canonical one. Only command-frame's integration-
// specific types (CFContext*, CFOutletInfo, CFProjectName, refund-UI state) and
// the enums are defined locally.
import type {
  Tax,
  Tip,
  Address,
  MetadataItem,
  OrderAssignedUser,
  OrderAssignmentCreditKind,
  OrderTipShare,
  OrderInCart,
  OrderCustomStatus,
  PosDataItem,
  CartFeeTaxEntry,
  CartFeeItem,
  CartDiscountItem,
  OrderNote,
  NonRevenueItem,
  DiscountDetail,
  FeeDetail,
  DiscountLineItem,
  FeeLineItem,
  LineItem,
  TipPayment,
  RefundedTipPayment,
  PaymentMethod,
  Discount,
  CustomFee,
  Summary,
  CustomSale,
  RefundedCustomSale,
  RefundItem,
  RefundedLineItem,
  ActiveStation,
  ActiveSession,
  ActiveOutlet,
  ActiveUser,
  ActiveUserRole,
  ActiveOrder,
  ActiveCart,
  ActivePark,
  ActiveCompany,
  ActiveCustomSales,
  ActiveProduct,
  ActiveCustomer,
  FullProduct,
  ProductVariant,
  Inventory,
  ResolvedModifier,
  ResolvedModifierChoice,
  ModifierSelectionType,
  ModifierSelection,
  ModifierChoiceSelection,
  CartLineModifier,
  ProdModifierBreakdown,
  OrderLineItemModifier,
  CustomerNote,
  Attribute,
  AttributeOption,
  Category,
  Transaction,
  ActiveSplitPayment,
  BookingAvailability,
  BookingSlot,
  BookingSlotResource,
  BookingResource,
  Booking,
  BookingRentalEnd,
  CartReservation,
  OrderReservation,
  CartAddress,
  CartShipping,
  Composite,
  CompositePart,
  CompositeItem,
  CompositeChoice,
  CompositeItemUnavailable,
  CompositePick,
  CartLineComponent,
  OrderLineItemComponent,
} from '@final-commerce/common/pos-types';
import type { TaxOverride } from '@final-commerce/common';

// Enums — re-exported from common (single source). CurrencyCode keeps its name;
// CFProductType/CFUserTypes alias common's ProductType/UserTypes. Note: common's
// UserTypes uses `COMPANY_OWNER` where command-frame's enum previously had `OWNER`
// (same value `'owner'`).
export { CurrencyCode, ProductType as CFProductType, UserTypes as CFUserTypes } from '@final-commerce/common';

// Longest `setTaxOverride` note accepted — common's limit, which the host and the order schema enforce.
export { TAX_OVERRIDE_NOTE_MAX } from '@final-commerce/common';

// ---------------------------------------------------------------------------
// Domain types — all aliases of @final-commerce/common/pos-types.
// ---------------------------------------------------------------------------

/** Open record used as a base for active entities. */
export type CFActiveEntity = Record<string, unknown>;

export type CFDiscount = Discount;
export type CFCustomFee = CustomFee;
export type CFAddress = Address;
export type CFMetadataItem = MetadataItem;
export type CFOrderAssignedUser = OrderAssignedUser;
/** What an assignment earns: 'sales' and/or 'tips' (`assignOrderUser`'s `credit`). */
export type CFOrderAssignmentCreditKind = OrderAssignmentCreditKind;
/** One person's share of a tip (`tip.shares`), in minor units. */
export type CFOrderTipShare = OrderTipShare;
export type CFOrderInCart = OrderInCart;
export type CFOrderCustomStatus = OrderCustomStatus;
export type CFTax = Tax;
export type CFCartFeeTaxEntry = CartFeeTaxEntry;
export type CFInventory = Inventory;
export type CFCustomerNote = CustomerNote;
export type CFOrderNote = OrderNote;
export type CFAttributeOption = AttributeOption;
export type CFAttribute = Attribute;
export type CFTransaction = Transaction;
export type CFCategory = Category;
/**
 * FT-151 `unavailable`: `true` when the variant is marked "can't be sold here right now" at the ACTIVE outlet
 * (`setVariantUnavailable`). Independent of stock; `addProductToCart` refuses it even with backorders. The host always
 * sets it on `getProducts`. INTERIM here until `common/pos-types` ProductVariant carries it (ob_agent).
 */
export type CFProductVariant = ProductVariant & { unavailable?: boolean };
export type CFProduct = Omit<FullProduct, 'variants'> & { variants: CFProductVariant[] };
/** Composite products (FT-83): `CFProduct.composite`, the picks `addProductToCart` takes, the cart/order line's
 *  components. The host decides availability, prices and tax; a flow renders them and sends picks. */
/**
 * B41: `needsDate: true` — the composite holds a bookable item (at any depth, BOM 1.7) and CANNOT be sold without a time. Show "By date" and a
 * date and time picker filled from `getCompositeAvailability`, then pass the chosen `compositeSlot` to `addProductToCart`.
 * Until a time is chosen its bookable items read `unavailable: 'by_date'` — still pickable, never greyed out.
 * INTERIM here until `common/pos-types` Composite carries it (ob_agent).
 */
export type CFComposite = Composite & { needsDate: boolean };
export type CFCompositePart = CompositePart;
export type CFCompositeItem = CompositeItem;
export type CFCompositeChoice = CompositeChoice;
export type CFCompositeItemUnavailable = CompositeItemUnavailable;
/**
 * B41: `resourceId` — on a bookable pick only: the resource that must serve it. Omitted = the host takes the first one
 * free in that window. INTERIM here until `common/pos-types` CompositePick carries it (ob_agent).
 */
export type CFCompositePick = CompositePick & { resourceId?: string };
export type CFCartLineComponent = CartLineComponent;
export type CFOrderLineItemComponent = OrderLineItemComponent;
export type CFBookingAvailability = BookingAvailability;
export type CFBookingSlot = BookingSlot;
export type CFBookingSlotResource = BookingSlotResource;
export type CFBookingResource = BookingResource;
export type CFBooking = Booking;
export type CFBookingRentalEnd = BookingRentalEnd;
/** A service sitting in the cart, and the same sale once it is on an order. A flow that draws a
 *  cart or a receipt needs both by name — reaching into the package's dist for them is not an
 *  interface. */
export type CFCartReservation = CartReservation;
export type CFOrderReservation = OrderReservation;
/** Modifier (the till question) resolved onto a product — `CFProduct.modifiers`. */
export type CFResolvedModifier = ResolvedModifier;
export type CFResolvedModifierChoice = ResolvedModifierChoice;
export type CFModifierSelectionType = ModifierSelectionType;
/** One selected modifier choice on an order line item (wire shape). */
export type CFOrderLineItemModifier = OrderLineItemModifier;
/** Cart-line modifier answer (pre-pricing) — `CFActiveProduct.modifierSelections`. */
export type CFModifierSelection = ModifierSelection;
export type CFModifierChoiceSelection = ModifierChoiceSelection;
/** One selected choice PRICED onto a cart line — `CFActiveProduct.modifiers` (not the resolved stack). */
export type CFCartLineModifier = CartLineModifier;
/** A priced, line-extended modifier row: "Toppings - Avocado" x2, `amount` 1000. */
export type CFProdModifierBreakdown = ProdModifierBreakdown;
export type CFActiveProduct = ActiveProduct;
export type CFCustomer = ActiveCustomer;
export type CFActiveCustomer = ActiveCustomer;
export type CFTip = Tip;
export type CFSummary = Summary;
export type CFCartDiscountItem = CartDiscountItem;
export type CFCartFeeItem = CartFeeItem;
export type CFTipPayment = TipPayment;
export type CFRefundedTipPayment = RefundedTipPayment;
export type CFPaymentMethod = PaymentMethod;
export type CFSplitPayment = ActiveSplitPayment;
export type CFPosDataItem = PosDataItem;
export type CFDiscountDetail = DiscountDetail;
export type CFFeeDetail = FeeDetail;
export type CFDiscountLineItem = DiscountLineItem;
export type CFFeeLineItem = FeeLineItem;
export type CFLineItem = LineItem;
export type CFCustomSale = CustomSale;
export type CFRefundedLineItem = RefundedLineItem;
export type CFRefundedCustomSale = RefundedCustomSale;
export type CFRefundItem = RefundItem;
export type CFOrder = ActiveOrder;
export type CFActiveUserRole = ActiveUserRole;
export type CFActiveUser = ActiveUser;
export type CFActiveOutlet = ActiveOutlet;
export type CFActiveStation = ActiveStation;
export type CFSession = ActiveSession;
export type CFActiveOrder = ActiveOrder;
export type CFActiveCustomSales = ActiveCustomSales;
export type CFNonRevenueItem = NonRevenueItem;
export type CFActiveCart = ActiveCart;
/**
 * Tax turned off at the till (FT-315): on a cart line / order line / booking / custom sale it means that
 * line is untaxed; on the cart or the order it means the whole sale is. Set and cleared with `setTaxOverride`.
 */
export type CFTaxOverride = TaxOverride;
export type CFCartAddress = CartAddress;
export type CFCartShipping = CartShipping;
export type CFActivePark = ActivePark;
export type CFActiveCompany = ActiveCompany;

// ---------------------------------------------------------------------------
// command-frame integration-specific types (no common counterpart).
// ---------------------------------------------------------------------------

/** Tile kinds a SmartGrid cell can represent. Mirrors common's `BaseTile['type']`. */
export type CFTileType = 'empty' | 'product' | 'action' | 'category' | 'folder' | 'back';

/**
 * A single positioned cell in a SmartGrid layout. The wire/extension-facing shape
 * (Render's adapter maps this to/from common's `BaseTile`).
 */
export interface CFTileCell {
  /** Position of the cell within its grid (or folder). */
  index: number;
  type: CFTileType;
  /** Entity id the cell points at (product/category/folder id, action key, …). */
  entityId?: string;
  /** Opaque entity payload round-tripped with the cell. */
  entityData?: Record<string, unknown>;
}

/** A builder SmartGrid layout addressed by `gridId`, with optional folder sub-grids. */
export interface CFSmartGridLayout {
  gridId: string;
  cells: CFTileCell[];
  /** Operator-editable display name for the grid. */
  name?: string;
  /** Folder id → its cells. */
  folders?: Record<string, CFTileCell[]>;
}

/** Refund UI / selection state in POS, aligned with Render `ActiveRefundOrder`. */
export interface CFRefundProcessingStatus {
  status: string;
  isCardPresent?: boolean;
  message?: string;
}

export interface CFActiveRefundDetails {
  quantities?: Record<string, number>;
  options?: Record<string, string>;
  refundAmounts?: Record<string, number>;
  refundPayments?: CFPaymentMethod[] | null;
  currentRefundTotal?: number;
  amountRemaining?: number | null;
  buttonsDisabled?: Record<string, boolean>;
  isRefund?: boolean;
  customSalesQuantities?: Record<string, number>;
  /** Keyed by cart-fee id, plus the reserved key `'shipping'` for the order's shipping. 0/1 each. */
  cartFeesRefunds?: Record<string, number>;
  tipsRefunds?: Record<string, number>;
  refundProcessingStatus?: CFRefundProcessingStatus | null;
  sessionRefundedTotal?: number;
}

// Project name type for identifying which provider environment is active
export type CFProjectName = 'kaching' | 'Manage';

// Context for Render project (POS terminal context)
export interface CFContextRender {
  userId: string | null;
  companyId: string | null;
  companyName: string | null;
  deviceId: string | null;
  stationId: string | null;
  stationName: string | null;
  outletId: string | null;
  outletName: string | null;
  /**
   * IANA zone the SHOP keeps, resolved as the outlet's own zone, else the
   * company's — never the device's. A booking is stored as an instant, so which
   * hour and which DAY it reads as is decided entirely by the zone it is printed
   * in, and the screen's own machine is the one zone that is certainly wrong: a
   * 17:00 Monday appointment in Vancouver is 21:30 for a till in St John's, and
   * for some viewers it lands on Tuesday. Without this an app cannot label a
   * slot or an appointment honestly — it can only guess, and it guesses wrong
   * for every business that does not sit in the same zone as its screen.
   *
   * `null` when neither the outlet nor the company has one configured. Say so
   * rather than falling back to the device: a missing timezone is a setup
   * problem, and printing the machine's clock hides it.
   */
  timeZone: string | null;
  buildId: string | null;
  buildName: string | null;
  buildVersion: string | null;
  buildSourceId: string | null;
  buildIsPremium: boolean;
  isOffline: boolean;
  currency: string | null;
  /**
   * Number of minor-unit decimals for the company currency (e.g. 2 for USD
   * — $15.75 = 1575 minor units; 0 for JPY). Every money param/response on
   * this API is expressed in integer minor units; use this to convert user
   * input.
   */
  minorUnits: number | null;
  currencySymbol: string | null;
  currencyPrefix: string | null;
  currencySuffix: string | null;
  thousandSeparator: string | null;
  decimalSeparator: string | null;
  user: Record<string, unknown> | null;
  company: Omit<Record<string, unknown>, 'settings'> | null;
  station: Record<string, unknown> | null;
  outlet: Record<string, unknown> | null;
  timestamp: string;
}

// Outlet info for Manage context
export interface CFOutletInfo {
  _id?: string;
  id?: string;
  name: string;
  address?:
    | string
    | {
        address1?: string;
        address2?: string;
        city?: string;
        country?: string;
        state?: string;
        postCode?: string;
      };
  address2?: string;
  city?: string;
  state?: string;
  country?: string;
  postCode?: string;
  phone?: string;
  /** Short display alias, when the merchant set one (e.g. `DTWN`). */
  alias?: string;
  /**
   * Whether this location can take an ONLINE payment. Storefront only — it is
   * absent on a register, where it has no meaning.
   *
   * `false` means the outlet has no completed payment connection, so starting a
   * checkout against it WILL fail. A pickup picker must not offer it as a
   * selectable location, or must show it as unavailable.
   */
  connected?: boolean;
}

// Context for Manage/BuilderHub project
export interface CFContextManage {
  user: unknown;
  company: unknown;
  menuItem?: unknown;
  extensionId: string;
  outlets?: unknown[];
  timestamp: string;
}

// Legacy alias for backward compatibility
export type CFContext = CFContextRender;

// ---------------------------------------------------------------------------
// Loyalty (Engage). Engage keeps every programme, balance, reward and coupon;
// the host asks Engage with the sign-in it already holds (a till through Hub, a
// website through public-api with its storefront token) and puts what Engage
// answers on the cart itself. A flow never sees a token, a key or a customer's
// email or phone. See src/actions/get-loyalty/README.md, "On a website".
// ---------------------------------------------------------------------------

/** What a reward or an offer takes off. Money is in minor units. */
export interface CFLoyaltyDiscount {
  kind: 'free_item' | 'amount_off' | 'percent_off';
  /** amount_off, minor units. */
  valueMinor: number | null;
  /** percent_off: more than 0, at most 100. The host refuses anything else. */
  percent: number | null;
  /** free_item: one of these is free; percent_off: only these. Any item when empty. */
  productIds: string[];
  /** The most a free item or a percentage may take off, minor units. */
  maxValueMinor: number | null;
  /**
   * A coupon's minimum spend, minor units: what the customer spends on the sale (the subtotal
   * without a gift card loaded on it) has to reach it before the host places the discount, and the
   * host takes it off again if the cart drops under it.
   */
  minSpendMinor?: number | null;
}

export interface CFLoyaltyReward extends CFLoyaltyDiscount {
  id: string;
  name: string;
  /** Stamps or points it takes. */
  cost: number;
  /** On a member: whether their balance pays for it now. */
  available?: boolean;
}

export interface CFLoyaltyProgram {
  id: string;
  name: string;
  kind: 'stamps' | 'points';
  /** paused: nothing earns and nobody joins; rewards already earned can still be used. */
  status: 'live' | 'paused';
  unit: { one: string; many: string };
  rewards: CFLoyaltyReward[];
  card: { title: string; background: string; foreground: string; label: string };
}

/** A coupon waiting on a member's card, or on the sale's customer when they have none (`CFLoyaltyState.offers`). */
export interface CFLoyaltyOffer {
  grantId: string;
  offerId: string;
  name: string;
  code: string;
  discount: CFLoyaltyDiscount;
  minSpendMinor: number | null;
  /** Their own free item, for a coupon for their usual: the discount names only it. */
  item?: { productId: string; name: string } | null;
  /** Goes on a sale beside other coupons. Engage checks it when the coupon is applied. */
  combines?: boolean;
  expiresAt: string | null;
}

/** A member as a till shows them. Never their email or phone. */
export interface CFLoyaltyMember {
  id: string;
  name: string | null;
  /** The nine digits on the card and in its barcode. */
  number: string;
  balance: number;
  /** "7 of 10 stamps", "1,240 points". */
  headline: string;
  /** "3 more stamps for A drink on us", or null. */
  next: string | null;
  rewards: CFLoyaltyReward[];
  offers: CFLoyaltyOffer[];
}

/** A reward or an offer on the cart: held at Engage, its discount on the cart under `label`. */
export interface CFLoyaltyApplied {
  redemptionId: string;
  /**
   * The name of the discount on the cart: the reward's own ("A drink on us"). Engage finds the hold
   * through the order's metadata, `engage.loyalty.<redemptionId>`, which the host writes; a flow
   * leaves those keys alone.
   */
  label: string;
  name: string;
  rewardId: string | null;
  offerId: string | null;
  discount: CFLoyaltyDiscount;
  /** Where it went: the cart's discount, or a discount on the lines in `internalIds`. */
  appliedTo: 'cart' | 'lines';
  internalIds: string[];
  /** The stamps or points go back on their own if the sale isn't done by then. */
  expiresAt: string;
}

/**
 * Who is in front of the screen. Decided on the server, never by the host or the flow: `customer`
 * on a website (always) and on a station the shop marked in Engage as one customers use themselves
 * (a kiosk, a self-checkout), where a card shows only after a code sent to its phone or email came
 * back. A station the server hasn't answered for yet is `customer`.
 */
export type CFLoyaltyMode = 'staff' | 'customer';

export interface CFLoyaltyState {
  /** Null when the company has no programme running. */
  program: CFLoyaltyProgram | null;
  /** Coupons are on for this company: the host looks the sale's customer up for theirs, programme or not. */
  coupons?: boolean;
  /** The member on this sale: the cart's customer (staff), a card found or joined on it, or the card a code proved (customer). */
  member: CFLoyaltyMember | null;
  /**
   * Coupons waiting on the sale's customer when they have no card (a member's are on `member.offers`).
   * `applyLoyaltyReward({ grantId })` takes one without a member; they come off the cart if the
   * customer leaves the sale or is swapped.
   */
  offers?: CFLoyaltyOffer[];
  /** The customer on this sale isn't a member and may join. */
  canJoin: boolean;
  mode: CFLoyaltyMode;
  /** Customer mode: a code was sent and is waiting to be typed back (confirmLoyaltyCheck). */
  checkPending: boolean;
  applied: CFLoyaltyApplied[];
}

/**
 * Why a loyalty command said no. Every refusal also carries `reason`, in words for the person in
 * front of the screen.
 *
 * - `unavailable`: loyalty can't answer just now (Engage slow or unreachable; on a website also
 *   when the website has no loyalty set up), or what Engage answered can't go on a cart. Carry on
 *   without it: from getLoyalty as the page loads, hide the loyalty box; after a tap, show
 *   `reason`. Never block the sale or the bag.
 * - `loyalty_changed`: website only, at checkout. A reward or coupon held on the bag can't be used
 *   any more (it lapsed after 20 minutes, or was used or released elsewhere). The host has already
 *   taken it off the cart; `startCheckout` rejects with an error whose message starts with
 *   `loyalty_changed:` so the shopper stays on the bag and sees the new total. See
 *   src/actions/start-checkout/README.md, "Loyalty and coupons".
 */
export type CFLoyaltyRefusal =
  | 'offline'
  | 'not_live'
  | 'check_needed'
  | 'staff_only'
  | 'not_member'
  | 'no_contact'
  | 'too_many'
  | 'cannot_send'
  | 'wrong_code'
  | 'expired'
  | 'used_up'
  | 'not_found'
  | 'unavailable'
  | 'cart_discount_taken'
  | 'nothing_to_discount'
  | 'loyalty_changed'
  | 'bad_request';

/** What every loyalty command answers besides its own fields. */
export interface CFLoyaltyOutcome {
  /** False when the command was refused: `reason` says why, `refusal` says which. */
  success: boolean;
  reason?: string;
  refusal?: CFLoyaltyRefusal;
  timestamp: string;
}

/**
 * A tip the caller already collected, passed in with the payment that carries it
 * (`cashPayment`, `terminalPayment`, `tapToPayPayment`, `redeemPayment`,
 * `extensionPayment`, `integrationPayment`, `recordExternalPayment`). It is recorded ON TOP of the payment's `amount` (it never
 * counts toward the balance due) and stored on the payment like a card tip, so tip
 * reports, tip-outs and refunds see it. Passing one skips the POS's own tip prompt —
 * on screen and on the card reader.
 *
 * `{ amount: 0 }` means "no tip": your UI asked and the customer declined. The POS does
 * not ask again (no on-screen prompt, no prompt on the card reader) and records no tip.
 * Leave `tip` out only when your UI did not ask: the POS then applies its own tip prompt.
 */
export interface CFPaymentTip {
  /**
   * Tip in integer MINOR currency units: 0 (no tip) or a positive safe integer, at most the
   * order's subtotal (100%). A larger value is refused (`<command>Payment: tip.amount … is more than
   * the order's subtotal`); a bigger tip can still be taken through the POS's own tip prompt.
   */
  amount: number;
  /**
   * User id the tip belongs to. Defaults to the cashier taking the payment. The POS refuses an id
   * that is not an active user with access to this outlet (the same rule as assignOrderUser's userId).
   */
  tipTo?: string;
}
