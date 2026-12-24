/**
 * Mock Database for Standalone/Demo Mode
 * Stores mock data that mimics the Render environment
 */

import type { CFOrderStatusDefinition } from '../common-types/order-state';
import type { SubscriptionPlanView } from '../actions/get-subscription-plans/types';
import type { CashEntry } from '../actions/get-cash-transactions/types';
import {
  CFActiveCompany,
  CFActiveUser,
  CFActiveStation,
  CFActiveOutlet,
  CFActiveOrder,
  CFCustomer,
  CFProduct,
  CFComposite,
  CFCartLineComponent,
  CFProductType,
  CFUserTypes,
  CFActiveCart,
  CFCategory,
  CFAttribute,
  CurrencyCode,
  CFActiveProduct,
  CFSession,
  CFActiveRefundDetails,
  CFSmartGridLayout,
  CFBooking,
  CFBookingAvailability,
  CFBookingResource,
  CFBookingSlot,
  CFCartLineModifier,
  CFProdModifierBreakdown,
  CFModifierSelection,
  CFResolvedModifier,
  CFPaymentTip,
} from '../CommonTypes';
import { CFStockChange } from '../actions/get-stock-history/types';
import {
  cheapestCompositeItem,
  cheapestCompositePrice,
  DEFAULT_UNIT_ID,
  extendPrice,
  formatInUnit,
  poolDemand,
  resolveUnit,
  toBase,
} from '@final-commerce/common';
import { BookingRatePeriod, BookingResourceKind, ReservationStatus, buildAvailability } from '@final-commerce/common';
import type { BookingRulesInput } from '@final-commerce/common';

export * from './mocks';

/** One set of Booking rules in a dataset: the host's rule shape, keyed by the id products carry. */
export type MockBookingRules = BookingRulesInput & {
  id: string;
  /**
   * Seats per resource for rules that are not sessions (a session rule's places are
   * `sessions.spots`). Keyed by resource id; a resource not listed has one seat.
   */
  seats?: Record<string, number>;
  /** Only these resources serve the rule. Absent = every resource in the dataset. */
  resourceIds?: string[];
};

/** Replace mock catalog / context data in place (same array references mock handlers use). */
export interface MockDatabaseConfig {
  company?: Partial<CFActiveCompany>;
  outlets?: CFActiveOutlet[];
  stations?: CFActiveStation[];
  users?: CFActiveUser[];
  customers?: CFCustomer[];
  categories?: CFCategory[];
  attributes?: CFAttribute[];
  products?: CFProduct[];
  orders?: CFActiveOrder[];
  parkedOrders?: CFActiveOrder[];
  /** Who is scarce: the staff, rooms or machines the dataset's services are booked against. */
  bookingResources?: CFBookingResource[];
  /** Windows already taken when the dataset loads, so a calendar does not open empty. */
  bookings?: CFBooking[];
  /**
   * The Booking rules the dataset's bookable products point at by `bookingRulesId`. A product whose
   * rule is here gets its calendar from the host's own engine (`buildAvailability` in
   * `@final-commerce/common`), so scheduled sessions, courses, capacities and opening hours behave
   * as authored. A product whose rule is absent keeps the built-in 30-minute appointment grid.
   */
  bookingRules?: MockBookingRules[];
  orderStatuses?: CFOrderStatusDefinition[];
  /** Products hidden at an outlet (the host's `catalog-visibility`, product-level rows). Empty = sold everywhere. */
  catalogVisibility?: MockCatalogVisibility[];
  /** MOCK ONLY — the switch a test flips to make the host refuse. Absent = everything succeeds. */
  declines?: MockDeclines;
}

/** MOCK ONLY: what the mock host refuses, so a test can see how a flow treats a failure. A real till never reads this. */
export interface MockDeclines {
  /** Card payments that are declined: `terminalPayment` (cloud or reader) and `tapToPayPayment`. Cash never declines. */
  payments?: ('terminal' | 'tapToPay')[];
  /** Every `processPartialRefund` fails. */
  refunds?: boolean;
  /** Every `upsertCustomTableData` / `deleteCustomTableData` rejects with the till's only refusal text for a table write. */
  customTableWrites?: boolean;
}

export interface MockCatalogVisibility {
  productId: string;
  outletId: string;
}

// Asset Imports - Using Remote URLs to avoid build complexity with asset copying
const ASSETS_BASE_URL =
  'https://raw.githubusercontent.com/Final-Commerce/command-frame/refs/heads/main/src/demo/assets';

const logo =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5OCAxMDQiIGZpbGw9Im5vbmUiPjxwYXRoIGQ9Ik01NS4yOTk4IDUwLjE2NjJMMzcuNzQyMiA0MC4wMjkzTDMxLjcyNzQgNTAuNDQ3MkwzOC45MjQyIDU0LjYwMjJMNTUuMjk5OCA1MC4xNjYyWiIgZmlsbD0iI0E1NjhCQyIvPjxwYXRoIGQ9Ik0zMS45OTYzIDcwLjQ1MDZMNDkuNTU2OCA4MC41ODkxTDU1LjU3MTUgNzAuMTcxM0w0OC4zNzE4IDY2LjAxNDVMMzEuOTk2MyA3MC40NTA2WiIgZmlsbD0iI0E1NjhCQyIvPjxwYXRoIGQ9Ik0zNi4zNTQyIDM0LjI1NzJDMzYuMzU0MiAzNC4yNTcyIDM2LjM1ODMgMzQuMjYzNSAzNi4zNTY3IDM0LjI2NjRDMzcuMTg2OSAzNC4wNjk3IDM4LjA5MTkgMzQuMTU5NiAzOC44ODUxIDM0LjYxNzVMNjIuNjQ4NiA0OC4zMzc0TDU0LjE3MjkgMjkuOTA0OUwzNi4zNDk2IDM0LjI1ODRMMzYuMzU0MiAzNC4yNTcyWiIgZmlsbD0iI0ZDODc1MyIvPjxwYXRoIGQ9Ik0zMy4wOTg4IDE4Ljk1MDdMMzYuMzc3MiAzNC4yNDczTDE4Ljc1MjUgMzkuMzM3M0wyOC45MzcxIDIxLjY5N0MyOS44NDUzIDIwLjEyMzkgMzEuNDE1MiAxOS4xNzYxIDMzLjA5ODggMTguOTUwN1oiIGZpbGw9IiM0MkQzQTkiLz48cGF0aCBkPSJNMTguNzUzMiAzOS4zNDA2TDIwLjY4MjQgNTkuNTE3MUw0LjU3NjA3IDYzLjg5NjJMMTguNzUzMiAzOS4zNDA2WiIgZmlsbD0iIzI3OTdFOCIvPjxwYXRoIGQ9Ik0zNi4zNzc5IDM0LjI0MDNDMzYuMzc3OSAzNC4yNDAzIDM2LjM3NzQgMzQuMjQ3OCAzNi4zODAzIDM0LjI0OTVDMzUuNTYyNCAzNC40OTE5IDM0LjgyMzkgMzUuMDE5NiAzNC4zNjczIDM1LjgxMDVMMjAuNjg2OSA1OS41MDU2TDE4Ljc1NzcgMzkuMzI5MUwzNi4zODI0IDM0LjIzOTFMMzYuMzc3OSAzNC4yNDAzWiIgZmlsbD0iIzFEQkFDQiIvPjxwYXRoIGQ9Ik01NS45MzUyIDEwMS41NDNMNTEuMDgxOSA4Ni42NjU5TDMzLjI1ODcgOTEuMDE5NEw1MC45NDk5IDEwMS4yMzNDNTIuNTI3NiAxMDIuMTQ0IDU0LjM2MzggMTAyLjE4NSA1NS45MzUyIDEwMS41NDNaIiBmaWxsPSIjRkQ1MjYzIi8+PHBhdGggZD0iTTMzLjI1NDkgOTEuMDE0TDI0Ljc4MjEgNzIuNTgzMkw4LjYzMTM1IDc2Ljc5NzVMMzMuMjU0OSA5MS4wMTRaIiBmaWxsPSIjRkZDRjIzIi8+PHBhdGggZD0iTTUxLjA3OSA4Ni42NjM5QzUxLjA3OSA4Ni42NjM5IDUxLjA3NDkgODYuNjU3NiA1MS4wNzY2IDg2LjY1NDdDNTAuMjQ2NCA4Ni44NTE0IDQ5LjM0MTQgODYuNzYxNSA0OC41NDgyIDg2LjMwMzZMMjQuNzg0NiA3Mi41ODM3TDMzLjI2MDQgOTEuMDE2MUw1MS4wODM2IDg2LjY2MjdMNTEuMDc5IDg2LjY2MzlaIiBmaWxsPSIjRkM4NzUzIi8+PHBhdGggZD0iTTU0LjMzNDIgMTAxLjk2OUw1MS4wNTU4IDg2LjY3MjRMNjguNjgwNSA4MS41ODI0TDU4LjQ5NTkgOTkuMjIyN0M1Ny41ODc3IDEwMC43OTYgNTYuMDE3OCAxMDEuNzQ0IDU0LjMzNDIgMTAxLjk2OVoiIGZpbGw9IiM0MkQzQTkiLz48cGF0aCBkPSJNNjguNjgwMSA4MS41ODk5TDY2Ljc0OTMgNjEuNDE2Mkw4Mi44NTU2IDU3LjAzNzJMNjguNjgwMSA4MS41ODk5WiIgZmlsbD0iIzI3OTdFOCIvPjxwYXRoIGQ9Ik01MS4wNTU3IDg2LjY3ODZDNTEuMDU1NyA4Ni42Nzg2IDUxLjA1NjIgODYuNjcxMSA1MS4wNTMyIDg2LjY2OTVDNTEuODcxMSA4Ni40MjcxIDUyLjYwOTcgODUuODk5NCA1My4wNjYzIDg1LjEwODVMNjYuNzQ2NyA2MS40MTMzTDY4LjY3NTkgODEuNTg5OEw1MS4wNTExIDg2LjY3OThMNTEuMDU1NyA4Ni42Nzg2WiIgZmlsbD0iIzFEQkFDQiIvPjxwYXRoIGQ9Ik00Ny44OTQ5IDI2LjI3NjhDNDcuODc4IDI2LjM1OTcgNDcuODUyIDI2LjQ0NTEgNDcuODA2OCAyNi41MjM0TDQ3LjYyNzggMjYuODMzM0M0Ni43ODY1IDI4LjI5MDYgNDQuOTIzMiAyOC43ODY5IDQzLjQ2MTggMjcuOTQzMkM0Mi4wMDA0IDI3LjA5OTQgNDEuNDk4NiAyNS4yMzc2IDQyLjMzOTkgMjMuNzgwNEw0Mi41MTg5IDIzLjQ3MDRDNDIuNTY0MSAyMy4zOTIyIDQyLjYyNSAyMy4zMjY5IDQyLjY4ODQgMjMuMjcwOEwzNi40ODUzIDE5LjY4OTRDMzQuOTA3NiAxOC43Nzg2IDMzLjA3MTQgMTguNzM4MiAzMS41IDE5LjM3OTlMMzYuMzUzMyAzNC4yNTY5TDU0LjE3NjUgMjkuOTAzNUw0Ny44OTQ5IDI2LjI3NjhaIiBmaWxsPSIjRkQ1MjYzIi8+PHBhdGggZD0iTTc1LjYzODYgNDIuMzAyN0M3NS42MjE3IDQyLjM4NTcgNzUuNTk1NiA0Mi40NzExIDc1LjU1MDUgNDIuNTQ5M0w3NS4zNzE1IDQyLjg1OTNDNzQuNTMwMiA0NC4zMTY1IDcyLjY2NjkgNDQuODEyOSA3MS4yMDU0IDQzLjk2OTFDNjkuNzQ0IDQzLjEyNTQgNjkuMjQyMyA0MS4yNjM2IDcwLjA4MzYgMzkuODA2M0w3MC4yNjI2IDM5LjQ5NjNDNzAuMzA3NyAzOS40MTgxIDcwLjM2ODYgMzkuMzUyOSA3MC40MzIgMzkuMjk2N0w1NC4xNzYxIDI5LjkxMTRMNjIuNjUxOSA0OC4zNDM5TDc4LjgwMjYgNDQuMTI5NUw3NS42NDE1IDQyLjMwNDRMNzUuNjM4NiA0Mi4zMDI3WiIgZmlsbD0iI0ZGQ0YyMyIvPjxwYXRoIGQ9Ik03NS42MDU4IDQwLjgyMTlMNzUuNjQ0MiA0MC43NTUyQzc4LjE0ODEgMzYuNDE4MyA3OC42NDY1IDMxLjQ0ODggNzcuNDMwOSAyNi45MzgzQzc2LjIxNTMgMjIuNDI3OCA3My4yODQ3IDE4LjM3MTggNjguOTM1MiAxNS44NjA3QzY0LjU4NTggMTMuMzQ5NSA1OS42MDc5IDEyLjgzOTUgNTUuMDkzOSAxNC4wNDJDNTAuNTc5OSAxNS4yNDQ2IDQ2LjUyNTMgMTguMTYwOSA0NC4wMjE0IDIyLjQ5NzhMNDIuOTkxMSAyNC4yODI0QzQyLjM3MzkgMjUuMzUxNCA0Mi43NDQyIDI2LjcxNjMgNDMuODEzNCAyNy4zMzM2QzQ0Ljg4MjYgMjcuOTUwOSA0Ni4yNTE0IDI3LjU4NjIgNDYuODY2OSAyNi41MjAxTDQ3Ljg5NzMgMjQuNzM1NUM0OS43ODU3IDIxLjQ2NDcgNTIuODQ0MSAxOS4yNjczIDU2LjI1NDggMTguMzU4N0M1OS42NjU0IDE3LjQ1MDEgNjMuNDE5MSAxNy44MzI3IDY2LjY5OTQgMTkuNzI2NkM2OS45Nzk2IDIxLjYyMDQgNzIuMTg3OSAyNC42Nzk5IDczLjEwNjMgMjguMDg3OUM3NC4wMjQ4IDMxLjQ5NiA3My42NTEgMzUuMjQzNCA3MS43NjI2IDM4LjUxNDFMNzEuNzI0MSAzOC41ODA4TDcwLjczMzkgNDAuMjk1OEM3MC4xMTY3IDQxLjM2NDkgNzAuNDg3IDQyLjcyOTcgNzEuNTU2MiA0My4zNDdDNzIuNjI1NCA0My45NjQ0IDczLjk5NDIgNDMuNTk5NyA3NC42MDk4IDQyLjUzMzZMNzUuNTk5OSA0MC44MTg1TDc1LjYwNTggNDAuODIxOVoiIGZpbGw9IiMzRDRDNjYiLz48L3N2Zz4='; // crisp vector mark (was logo.png — pixelated when scaled)
const basilAlmondImg = `${ASSETS_BASE_URL}/basil-almond-paste.png`;
const beerImg = `${ASSETS_BASE_URL}/beer-paste.png`;
const beetImg = `${ASSETS_BASE_URL}/beet-paste.png`;
const caramelizedImg = `${ASSETS_BASE_URL}/caramelized-paste.png`;
const garlicOnionImg = `${ASSETS_BASE_URL}/garlic-onion-paste.png`;
const garlicImg = `${ASSETS_BASE_URL}/garlic-paste.png`;
const gingerLimeImg = `${ASSETS_BASE_URL}/ginger-lime-paste.png`;
const lemonImg = `${ASSETS_BASE_URL}/lemon-paste.png`;
const redPepperImg = `${ASSETS_BASE_URL}/red-pepper-paste.png`;
const roastedTomatoImg = `${ASSETS_BASE_URL}/roasted-tomato-paste.png`;

// --- COMPANY ---
export const MOCK_COMPANY: CFActiveCompany = {
  id: 'comp_paste_demo',
  name: 'Paste Demo Company',
  logo: logo,
  settings: {
    currencyPrefix: '$',
    currencySuffix: '',
    minorUnits: 2,
    currencySymbol: '$',
    decimalSeparator: '.',
    thousandSeparator: ',',
    decimals: { $numberInt: '2' },
  },
};

// --- OUTLETS ---
export const MOCK_OUTLET_MAIN: CFActiveOutlet = {
  id: 'outlet_main',
  _id: 'outlet_main',
  name: 'Main Kitchen',
  address: '123 Pasta Lane',
  address2: 'Suite 1',
  city: 'Rome',
  state: 'RM',
  country: 'IT',
  taxId: 'TAX-IT-001',
  postCode: '00100',
  sequenceNumber: 1,
  stripeAccountId: 'acct_paste_main',
};

// --- STATIONS ---
export const MOCK_STATION_1: CFActiveStation = {
  _id: 'station_counter_1',
  name: 'Counter 1',
  status: 'open',
  sequenceNumber: 1,
  stripeTerminalId: 'tm_1',
};

export const MOCK_STATION_2: CFActiveStation = {
  _id: 'station_counter_2',
  name: 'Counter 2',
  status: 'open',
  sequenceNumber: 2,
  stripeTerminalId: 'tm_2',
};

// --- SESSION (cash register) ---
export const MOCK_SESSION: CFSession = {
  id: 'sess_mock_1',
  stationId: MOCK_STATION_1._id,
  openingAmount: 100,
  openedBy: 'user_mario',
  currency: CurrencyCode.USD,
  minorUnits: 2,
};

// --- CASH LEDGER (cash entries of the mock session) ---
export const MOCK_CASH_ENTRIES: CashEntry[] = [];

/** Expected cash in the mock drawer: the opening amount plus and minus every entry. */
export const mockCashBalance = (): number =>
  MOCK_CASH_ENTRIES.length > 0 ? MOCK_CASH_ENTRIES[0].balance : Number(MOCK_SESSION.openingAmount) || 0;

/** Records a mock ledger entry, newest first, with its running balance. */
export const mockRecordCashEntry = (
  type: 'add' | 'withdrawal' | 'cash-drawer-opened',
  amount: number,
  note?: string,
): CashEntry => {
  const previous = mockCashBalance();
  const balance = type === 'add' ? previous + amount : type === 'withdrawal' ? previous - amount : previous;
  const entry: CashEntry = {
    id: `mock_cash_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    amount,
    balance,
    currency: MOCK_SESSION.currency ?? CurrencyCode.USD,
    note: note?.trim() || null,
    employeeId: MOCK_SESSION.openedBy ?? null,
    orderId: null,
    refundId: null,
    sessionId: MOCK_SESSION.id,
    createdAt: new Date().toISOString(),
  };
  MOCK_CASH_ENTRIES.unshift(entry);
  return entry;
};

// --- ACTIVE REFUND DETAILS (refund UI state) ---
export const MOCK_ACTIVE_REFUND_DETAILS: CFActiveRefundDetails = {
  quantities: { line_mock_1: 1 },
  options: {},
  refundAmounts: {},
  currentRefundTotal: 0,
  amountRemaining: null,
  isRefund: true,
};

// --- USERS ---
export const MOCK_USER_MARIO: CFActiveUser = {
  id: 'user_mario',
  firstName: 'Mario',
  lastName: 'Demoji',
  type: CFUserTypes.MANAGER,
  role: {
    id: 'role_manager',
    name: 'Manager',
    permissions: [],
  },
  outlets: [MOCK_OUTLET_MAIN.id],
  companies: [MOCK_COMPANY.id!],
};

export const MOCK_USER_LUIGI: CFActiveUser = {
  id: 'user_luigi',
  firstName: 'Luigi',
  lastName: 'Demoji',
  type: CFUserTypes.CASHIER,
  role: {
    id: 'role_cashier',
    name: 'Cashier',
    permissions: [],
  },
  outlets: [MOCK_OUTLET_MAIN.id],
  companies: [MOCK_COMPANY.id!],
};

// --- CUSTOMERS ---
export const MOCK_CUSTOMER_1: CFCustomer = {
  _id: 'cust_giuseppe',
  companyId: MOCK_COMPANY.id!,
  email: 'giuseppe@example.com',
  firstName: 'Giuseppe',
  lastName: 'Verdi',
  phone: '555-0101',
  billing: {
    firstName: 'Giuseppe',
    lastName: 'Verdi',
    address1: 'Via Roma 1',
    address2: '',
    city: 'Milano',
    postCode: '20100',
    country: 'IT',
  },
  shipping: null,
};

export const MOCK_CUSTOMER_2: CFCustomer = {
  _id: 'cust_sofia',
  companyId: MOCK_COMPANY.id!,
  email: 'sofia@example.com',
  firstName: 'Sofia',
  lastName: 'Loren',
  phone: '555-0102',
  billing: null,
  shipping: null,
};

export const MOCK_CUSTOMER_3: CFCustomer = {
  _id: 'cust_alessandro',
  companyId: MOCK_COMPANY.id!,
  email: 'alessandro@example.com',
  firstName: 'Alessandro',
  lastName: 'Volta',
  phone: '555-0103',
  billing: null,
  shipping: null,
};

export const MOCK_CUSTOMER_4: CFCustomer = {
  _id: 'cust_isabella',
  companyId: MOCK_COMPANY.id!,
  email: 'isabella@example.com',
  firstName: 'Isabella',
  lastName: 'Rossellini',
  phone: '555-0104',
  billing: null,
  shipping: null,
};

export const MOCK_CUSTOMER_5: CFCustomer = {
  _id: 'cust_leonardo',
  companyId: MOCK_COMPANY.id!,
  email: 'leonardo@example.com',
  firstName: 'Leonardo',
  lastName: 'Da Vinci',
  phone: '555-0105',
  billing: null,
  shipping: null,
};

// --- CATEGORIES ---
export const MOCK_CATEGORY_PASTES: CFCategory = {
  id: 'cat_pastes',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  name: 'Pastes',
  externalId: 'ext_cat_pastes',
  companyId: MOCK_COMPANY.id!,
};

export const MOCK_CATEGORY_SPECIALTY: CFCategory = {
  id: 'cat_specialty',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  name: 'Specialty',
  externalId: 'ext_cat_specialty',
  companyId: MOCK_COMPANY.id!,
  parentId: 'cat_pastes',
};

export const MOCK_CATEGORY_BASIC: CFCategory = {
  id: 'cat_basic',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  name: 'Basic',
  externalId: 'ext_cat_basic',
  companyId: MOCK_COMPANY.id!,
  parentId: 'cat_pastes',
};

export const MOCK_CATEGORY_VEGAN: CFCategory = {
  id: 'cat_vegan',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  name: 'Vegan',
  externalId: 'ext_cat_vegan',
  companyId: MOCK_COMPANY.id!,
};

export const MOCK_CATEGORY_SPICY: CFCategory = {
  id: 'cat_spicy',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  name: 'Spicy',
  externalId: 'ext_cat_spicy',
  companyId: MOCK_COMPANY.id!,
};

// --- ATTRIBUTES ---
export const MOCK_ATTRIBUTE_SIZE: CFAttribute = {
  id: 'attr_size',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  companyId: MOCK_COMPANY.id!,
  optionName: 'Size',
  sortingOrder: 0,
  options: [
    { name: 'S', order: 0 },
    { name: 'M', order: 1 },
    { name: 'L', order: 2 },
  ],
};

export const MOCK_ATTRIBUTE_COLOR: CFAttribute = {
  id: 'attr_color',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  companyId: MOCK_COMPANY.id!,
  optionName: 'Color',
  sortingOrder: 1,
  options: [
    { name: 'Red', order: 0 },
    { name: 'Blue', order: 1 },
  ],
};

// --- PRODUCTS ---
const createInventory = (stock: number) => [{ warehouse: 'main', outletId: MOCK_OUTLET_MAIN.id, stock }];

// Helper for Simple Product
const createSimpleProduct = (
  id: string,
  name: string,
  price: number,
  image: string,
  categories: CFCategory[],
  description: string,
): CFProduct => {
  const sku = `SKU-${id.toUpperCase()}`;
  return {
    _id: id,
    name,
    companyId: MOCK_COMPANY.id!,
    externalId: `ext_${id}`,
    sku,
    currency: CurrencyCode.USD,
    minorUnits: 2,
    minPrice: price,
    maxPrice: price,
    status: 'active',
    productType: CFProductType.SIMPLE,
    composite: null,
    taxTable: 'tax_standard',
    description,
    images: [image],
    categories: categories.map((c) => ({ name: c.name, externalId: c.externalId ?? c.id })),
    attributes: [],
    variants: [
      {
        _id: `${id}_var_main`,
        sku,
        price,
        salePrice: 0,
        isOnSale: false,
        manageStock: true,
        unavailable: false,
        externalId: `ext_${id}_var`,
        attributes: [],
        inventory: createInventory(100),
      },
    ],
  };
};

// Helper for Variable Product (Size: Small, Large)
const createVariableProduct = (
  id: string,
  name: string,
  basePrice: number,
  largePrice: number,
  image: string,
  categories: CFCategory[],
  description: string,
): CFProduct => {
  const skuBase = `SKU-${id.toUpperCase()}`;
  return {
    _id: id,
    name,
    companyId: MOCK_COMPANY.id!,
    externalId: `ext_${id}`,
    sku: skuBase,
    currency: CurrencyCode.USD,
    minorUnits: 2,
    minPrice: basePrice,
    maxPrice: largePrice,
    status: 'active',
    productType: CFProductType.VARIABLE,
    composite: null,
    taxTable: 'tax_standard',
    description,
    images: [image],
    categories: categories.map((c) => ({ name: c.name, externalId: c.externalId ?? c.id })),
    attributes: [{ name: 'Size', values: ['Small', 'Large'] }],
    variants: [
      {
        _id: `${id}_var_small`,
        sku: `${skuBase}-S`,
        price: basePrice,
        salePrice: 0,
        isOnSale: false,
        manageStock: true,
        unavailable: false,
        externalId: `ext_${id}_var_s`,
        attributes: [{ name: 'Size', value: 'Small' }],
        inventory: createInventory(50),
      },
      {
        _id: `${id}_var_large`,
        sku: `${skuBase}-L`,
        price: largePrice,
        salePrice: 0,
        isOnSale: false,
        manageStock: true,
        unavailable: false,
        externalId: `ext_${id}_var_l`,
        attributes: [{ name: 'Size', value: 'Large' }],
        inventory: createInventory(30),
      },
    ],
  };
};

export const MOCK_PRODUCT_BASIL_ALMOND = createSimpleProduct(
  'prod_basil_almond',
  'Basil Almond Paste',
  1200,
  basilAlmondImg,
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_SPECIALTY, MOCK_CATEGORY_VEGAN],
  'A rich blend of fresh basil and roasted almonds.',
);

export const MOCK_PRODUCT_BEER = createVariableProduct(
  'prod_beer',
  'Beer Paste',
  1500,
  2500,
  beerImg,
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_SPECIALTY],
  'Unique paste infused with dark lager.',
);
// Demo of `setVariantUnavailable`: the large jar is marked unavailable at the outlet, so `addProductToCart` refuses it.
MOCK_PRODUCT_BEER.variants[1].unavailable = true;

export const MOCK_PRODUCT_BEET = createSimpleProduct(
  'prod_beet',
  'Beet Paste',
  1000,
  beetImg,
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_BASIC, MOCK_CATEGORY_VEGAN],
  'Earthy and sweet beet paste, perfect for salads.',
);

export const MOCK_PRODUCT_CARAMELIZED = createVariableProduct(
  'prod_caramelized',
  'Caramelized Paste',
  1400,
  2200,
  caramelizedImg,
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_SPECIALTY, MOCK_CATEGORY_VEGAN],
  'Slow-cooked caramelized onion paste.',
);

export const MOCK_PRODUCT_GARLIC_ONION = createVariableProduct(
  'prod_garlic_onion',
  'Garlic Onion Paste',
  1100,
  1800,
  garlicOnionImg,
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_BASIC, MOCK_CATEGORY_VEGAN],
  'Classic savory base for any dish.',
);

export const MOCK_PRODUCT_GARLIC = createSimpleProduct(
  'prod_garlic',
  'Garlic Paste',
  900,
  garlicImg,
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_BASIC, MOCK_CATEGORY_VEGAN],
  'Pure, intense garlic paste.',
);

export const MOCK_PRODUCT_GINGER_LIME = createVariableProduct(
  'prod_ginger_lime',
  'Ginger Lime Paste',
  1300,
  2000,
  gingerLimeImg,
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_SPECIALTY, MOCK_CATEGORY_SPICY, MOCK_CATEGORY_VEGAN],
  'Zesty and spicy, great for asian cuisine.',
);

export const MOCK_PRODUCT_LEMON = createSimpleProduct(
  'prod_lemon',
  'Lemon Paste',
  1050,
  lemonImg,
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_BASIC, MOCK_CATEGORY_VEGAN],
  'Bright citrus flavor concentrate.',
);

export const MOCK_PRODUCT_RED_PEPPER = createVariableProduct(
  'prod_red_pepper',
  'Red Pepper Paste',
  1250,
  1900,
  redPepperImg,
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_BASIC, MOCK_CATEGORY_SPICY, MOCK_CATEGORY_VEGAN],
  'Roasted red peppers with a hint of spice.',
);

export const MOCK_PRODUCT_ROASTED_TOMATO = createVariableProduct(
  'prod_roasted_tomato',
  'Roasted Tomato Paste',
  1150,
  1850,
  roastedTomatoImg,
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_BASIC, MOCK_CATEGORY_VEGAN],
  'Deep, umami-rich tomato flavor.',
);

export const MOCK_PRODUCT_MINT_LEMON = createSimpleProduct(
  'prod_mint_lemon',
  'Mint Lemon Paste',
  1200,
  lemonImg, // Reusing lemon image for now
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_SPECIALTY, MOCK_CATEGORY_VEGAN],
  'Refreshing mint and lemon blend.',
);

export const MOCK_PRODUCT_CHILI_GARLIC = createVariableProduct(
  'prod_chili_garlic',
  'Chili Garlic Paste',
  1050,
  1650,
  redPepperImg, // Reusing red pepper image
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_BASIC, MOCK_CATEGORY_SPICY, MOCK_CATEGORY_VEGAN],
  'Spicy garlic paste with chili flakes.',
);

export const MOCK_PRODUCT_HABANERO = createSimpleProduct(
  'prod_habanero',
  'Habanero Paste',
  1400,
  redPepperImg, // Reusing red pepper image
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_SPICY, MOCK_CATEGORY_VEGAN],
  'Extremely spicy habanero concentrate.',
);

export const MOCK_PRODUCT_BLACK_GARLIC = createSimpleProduct(
  'prod_black_garlic',
  'Black Garlic Paste',
  1800,
  garlicImg, // Reusing garlic image
  [MOCK_CATEGORY_PASTES, MOCK_CATEGORY_SPECIALTY, MOCK_CATEGORY_VEGAN],
  'Fermented black garlic paste, sweet and savory.',
);

// --- ORDERS ---
// Helper to create line item
const createLineItem = (product: CFProduct, variantIndex: number = 0, quantity: number = 1) => {
  const variant = product.variants[variantIndex];
  // Same contract as a real order line: the unit is FROZEN on the line (a re-rated unit must
  // not restate old orders), and the money is extendPrice — price × quantity may carry a
  // fractional quantity, and the raw multiply would put fractional cents on the order.
  const unit = variant.unitId ? resolveUnit(variant.unitId) : undefined;
  const total = extendPrice(variant.price, quantity);
  return {
    productId: product._id,
    variantId: variant._id,
    name: product.name,
    quantity,
    price: variant.price,
    ...(unit
      ? {
          unitId: unit.unitId,
          unitAbbreviation: unit.abbreviation,
          unitRatioToBase: unit.ratioToBase,
          stockQuantity: toBase(quantity, unit),
        }
      : {}),
    taxes: [],
    discount: {
      itemDiscounts: [],
      cartDiscount: { percentage: 0, amount: 0 },
    },
    fee: { itemFees: [] },
    totalTax: 0,
    total,
    lineNetWithFees: total,
    metadata: [],
    image: product.images?.[0] || '',
    sku: variant.sku,
    stock: variant.inventory?.[0]?.stock || 0,
    attributes: variant.attributes.map((a) => `${a.name}: ${a.value}`).join(', '),
  };
};

export const MOCK_ORDER_1: CFActiveOrder = {
  _id: 'order_1001',
  currency: CurrencyCode.USD,
  minorUnits: 2,
  receiptId: '1001-0001',
  companyId: MOCK_COMPANY.id!,
  externalId: null,
  status: 'completed',
  paymentState: 'paid',
  fulfillmentState: 'fulfilled',
  displayState: 'Completed',
  customer: MOCK_CUSTOMER_1,
  summary: {
    total: 2100,
    subtotalAfterFees: 2100,
    discountTotal: 0,
    shippingTotal: 0,
    totalTaxes: 0,
    taxes: [],
    isTaxInclusive: false,
  },
  cartDiscount: null,
  cartFees: [],
  paymentMethods: [
    {
      transactionId: 'trans_cash_1',
      paymentType: 'cash',
      amount: 2100,
      timestamp: new Date().toISOString(),
      processor: 'cash',
    },
  ],
  source: 'pos',
  posData: {
    outlet: MOCK_OUTLET_MAIN.id,
    station: MOCK_STATION_1._id,
    employee: MOCK_USER_LUIGI.id,
  },
  sessionId: 'sess_1',
  metadata: [],
  billing: MOCK_CUSTOMER_1.billing || null,
  shipping: null,
  lineItems: [createLineItem(MOCK_PRODUCT_GARLIC, 0, 1), createLineItem(MOCK_PRODUCT_BASIL_ALMOND, 0, 1)],
  customSales: [],
  balance: 0,
  user: MOCK_USER_LUIGI,
  outlet: MOCK_OUTLET_MAIN,
  station: MOCK_STATION_1,
  createdAt: new Date().toISOString(),
};

export const MOCK_ORDER_2: CFActiveOrder = {
  _id: 'order_1002',
  currency: CurrencyCode.USD,
  minorUnits: 2,
  receiptId: '1001-0002',
  companyId: MOCK_COMPANY.id!,
  externalId: null,
  status: 'completed',
  paymentState: 'paid',
  fulfillmentState: 'fulfilled',
  displayState: 'Completed',
  customer: MOCK_CUSTOMER_2,
  summary: {
    total: 3000,
    subtotalAfterFees: 3000,
    discountTotal: 0,
    shippingTotal: 0,
    totalTaxes: 0,
    taxes: [],
    isTaxInclusive: false,
  },
  cartDiscount: null,
  cartFees: [],
  paymentMethods: [
    {
      transactionId: 'trans_card_1',
      paymentType: 'credit_card',
      amount: 3000,
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      processor: 'stripe',
    },
  ],
  source: 'pos',
  posData: {
    outlet: MOCK_OUTLET_MAIN.id,
    station: MOCK_STATION_2._id,
    employee: MOCK_USER_MARIO.id,
  },
  sessionId: 'sess_2',
  metadata: [],
  billing: null,
  shipping: null,
  lineItems: [createLineItem(MOCK_PRODUCT_BEER, 0, 2)],
  customSales: [],
  balance: 0,
  user: MOCK_USER_MARIO,
  outlet: MOCK_OUTLET_MAIN,
  station: MOCK_STATION_2,
  createdAt: new Date(Date.now() - 3600000).toISOString(),
};

export const MOCK_ORDER_3: CFActiveOrder = {
  _id: 'order_1003',
  currency: CurrencyCode.USD,
  minorUnits: 2,
  receiptId: '1001-0003',
  companyId: MOCK_COMPANY.id!,
  externalId: null,
  status: 'refunded',
  paymentState: 'refunded',
  fulfillmentState: 'fulfilled',
  displayState: 'Refunded',
  customer: MOCK_CUSTOMER_3,
  summary: {
    total: 1500,
    subtotalAfterFees: 1500,
    discountTotal: 0,
    shippingTotal: 0,
    totalTaxes: 0,
    taxes: [],
    isTaxInclusive: false,
  },
  cartDiscount: null,
  cartFees: [],
  paymentMethods: [
    {
      transactionId: 'trans_card_2',
      paymentType: 'credit_card',
      amount: 1500,
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      processor: 'stripe',
    },
  ],
  source: 'pos',
  posData: {
    outlet: MOCK_OUTLET_MAIN.id,
    station: MOCK_STATION_1._id,
    employee: MOCK_USER_MARIO.id,
  },
  sessionId: 'sess_3',
  metadata: [],
  billing: null,
  shipping: null,
  lineItems: [createLineItem(MOCK_PRODUCT_BEET, 0, 1)],
  customSales: [],
  balance: 0,
  user: MOCK_USER_MARIO,
  outlet: MOCK_OUTLET_MAIN,
  station: MOCK_STATION_1,
  createdAt: new Date(Date.now() - 7200000).toISOString(),
};

// Open order with one captured deposit leg — voidable via the refund branch
// (demoes voidOrder's `refunded` outcome). Copied from MOCK_ORDER_1, id/state/
// paymentMethods changed.
export const MOCK_ORDER_4: CFActiveOrder = {
  _id: 'order_1004',
  currency: CurrencyCode.USD,
  minorUnits: 2,
  receiptId: '1001-0004',
  companyId: MOCK_COMPANY.id!,
  externalId: null,
  status: 'in_progress',
  paymentState: 'partially_paid',
  fulfillmentState: 'pending',
  displayState: 'Partially Paid',
  customer: MOCK_CUSTOMER_5,
  summary: {
    total: 2500,
    subtotalAfterFees: 2500,
    discountTotal: 0,
    shippingTotal: 0,
    totalTaxes: 0,
    taxes: [],
    isTaxInclusive: false,
  },
  cartDiscount: null,
  cartFees: [],
  paymentMethods: [
    {
      transactionId: 'trans_cash_2',
      paymentType: 'cash',
      amount: 1000,
      timestamp: new Date(Date.now() - 600000).toISOString(),
      processor: 'cash',
    },
  ],
  source: 'pos',
  posData: {
    outlet: MOCK_OUTLET_MAIN.id,
    station: MOCK_STATION_2._id,
    employee: MOCK_USER_MARIO.id,
  },
  sessionId: 'sess_4',
  metadata: [],
  billing: null,
  shipping: null,
  lineItems: [createLineItem(MOCK_PRODUCT_RED_PEPPER, 0, 1)],
  customSales: [],
  balance: 1500,
  user: MOCK_USER_MARIO,
  outlet: MOCK_OUTLET_MAIN,
  station: MOCK_STATION_2,
  createdAt: new Date(Date.now() - 600000).toISOString(),
};

export const MOCK_PARKED_ORDER_1: CFActiveOrder = {
  _id: 'parked_2001',
  currency: CurrencyCode.USD,
  minorUnits: 2,
  receiptId: 'PARK-0001',
  companyId: MOCK_COMPANY.id!,
  externalId: null,
  status: 'parked',
  paymentState: 'unpaid',
  fulfillmentState: 'pending',
  displayState: 'Parked',
  customer: MOCK_CUSTOMER_4,
  summary: {
    total: 2100,
    subtotalAfterFees: 2100,
    discountTotal: 0,
    shippingTotal: 0,
    totalTaxes: 0,
    taxes: [],
    isTaxInclusive: false,
  },
  cartDiscount: null,
  cartFees: [],
  paymentMethods: [],
  source: 'pos',
  posData: {
    outlet: MOCK_OUTLET_MAIN.id,
    station: MOCK_STATION_1._id,
    employee: MOCK_USER_LUIGI.id,
  },
  sessionId: 'sess_park_1',
  metadata: [],
  billing: null,
  shipping: null,
  lineItems: [createLineItem(MOCK_PRODUCT_LEMON, 0, 2)],
  customSales: [],
  balance: 2100,
  user: MOCK_USER_LUIGI,
  outlet: MOCK_OUTLET_MAIN,
  station: MOCK_STATION_1,
  createdAt: new Date(Date.now() - 1800000).toISOString(),
};

export const MOCK_PARKED_ORDER_2: CFActiveOrder = {
  _id: 'parked_2002',
  currency: CurrencyCode.USD,
  minorUnits: 2,
  receiptId: 'PARK-0002',
  companyId: MOCK_COMPANY.id!,
  externalId: null,
  status: 'parked',
  paymentState: 'unpaid',
  fulfillmentState: 'pending',
  displayState: 'Parked',
  customer: null,
  summary: {
    total: 2500,
    subtotalAfterFees: 2500,
    discountTotal: 0,
    shippingTotal: 0,
    totalTaxes: 0,
    taxes: [],
    isTaxInclusive: false,
  },
  cartDiscount: null,
  cartFees: [],
  paymentMethods: [],
  source: 'pos',
  posData: {
    outlet: MOCK_OUTLET_MAIN.id,
    station: MOCK_STATION_2._id,
    employee: MOCK_USER_MARIO.id,
  },
  sessionId: 'sess_park_2',
  metadata: [],
  billing: null,
  shipping: null,
  lineItems: [createLineItem(MOCK_PRODUCT_CARAMELIZED, 0, 1), createLineItem(MOCK_PRODUCT_GINGER_LIME, 0, 1)],
  customSales: [],
  balance: 2500,
  user: MOCK_USER_MARIO,
  outlet: MOCK_OUTLET_MAIN,
  station: MOCK_STATION_2,
  createdAt: new Date(Date.now() - 900000).toISOString(),
};

// --- EXPORT COLLECTIONS ---

export const MOCK_USERS = [MOCK_USER_MARIO, MOCK_USER_LUIGI];
export const MOCK_STATIONS = [MOCK_STATION_1, MOCK_STATION_2];
export const MOCK_OUTLETS = [MOCK_OUTLET_MAIN];
export const MOCK_CUSTOMERS = [MOCK_CUSTOMER_1, MOCK_CUSTOMER_2, MOCK_CUSTOMER_3, MOCK_CUSTOMER_4, MOCK_CUSTOMER_5];
export const MOCK_CATEGORIES = [
  MOCK_CATEGORY_PASTES,
  MOCK_CATEGORY_SPECIALTY,
  MOCK_CATEGORY_BASIC,
  MOCK_CATEGORY_VEGAN,
  MOCK_CATEGORY_SPICY,
];
export const MOCK_ATTRIBUTES: CFAttribute[] = [MOCK_ATTRIBUTE_SIZE, MOCK_ATTRIBUTE_COLOR];
// A service, not a thing on a shelf: no stock, sold as a slot of somebody's time.
// `bookingRulesId` is what tells a catalogue screen to ask for slots instead of stock.
export const MOCK_PRODUCT_HAIRCUT: CFProduct = {
  ...createSimpleProduct('prod_haircut', 'Haircut', 4500, '', [MOCK_CATEGORY_SPECIALTY], 'Cut and finish, 30 minutes.'),
  images: [],
  productType: CFProductType.BOOKING,
  bookingRulesId: 'rule_salon_30',
};

// A composite (FT-83) as the host serves it: the merchant's price 27.00, items add only their upcharges (B31); each item
// keeps its own tax (`taxTable` empty). One item points at a deleted variant (unavailable), one is a whole category.
export const MOCK_PRODUCT_PASTE_TRIO: CFProduct = {
  ...createSimpleProduct(
    'prod_paste_trio',
    'Paste Trio',
    2700,
    basilAlmondImg,
    [MOCK_CATEGORY_PASTES],
    'Pick a paste and a spicy one.',
  ),
  productType: CFProductType.COMPOSITE,
  taxTable: '',
  // B43: a composite has no modifiers of its own; its items carry theirs.
  modifiers: [],
  composite: {
    available: true,
    basePrice: 2700,
    fromPrice: 2800,
    parts: [
      {
        _id: 'part_paste',
        name: 'Paste',
        required: true,
        min: 1,
        max: 1,
        defaultPick: { itemId: 'item_basil', variantId: 'prod_basil_almond_var_main' },
        items: [
          {
            _id: 'item_basil',
            variantId: 'prod_basil_almond_var_main',
            categoryId: null,
            name: 'Basil Almond Paste',
            extraCharge: 0,
            quantity: 1,
            cost: 0,
            unavailable: null,
            choices: [
              {
                productId: 'prod_basil_almond',
                variantId: 'prod_basil_almond_var_main',
                name: 'Basil Almond Paste',
                attributes: [],
                // The picked product's own modifiers (B28): taxed at its table, sent in the pick.
                modifiers: [
                  {
                    _id: 'mod_texture',
                    name: 'Texture',
                    selectionType: 'single',
                    required: false,
                    sortOrder: 0,
                    choices: [
                      { _id: 'choice_smooth', name: 'Smooth', price: 0, sortOrder: 0 },
                      { _id: 'choice_chunky', name: 'Chunky', price: 50, sortOrder: 1 },
                    ],
                  },
                ],
              },
            ],
          },
          {
            _id: 'item_gone',
            variantId: 'prod_gone_var_main',
            categoryId: null,
            name: '',
            extraCharge: 0,
            quantity: 1,
            cost: 0,
            unavailable: 'deleted',
            choices: [],
          },
        ],
      },
      {
        _id: 'part_spicy',
        name: null,
        required: true,
        min: 1,
        max: 2,
        // "Pick up to 2": no preselected pick (B29 = D36) — the till shows how many are still needed.
        defaultPick: null,
        items: [
          {
            _id: 'item_spicy',
            variantId: null,
            categoryId: MOCK_CATEGORY_SPICY.id,
            name: 'Spicy',
            extraCharge: 100,
            quantity: 1,
            cost: 100,
            unavailable: null,
            choices: [
              {
                productId: 'prod_habanero',
                variantId: 'prod_habanero_var_main',
                name: 'Habanero Paste',
                attributes: [],
              },
            ],
          },
        ],
      },
    ],
  },
};

export const MOCK_PRODUCTS = [
  MOCK_PRODUCT_PASTE_TRIO,
  MOCK_PRODUCT_BASIL_ALMOND,
  MOCK_PRODUCT_BEER,
  MOCK_PRODUCT_BEET,
  MOCK_PRODUCT_CARAMELIZED,
  MOCK_PRODUCT_GARLIC_ONION,
  MOCK_PRODUCT_GARLIC,
  MOCK_PRODUCT_GINGER_LIME,
  MOCK_PRODUCT_LEMON,
  MOCK_PRODUCT_RED_PEPPER,
  MOCK_PRODUCT_ROASTED_TOMATO,
  MOCK_PRODUCT_MINT_LEMON,
  MOCK_PRODUCT_CHILI_GARLIC,
  MOCK_PRODUCT_HABANERO,
  MOCK_PRODUCT_BLACK_GARLIC,
  MOCK_PRODUCT_HAIRCUT,
];
export const MOCK_ORDERS = [MOCK_ORDER_1, MOCK_ORDER_2, MOCK_ORDER_3, MOCK_ORDER_4];
/**
 * A plan on the demo composite, as `getSubscriptionPlans` serves it: its own price per period, not the sum of its lines.
 * Two terms of one plan (`termGroupId`): the same lines, each its own period and price.
 */
export const MOCK_SUBSCRIPTION_PLANS: SubscriptionPlanView[] = [
  {
    _id: 'plan_paste_week',
    name: 'Paste Trio - 3 a week',
    lines: [{ variantId: MOCK_PRODUCT_PASTE_TRIO.variants[0]._id, quantity: 3 }],
    unitAmount: 7500,
    currency: CurrencyCode.USD,
    recurring: { interval: 'week', intervalCount: 1 },
    unavailable: null,
    // The composite line, once per portion.
    portionsToPick: Array.from({ length: 3 }, () => ({ variantId: MOCK_PRODUCT_PASTE_TRIO.variants[0]._id })),
    discount: null,
    discountedUnitAmount: null,
    iterations: null,
    termGroupId: 'term_group_paste',
  },
  {
    _id: 'plan_paste_two_weeks',
    name: 'Paste Trio - 3 every 2 weeks',
    lines: [{ variantId: MOCK_PRODUCT_PASTE_TRIO.variants[0]._id, quantity: 3 }],
    unitAmount: 7000,
    currency: CurrencyCode.USD,
    recurring: { interval: 'week', intervalCount: 2 },
    unavailable: null,
    portionsToPick: Array.from({ length: 3 }, () => ({ variantId: MOCK_PRODUCT_PASTE_TRIO.variants[0]._id })),
    discount: null,
    discountedUnitAmount: null,
    iterations: null,
    termGroupId: 'term_group_paste',
  },
];
/** Nothing hidden by default; `setMockDatabase({ catalogVisibility })` hides products at an outlet. */
export const MOCK_CATALOG_VISIBILITY: MockCatalogVisibility[] = [];

/**
 * The host's cart stock check for composites (kaching `compositeStockRefusal`), over the demo shelves — a copy: what the
 * cart takes of each component's variant (plain lines and components × their line quantity) against its shelf here.
 * The demo has no pools, so it counts per variant — in base units (common `poolDemand`), as the host does; its shelf
 * reads in the variant's own unit. Untracked and backordered variants are never short.
 */
export function mockCompositeStockRefusal(
  products: {
    variantId: string;
    quantity: number;
    unit?: CFCartLineComponent['unit'];
    components?: CFCartLineComponent[];
  }[],
): string | null {
  const components = products.flatMap((product) => product.components ?? []);
  const demand = poolDemand(products);
  for (const component of components) {
    const variant = MOCK_PRODUCTS.flatMap((product) => product.variants).find(
      (candidate) => candidate._id === component.variantId,
    );
    if (!variant?.manageStock || variant.allowBackorder) continue;
    const left = variant.inventory?.find((row) => row.outletId === MOCK_OUTLET.id)?.stock ?? 0;
    const { unit } = component;
    if ((demand.get(component.variantId) ?? 0) > (unit ? toBase(left, unit) : left))
      return `${component.name}: only ${unit && unit.unitId !== DEFAULT_UNIT_ID ? `${formatInUnit(left, unit)} ${unit.abbreviation}` : left} left`;
  }
  return null;
}

/** Product ids hidden at the demo's active outlet. */
export const mockHiddenProductIds = (): Set<string> =>
  new Set(MOCK_CATALOG_VISIBILITY.filter((row) => row.outletId === MOCK_OUTLET.id).map((row) => row.productId));

/**
 * The host's outlet rules for a composite (kaching `resolveComposite`), over the demo's static view — a copy, change both
 * in one step: an item whose product is hidden here is left out, a category item keeps only products sold here (none →
 * `'empty'`), an Optional part with nothing to pick is not offered, a required one with nothing makes it unavailable,
 * and the D36 default and "from" price are read off what is left.
 */
/** B41: the seats a bookable demo product has free in the slot starting at `startAt` — as the host reads them. */
export function mockBookableWindow(productId: string, startAt: string): { free: number; slot: CFBookingSlot | null } {
  const at = new Date(startAt);
  const slot =
    mockBookingAvailability(productId, at, new Date(+at + 86_400_000)).slots.find(
      (candidate) => +new Date(candidate.startAt) === +at && candidate.canStart,
    ) ?? null;
  return { free: slot?.free ?? 0, slot };
}

export const mockIsBookable = (productId: string) =>
  MOCK_PRODUCTS.find((product) => product._id === productId)?.productType === CFProductType.BOOKING;

export function mockCompositeAtOutlet(
  composite: Omit<CFComposite, 'needsDate'>,
  hidden = mockHiddenProductIds(),
  /** B41: the window bookable items are judged in; absent = `by_date`. */
  slot?: { startAt: string },
): CFComposite {
  // B41: a bookable item is judged by seats in the window, never by stock; with no window it waits for a date.
  const bookable = (item: CFComposite['parts'][number]['items'][number]) =>
    !!item.variantId && item.choices.some((choice) => mockIsBookable(choice.productId));
  const seatsFor = (item: CFComposite['parts'][number]['items'][number]) =>
    !slot
      ? ('by_date' as const)
      : mockBookableWindow(item.choices[0].productId, slot.startAt).free >= item.quantity
        ? null
        : ('fully_booked' as const);
  // BOM 1.7: a bookable inside an inner composite asks for a date too.
  const holdsBooking = (parts: CFComposite['parts']): boolean =>
    parts.some((part) =>
      part.items.some((item) => bookable(item) || (!!item.composite && holdsBooking(item.composite.parts))),
    );
  const offered = (item: { unavailable: CFComposite['parts'][number]['items'][number]['unavailable'] }) =>
    !item.unavailable || item.unavailable === 'by_date';
  // B35: a tracked variant without `quantity` on the demo shelf here (and no backorder) is sold out.
  const soldOut = (variantId: string, quantity: number) => {
    const variant = MOCK_PRODUCTS.flatMap((product) => product.variants).find(
      (candidate) => candidate._id === variantId,
    );
    if (!variant?.manageStock || variant.allowBackorder) return false;
    return (variant.inventory?.find((row) => row.outletId === MOCK_OUTLET.id)?.stock ?? 0) < quantity;
  };
  // B36e: "N left" on a unit-sold tracked choice — the demo shelf already reads in the variant's own unit.
  const withStockLeft = (choice: CFComposite['parts'][number]['items'][number]['choices'][number]) => {
    const variant = MOCK_PRODUCTS.flatMap((product) => product.variants).find(
      (candidate) => candidate._id === choice.variantId,
    );
    const onHand = variant?.inventory?.find((row) => row.outletId === MOCK_OUTLET.id)?.stock;
    return variant?.unitId && variant.manageStock && typeof onHand === 'number'
      ? { ...choice, stockLeft: onHand }
      : choice;
  };
  const upcharge = (item: CFComposite['parts'][number]['items'][number]) => ({
    extraCharge: item.extraCharge,
    quantity: item.quantity,
    available: offered(item),
  });
  const parts = composite.parts
    .map((part) => {
      const items = part.items.flatMap((item) => {
        if (item.variantId) {
          if (item.choices.some((choice) => hidden.has(choice.productId))) return [];
          if (!item.unavailable && bookable(item)) return [{ ...item, unavailable: seatsFor(item) }];
          return item.unavailable || !soldOut(item.variantId, item.quantity)
            ? [{ ...item, choices: item.choices.map(withStockLeft) }]
            : [{ ...item, unavailable: 'out_of_stock' as const, choices: [] }];
        }
        const sold = item.choices.filter((choice) => !hidden.has(choice.productId));
        const choices = sold.filter((choice) => !soldOut(choice.variantId, item.quantity));
        const unavailable = item.unavailable ?? (!sold.length ? 'empty' : !choices.length ? 'out_of_stock' : null);
        return [{ ...item, choices: unavailable ? [] : choices.map(withStockLeft), unavailable }];
      });
      const index = part.min === 1 && part.max === 1 ? cheapestCompositeItem(items.map(upcharge)) : undefined;
      const cheapest = index === undefined ? undefined : items[index];
      return {
        ...part,
        items,
        defaultPick: cheapest?.variantId ? { itemId: cheapest._id, variantId: cheapest.variantId } : null,
      };
    })
    .filter((part) => part.min > 0 || part.items.some(offered));
  const cheapest = cheapestCompositePrice(parts.map((part) => ({ min: part.min, items: part.items.map(upcharge) })));
  return {
    ...composite,
    available: composite.available && parts.every((part) => part.min === 0 || part.items.some(offered)),
    needsDate: holdsBooking(parts),
    fromPrice: composite.basePrice === null || cheapest === undefined ? null : composite.basePrice + cheapest,
    parts,
  };
}
export const MOCK_PARKED_ORDERS: CFActiveOrder[] = [MOCK_PARKED_ORDER_1, MOCK_PARKED_ORDER_2];

// Compatibility Exports (reassigned by setMockDatabase)
export let MOCK_USER: CFActiveUser = MOCK_USERS[0];
export let MOCK_STATION: CFActiveStation = MOCK_STATIONS[0];
export let MOCK_OUTLET: CFActiveOutlet = MOCK_OUTLETS[0];

/** One tender of a split payment, kept until the sale completes so each lands on the order. */
export interface MockPaymentLeg {
  amount: number;
  paymentType: string;
  processor: string;
  tip?: CFPaymentTip;
}

/** The legs paid so far on the open cart; cleared with the cart. */
let MOCK_SPLIT_LEGS: MockPaymentLeg[] = [];

export let MOCK_CART: CFActiveCart = {
  total: 0,
  subtotal: 0,
  amountToBeCharged: 0,
  remainingBalance: 0,
  products: [],
  customSales: [],
  reservations: [],
  nonRevenueItems: [],
  customer: null,
};

export let MOCK_ACTIVE_PRODUCT: CFActiveProduct;

export const setMockActiveProduct = (activeProduct: CFActiveProduct) => {
  MOCK_ACTIVE_PRODUCT = activeProduct;
};

// In-memory smart-grid layouts keyed by gridId. Used by mockGetSmartGridLayout /
// mockSaveSmartGridLayout so the standalone builder (no command-frame host) can
// round-trip layouts within a session.
export const MOCK_SMART_GRID_LAYOUTS: Record<string, CFSmartGridLayout> = {};

// Stock-changes audit trail, read by mockGetStockHistory. Empty unless a caller seeds it.
export const MOCK_STOCK_CHANGES: CFStockChange[] = [];

// Catalog visibility keyed by productId:
// hidden outlet ids written by mockSetProductOutlets, read by
// mockGetProductVisibility. Absence of a key = visible everywhere.
export const MOCK_HIDDEN_OUTLETS: Record<string, string[]> = {};

// Helper to reset cart
export const resetMockCart = () => {
  MOCK_SPLIT_LEGS = [];
  MOCK_CART = {
    total: 0,
    subtotal: 0,
    amountToBeCharged: 0,
    remainingBalance: 0,
    products: [],
    customSales: [],
    reservations: [],
    nonRevenueItems: [],
    customer: null,
  };
};

function resolveMockOrderCurrency(): CurrencyCode {
  const settings = MOCK_COMPANY.settings as { currency?: string } | undefined;
  const raw = settings?.currency;
  if (typeof raw === 'string' && (Object.values(CurrencyCode) as string[]).includes(raw)) {
    return raw as CurrencyCode;
  }
  return CurrencyCode.USD;
}

/** The demo flow's order statuses (getOrderStatuses / setOrderStatus). */
export const MOCK_ORDER_STATUSES: CFOrderStatusDefinition[] = [
  { id: 'status_1', key: 'in-kitchen', label: 'In kitchen', color: '#f59e0b', fulfillmentState: 'pending' },
  {
    id: 'status_2',
    key: 'ready-for-pickup',
    label: 'Ready for pickup',
    color: '#10b981',
    fulfillmentState: 'in_progress',
  },
  {
    id: 'status_3',
    key: 'out-for-delivery',
    label: 'Out for delivery',
    color: '#3b82f6',
    fulfillmentState: 'partially_fulfilled',
  },
  {
    id: 'status_4',
    key: 'delivered',
    label: 'Delivered',
    fulfillmentState: 'fulfilled',
    requiresPaymentState: ['paid'],
  },
  { id: 'status_5', key: 'driver-called', label: 'Driver called' },
];

/**
 * Replace in-memory mock data used by default mock handlers. Arrays are mutated in place
 * so existing imports from this module keep working.
 */
export function setMockDatabase(config: Partial<MockDatabaseConfig>): void {
  if (config.orderStatuses !== undefined) {
    MOCK_ORDER_STATUSES.splice(0, MOCK_ORDER_STATUSES.length, ...config.orderStatuses);
  }
  if (config.company !== undefined) {
    Object.assign(MOCK_COMPANY, config.company);
  }
  if (config.outlets !== undefined) {
    MOCK_OUTLETS.splice(0, MOCK_OUTLETS.length, ...config.outlets);
  }
  if (config.stations !== undefined) {
    MOCK_STATIONS.splice(0, MOCK_STATIONS.length, ...config.stations);
  }
  if (config.users !== undefined) {
    MOCK_USERS.splice(0, MOCK_USERS.length, ...config.users);
  }
  if (config.customers !== undefined) {
    MOCK_CUSTOMERS.splice(0, MOCK_CUSTOMERS.length, ...config.customers);
  }
  if (config.categories !== undefined) {
    MOCK_CATEGORIES.splice(0, MOCK_CATEGORIES.length, ...config.categories);
  }
  if (config.attributes !== undefined) {
    MOCK_ATTRIBUTES.splice(0, MOCK_ATTRIBUTES.length, ...config.attributes);
  }
  if (config.products !== undefined) {
    MOCK_PRODUCTS.splice(0, MOCK_PRODUCTS.length, ...config.products);
  }
  if (config.orders !== undefined) {
    MOCK_ORDERS.splice(0, MOCK_ORDERS.length, ...config.orders);
  }
  if (config.parkedOrders !== undefined) {
    MOCK_PARKED_ORDERS.splice(0, MOCK_PARKED_ORDERS.length, ...config.parkedOrders);
  }
  if (config.bookingResources !== undefined) {
    MOCK_BOOKING_RESOURCES.splice(0, MOCK_BOOKING_RESOURCES.length, ...config.bookingResources);
  }
  if (config.bookings !== undefined) {
    MOCK_BOOKINGS.splice(0, MOCK_BOOKINGS.length, ...config.bookings);
  }
  if (config.bookingRules !== undefined) {
    MOCK_BOOKING_RULES.splice(0, MOCK_BOOKING_RULES.length, ...config.bookingRules);
  }
  if (config.catalogVisibility !== undefined) {
    MOCK_CATALOG_VISIBILITY.splice(0, MOCK_CATALOG_VISIBILITY.length, ...config.catalogVisibility);
  }
  if (config.declines !== undefined) MOCK_DECLINES = config.declines;

  if (MOCK_OUTLETS.length > 0) {
    Object.assign(MOCK_OUTLET_MAIN, MOCK_OUTLETS[0]);
    if (MOCK_OUTLET_MAIN.id === undefined && MOCK_OUTLET_MAIN._id !== undefined) {
      MOCK_OUTLET_MAIN.id = MOCK_OUTLET_MAIN._id;
    }
  }
  if (MOCK_USERS.length > 0) {
    MOCK_USER = MOCK_USERS[0]!;
  }
  if (MOCK_STATIONS.length > 0) {
    MOCK_STATION = MOCK_STATIONS[0]!;
  }
  if (MOCK_OUTLETS.length > 0) {
    MOCK_OUTLET = MOCK_OUTLETS[0]!;
  }
  resetMockCart();
}

// Helper to simulate safe JSON serialization
export const safeSerialize = <T>(data: T): T => {
  return JSON.parse(JSON.stringify(data)) as T;
};

// Mock Event Emitter for pub/sub simulation in mock mode

type MockEventCallback = (event: any) => void;
const mockTopicSubscribers: Record<string, MockEventCallback[]> = {};

export let MOCK_DECLINES: MockDeclines = {};

/** MOCK ONLY: the dataset's `declines.payments` switch, failing with the till payment processor's text. */
export const assertMockPaymentNotDeclined = (paymentType: 'terminal' | 'tapToPay', cloud: boolean) => {
  if (!MOCK_DECLINES.payments?.includes(paymentType)) return;
  console.warn(`[Mock] ${paymentType}Payment declined — the mock dataset sets declines.payments`);
  throw new Error(`${cloud ? 'CLOUD_PAYMENT_FAILED' : 'NATIVE_PAYMENT_FAILED'}: Card declined`);
};

/** MOCK ONLY: the dataset's `declines.customTableWrites` switch, refusing with the till's unknown-table text. */
export const assertMockCustomTableWriteNotDeclined = (tableName: string) => {
  if (!MOCK_DECLINES.customTableWrites) return;
  console.warn('[Mock] custom table write refused — the mock dataset sets declines.customTableWrites');
  throw new Error(`Table "${tableName}" not found`);
};

export const mockPublishEvent = (topic: string, eventType: string, data: any) => {
  const subscribers = mockTopicSubscribers[topic] || [];
  const event = {
    topic,
    type: eventType,
    data,
    timestamp: new Date().toISOString(),
  };

  subscribers.forEach((callback) => {
    try {
      callback(event);
    } catch (error) {
      console.error(`[Mock] Error in topic callback for ${topic}:`, error);
    }
  });
};

export const mockSubscribeToTopic = (topic: string, callback: MockEventCallback) => {
  if (!mockTopicSubscribers[topic]) {
    mockTopicSubscribers[topic] = [];
  }
  mockTopicSubscribers[topic].push(callback);
};

// Helper to create order from cart
export const createOrderFromCart = (
  paymentType: string,
  amount: number,
  processor: string = 'cash',
  tip?: CFPaymentTip,
  earlierLegs: MockPaymentLeg[] = [],
): CFActiveOrder => {
  const primaryOutlet = MOCK_OUTLETS[0] ?? MOCK_OUTLET_MAIN;
  const primaryStation = MOCK_STATIONS[0] ?? MOCK_STATION;
  const employeeUser = MOCK_USERS.find((u) => u.type === CFUserTypes.CASHIER) ?? MOCK_USERS[0] ?? MOCK_USER;
  const orderCurrency = resolveMockOrderCurrency();

  // Generate new Order ID
  const orderId = `order_${Date.now()}`;
  const receiptId = `receipt_${Date.now()}`;

  // Map cart products to line items
  const lineItems = MOCK_CART.products.map((p) => {
    // The cart line resolved its unit when it was added; the ORDER line freezes it, exactly
    // as production does. extendPrice for the same reason as everywhere: fractional
    // quantities must not leave fractional cents on an order.
    const lineTotal = extendPrice(p.price, p.quantity);
    return {
      productId: p.id,
      variantId: p.variantId,
      name: p.name,
      quantity: p.quantity,
      price: p.price,
      ...(p.unit
        ? {
            unitId: p.unit.unitId,
            unitAbbreviation: p.unit.abbreviation,
            unitRatioToBase: p.unit.ratioToBase,
            stockQuantity: toBase(p.quantity, p.unit),
          }
        : {}),
      taxes: [],
      discount: {
        itemDiscounts: [],
        cartDiscount: { percentage: 0, amount: 0 },
      },
      fee: { itemFees: [] },
      totalTax: 0,
      total: lineTotal,
      lineNetWithFees: lineTotal,
      metadata: [],
      image: p.images?.[0] || '',
      sku: p.sku || '',
      stock: 100,
      attributes: p.attributes || '',
    };
  });

  const totalNum = MOCK_CART.total;
  /** What a tip's `percentage` is measured against, as on the host: the subtotal before the tip. */
  const tipBase = MOCK_CART.subtotal ?? totalNum;

  const newOrder: CFActiveOrder = {
    _id: orderId,
    currency: orderCurrency,
    minorUnits: 2,
    receiptId,
    companyId: MOCK_COMPANY.id!,
    externalId: null,
    status: 'completed',
    paymentState: 'paid',
    fulfillmentState: 'fulfilled',
    displayState: 'Completed',
    customer: MOCK_CART.customer ? (MOCK_CART.customer as CFCustomer) : null,
    summary: {
      total: totalNum,
      subtotalAfterFees: totalNum,
      discountTotal: 0,
      shippingTotal: 0,
      totalTaxes: 0,
      taxes: [],
      isTaxInclusive: false,
    },
    cartDiscount: MOCK_CART.discount
      ? { label: MOCK_CART.discount.label || 'Discount', amount: 0, percentage: MOCK_CART.discount.value }
      : null,
    cartFees: [],
    // Every leg of a split payment is its own payment, each with the tip it carried.
    paymentMethods: [...earlierLegs, { amount, paymentType, processor, tip }].map((leg, index) => ({
      transactionId: `trans_${Date.now()}_${index}`,
      paymentType: leg.paymentType,
      amount: leg.amount,
      timestamp: new Date().toISOString(),
      processor: leg.processor,
      // Beside `amount`, never inside it — the shape the host stores a tip in, with `percentage`
      // derived as the host does: the tip as a fraction of the subtotal (0.15 = 15%), 0 only
      // when there is no subtotal to measure it against.
      ...(leg.tip && leg.tip.amount > 0
        ? {
            tip: {
              amount: leg.tip.amount,
              percentage: tipBase > 0 ? leg.tip.amount / tipBase : 0,
              tipTo: leg.tip.tipTo ?? employeeUser.id,
            },
          }
        : {}),
    })),
    source: 'pos',
    posData: {
      outlet: primaryOutlet.id,
      station: primaryStation._id,
      employee: employeeUser.id,
    },
    sessionId: `session_${Date.now()}`,
    metadata: [],
    billing: MOCK_CART.customer?.billing || null,
    shipping: MOCK_CART.customer?.shipping || null,
    lineItems,
    // A paid booking is a sale: it belongs on the order (and thus the receipt),
    // in its own array rather than among the line items, and CONFIRMED — payment
    // is what turns a held window into a kept appointment.
    reservations: (MOCK_CART.reservations ?? []).map((reservation) => ({
      internalId: reservation.internalId,
      bookingId: reservation.bookingId,
      productId: reservation.productId,
      variantId: reservation.variantId,
      resourceId: reservation.resourceId,
      name: reservation.name,
      resourceName: reservation.resourceName,
      price: reservation.price,
      quantity: reservation.quantity,
      total: reservation.total,
      taxTableId: reservation.taxTableId,
      startAt: reservation.startAt,
      endAt: reservation.endAt,
      bufferEndAt: reservation.bufferEndAt,
      // The mock computes no tax anywhere — line items ship `taxes: []` too.
      taxes: [],
      // Neither `expiresAt` nor a status comes along: a booking's state lives on its own
      // row — which is what `getBookings` reads — and a copy frozen on the order would be
      // wrong from the next moment on.
    })),
    customSales: [],
    balance: 0,
    user: employeeUser,
    outlet: primaryOutlet,
    station: primaryStation,
    createdAt: new Date().toISOString(),
  };

  MOCK_ORDERS.push(newOrder);

  // Payment is what turns a held window into a kept appointment, so the ROW moves too — the
  // comment above said CONFIRMED while nothing set it. Left held, a paid appointment dropped out
  // of `getBookings` when its deadline passed and the window could be taken again, which is the
  // one transition a booking screen most needs to be able to test.
  for (const reservation of newOrder.reservations ?? []) {
    const row = MOCK_BOOKINGS.find(({ id }) => id === reservation.bookingId);
    if (row) {
      row.status = ReservationStatus.CONFIRMED;
      row.orderId = newOrder._id;
      row.expiresAt = undefined;
    }
  }

  resetMockCart();

  // Publish cart-created event after cart is reset (simulates new empty cart)
  mockPublishEvent('cart', 'cart-created', {});

  return newOrder;
};

/**
 * Why `tip` is refused, or null when it is fine — the host's rule for a caller's tip: 0 ("no tip":
 * no prompt, nothing recorded) or a positive integer in minor units. One copy for every payment mock.
 */
export const mockTipError = (tip: CFPaymentTip | null | undefined): string | null => {
  if (tip === undefined || tip === null) return null;
  return Number.isInteger(tip.amount) && tip.amount >= 0
    ? null
    : 'tip.amount must be 0 (no tip) or a positive integer (minor units)';
};

/** `mockTipError` as a throw, prefixed with the command name, as the host words it. */
export const assertValidMockTip = (command: string, tip: CFPaymentTip | null | undefined): void => {
  const error = mockTipError(tip);
  if (error) throw new Error(`${command}: ${error}`);
};

/**
 * Apply a (possibly partial) payment of `amount` minor units to the active cart.
 * Decrements the remaining balance; when it reaches zero the sale completes
 * (creates the order, resets the cart, returns it). Otherwise the cart stays
 * open with `amountToBeCharged` reset to what's left, and returns null.
 * Each leg keeps its own `tip`: a split payment's order carries one payment per leg, each with the
 * tip it was paid with, as on the host. A tip of 0 is "no tip" and records nothing.
 */
export const applyMockPayment = (
  amount: number,
  paymentType: string,
  processor: string = 'cash',
  tip?: CFPaymentTip,
): CFActiveOrder | null => {
  const remainingBefore = MOCK_CART.remainingBalance ?? MOCK_CART.total;
  const charge = Math.min(Math.max(0, amount || remainingBefore), remainingBefore);
  const remainingAfter = Math.max(0, remainingBefore - charge);

  if (remainingAfter > 0) {
    // Partial payment — keep the cart open, queue the rest for the next tender.
    MOCK_SPLIT_LEGS.push({ amount: charge, paymentType, processor, tip });
    MOCK_CART.remainingBalance = remainingAfter;
    MOCK_CART.amountToBeCharged = remainingAfter;
    mockPublishEvent('cart', 'partial-payment-applied', { charged: charge, remaining: remainingAfter });
    return null;
  }

  // Fully paid — create the completed order (this also resets the cart).
  const orderTotal = MOCK_CART.total;
  const earlier = MOCK_SPLIT_LEGS;
  // One tender: it paid the whole order. The last of several: it paid what was left.
  const order = createOrderFromCart(
    paymentType,
    earlier.length ? charge : orderTotal,
    processor,
    tip && tip.amount > 0 ? tip : undefined,
    earlier,
  );
  mockPublishEvent('payments', 'payment-done', { order });
  return order;
};

/**
 * MOCK ONLY: how a payment left the sale, for the payment mocks' answers. An order = the sale is finalized, nothing
 * left. No order = a part of the balance was paid and the cart says what is left. No order AND nothing left cannot
 * be answered truthfully — "not finalized, nothing owed" would leave a flow on its pay screen with no way forward —
 * so it throws, as a failed payment does.
 */
export const mockPaymentOutcome = (
  command: string,
  order: CFActiveOrder | null,
): { saleFinalized: boolean; remainingBalance: number } => {
  if (order) return { saleFinalized: true, remainingBalance: 0 };
  const remainingBalance = MOCK_CART.remainingBalance ?? 0;
  if (!(remainingBalance > 0)) {
    throw new Error(`${command}: the payment left nothing to pay but produced no order`);
  }
  return { saleFinalized: false, remainingBalance };
};

// ── Booking (FT-0064) ────────────────────────────────────────────────────────────
// A salon: one service, two people who can perform it, a 30-minute slot with a
// 5-minute turnaround, open 9–18. Enough to click through a booking screen with no
// server. Availability here is COMPUTED, exactly as the host computes it — a mock
// that returned a fixed list of slots would hide the one behaviour that matters:
// a slot disappears once somebody takes it.

export const MOCK_BOOKING_RULES_ID = 'rule_salon_30';
const SLOT_MINUTES = 30;
const BUFFER_MINUTES = 5;
const OPEN_HOUR = 9;
const CLOSE_HOUR = 18;

// Rooms, not people: a resource is whatever is scarce, and a room is the case that
// reads the same in every vertical a dataset might describe.
export const MOCK_BOOKING_RESOURCES: CFBookingResource[] = [
  // Two different photos, from the assets this demo already ships: a screen that picks a
  // resource by sight has to be fed two that look apart, not one repeated.
  { id: 'res_room_1', name: 'Room 1', kind: BookingResourceKind.ROOM, image: beetImg },
  { id: 'res_room_2', name: 'Room 2', kind: BookingResourceKind.ROOM, image: roastedTomatoImg },
];

/**
 * The clock this mock shop keeps — the same one `getContext` reports. They used to disagree: the
 * slot hours were built with `setHours`, which is the MACHINE's clock, while the context claimed
 * Vancouver. On a machine in Paris a correct screen showed a salon open from midnight to nine.
 */
export const MOCK_SHOP_TIME_ZONE = 'America/Vancouver';

const at = (dayOffset: number, hour: number, minute = 0): Date => {
  // The shop's wall clock, not this machine's. Two passes, because the offset is a function of
  // the instant and the instant is what we are solving for.
  const naive = Date.UTC(
    new Date().getUTCFullYear(),
    new Date().getUTCMonth(),
    new Date().getUTCDate() + dayOffset,
    hour,
    minute,
  );
  const offsetAt = (instant: number): number => {
    const parts: Record<string, string> = {};
    for (const part of new Intl.DateTimeFormat('en-US', {
      timeZone: MOCK_SHOP_TIME_ZONE,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).formatToParts(new Date(instant))) {
      parts[part.type] = part.value;
    }
    const asUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour) % 24,
      Number(parts.minute),
    );
    return asUtc - instant;
  };
  return new Date(naive - offsetAt(naive - offsetAt(naive)));
};

const booking = (
  id: string,
  resourceId: string,
  start: Date,
  status: ReservationStatus,
  customerName?: string,
): CFBooking => ({
  id,
  productId: MOCK_PRODUCT_HAIRCUT._id!,
  resourceId,
  startAt: start.toISOString(),
  endAt: new Date(start.getTime() + SLOT_MINUTES * 60_000).toISOString(),
  bufferEndAt: new Date(start.getTime() + (SLOT_MINUTES + BUFFER_MINUTES) * 60_000).toISOString(),
  status,
  productName: MOCK_PRODUCT_HAIRCUT.name,
  resourceName: MOCK_BOOKING_RESOURCES.find((resource) => resource.id === resourceId)?.name,
  customerName,
  outletId: MOCK_OUTLET_MAIN.id,
});

export const MOCK_BOOKINGS: CFBooking[] = [
  booking('bk_1', 'res_room_1', at(0, 10), ReservationStatus.CONFIRMED, 'Alex Green'),
  booking('bk_2', 'res_room_2', at(0, 11, 30), ReservationStatus.CONFIRMED, 'Dana White'),
  booking('bk_3', 'res_room_1', at(1, 9, 30), ReservationStatus.CONFIRMED, 'Sam Blue'),
];

/** Live = confirmed, or held and not yet expired. An expired hold occupies nothing. */
export const mockLiveBookings = (): CFBooking[] =>
  MOCK_BOOKINGS.filter(
    ({ status, expiresAt }) =>
      status === ReservationStatus.CONFIRMED ||
      (status === ReservationStatus.HELD && (!expiresAt || new Date(expiresAt) > new Date())),
  );

const takenBy = (resourceId: string, startAt: Date, bufferEndAt: Date): boolean =>
  mockLiveBookings().some(
    (entry) =>
      entry.resourceId === resourceId && new Date(entry.startAt) < bufferEndAt && new Date(entry.bufferEndAt) > startAt,
  );

/** The mock's shop day for an instant, `YYYY-MM-DD`, built from parts so it never reads as D/M/Y. */
const shopDayOf = (instant: Date): string => {
  const parts: Record<string, string> = {};
  for (const part of new Intl.DateTimeFormat('en-CA', {
    timeZone: MOCK_SHOP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant)) {
    parts[part.type] = part.value;
  }
  return `${parts.year}-${parts.month}-${parts.day}`;
};

/**
 * Booking rules a dataset brought with it. Empty in the built-in demo, whose one bookable product
 * keeps the constant 30-minute grid below.
 */
export const MOCK_BOOKING_RULES: MockBookingRules[] = [];

/** The dataset's rules for a product, when it carries them. */
export const mockBookingRulesFor = (productId: string): MockBookingRules | undefined => {
  const rulesId = (MOCK_PRODUCTS as { _id?: string; bookingRulesId?: string }[]).find(
    (product) => product._id === productId,
  )?.bookingRulesId;
  return rulesId ? MOCK_BOOKING_RULES.find((rules) => rules.id === rulesId) : undefined;
};

/** Dates to ISO strings: the engine answers in `Date`s, the wire (and every screen) reads strings. */
const onTheWire = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/**
 * A dataset rule's calendar, from the same engine the host runs. The mock supplies what the
 * host would read from its own tables: the resources, the live holds, and the one shop zone.
 */
const ruleDrivenAvailability = (
  rules: MockBookingRules,
  productId: string,
  from: Date,
  to: Date,
  resourceId?: string,
): CFBookingAvailability => {
  const { id, seats, resourceIds, ...rule } = rules;
  const resources = MOCK_BOOKING_RESOURCES.filter(
    (resource) => (!resourceIds || resourceIds.includes(resource.id)) && (!resourceId || resource.id === resourceId),
  ).map((resource) => ({
    id: resource.id,
    name: resource.name,
    seats: seats?.[resource.id] ?? 1,
    timeZone: MOCK_SHOP_TIME_ZONE,
  }));
  const occupied = mockLiveBookings().map((entry) => ({
    resourceId: entry.resourceId,
    productId: entry.productId,
    qty: (entry as { qty?: number }).qty ?? 1,
    startAt: new Date(entry.startAt),
    bufferEndAt: new Date(entry.bufferEndAt),
    outletId: (entry as { outletId?: string }).outletId,
  }));
  const answer = buildAvailability({
    productId,
    bookingRulesId: id,
    rule,
    resources,
    occupied,
    outletId: MOCK_OUTLET.id,
    from,
    to,
    now: new Date(),
    timeZone: MOCK_SHOP_TIME_ZONE,
  });
  return onTheWire(answer) as unknown as CFBookingAvailability;
};

export const mockBookingAvailability = (
  productId: string,
  from: Date,
  to: Date,
  resourceId?: string,
): CFBookingAvailability => {
  const rules = mockBookingRulesFor(productId);
  if (rules) return ruleDrivenAvailability(rules, productId, from, to, resourceId);

  const serving = resourceId
    ? MOCK_BOOKING_RESOURCES.filter((resource) => resource.id === resourceId)
    : MOCK_BOOKING_RESOURCES;
  const slots: CFBookingSlot[] = [];
  const step = (SLOT_MINUTES + BUFFER_MINUTES) * 60_000;

  for (let day = 0; day < 14; day += 1) {
    const open = at(day, OPEN_HOUR);
    const close = at(day, CLOSE_HOUR);
    // Overlap, not containment. Asking from noon used to return nothing for today, because the
    // day's opening hour lay before the range start — so an afternoon question got an empty
    // calendar and read as "fully booked".
    if (close <= from || open >= to) continue;
    for (let start = open.getTime(); start + SLOT_MINUTES * 60_000 <= close.getTime(); start += step) {
      const startAt = new Date(start);
      const endAt = new Date(start + SLOT_MINUTES * 60_000);
      const bufferEndAt = new Date(start + (SLOT_MINUTES + BUFFER_MINUTES) * 60_000);
      if (bufferEndAt < new Date()) continue;
      const resources = serving.map((resource) => {
        const free = takenBy(resource.id, startAt, bufferEndAt) ? 0 : 1;
        return { resourceId: resource.id, name: resource.name, capacity: 1, booked: 1 - free, free };
      });
      slots.push({
        startAt: startAt.toISOString(),
        endAt: endAt.toISOString(),
        bufferEndAt: bufferEndAt.toISOString(),
        canStart: true,
        capacity: resources.length,
        booked: resources.reduce((sum, entry) => sum + entry.booked, 0),
        free: resources.reduce((sum, entry) => sum + entry.free, 0),
        resources,
        // The shop day, as the real host stamps it. The mock keeps one shop on the machine's
        // own clock, so here that is the machine's day — the point is that the FIELD is there,
        // so a screen built against the mock never learns to work the day out for itself.
        dayKey: shopDayOf(startAt),
      });
    }
  }

  return {
    productId,
    bookingRulesId: MOCK_BOOKING_RULES_ID,
    ratePeriod: BookingRatePeriod.SLOT,
    slots,
    timeZone: MOCK_SHOP_TIME_ZONE,
    days: [...new Set(slots.map((slot) => slot.dayKey!))],
  };
};

/**
 * Price the cashier's raw modifier answers into the rows a CART line carries (FT-0010).
 *
 * Here rather than in an action folder because two mocks need it — addProductToCart and
 * setProductModifierSelections — and this module is already where the shared mock helpers
 * live (`safeSerialize`, `resetMockCart`, `mockPublishEvent`).
 *
 * Note the two shapes that share the name `modifiers` and are NOT interchangeable:
 * `FullProduct.modifiers` is `ResolvedModifier[]` (the menu — question + every choice),
 * `ActiveProduct.modifiers` is `CartLineModifier[]` (one row per CHOSEN choice). The mock
 * builds a cart line by spreading the product, so the menu must be stripped off the line
 * before anything reads it, or every surface renders the catalogue as if it were picked.
 *
 * Names and unitPrice are snapshotted, as the real host does — a later rename never
 * rewrites an open cart. No `total`: a cart row is per line UNIT, and the host extends it.
 * Rule validation (required/min/max) is deliberately not mocked; the real host owns it.
 */
/** Extend a line's priced modifier rows by the line quantity. Mirrors kaching's `buildProdModifiers`. */
export const buildModifierRows = (
  modifiers: CFCartLineModifier[] | undefined,
  lineQuantity: number | undefined,
): { rows: CFProdModifierBreakdown[]; modifiersTotal: number } => {
  const quantity = lineQuantity ?? 1;
  const rows: CFProdModifierBreakdown[] = (modifiers ?? []).map((modifier) => ({
    modifierId: modifier.modifierId,
    modifierName: modifier.modifierName,
    choiceId: modifier.choiceId,
    choiceName: modifier.choiceName,
    label: modifier.label ?? `${modifier.modifierName} - ${modifier.choiceName}`,
    unitPrice: modifier.unitPrice,
    quantity: modifier.quantity,
    // extendPrice, not a raw multiply: a fractional line quantity (1.5 kg) must not
    // leave fractional minor units on the row.
    amount: extendPrice(modifier.unitPrice * modifier.quantity, quantity),
    tax: 0,
    ...(modifier.taxTableId ? { taxTableId: modifier.taxTableId } : {}),
    ...(modifier.componentIndex !== undefined ? { componentIndex: modifier.componentIndex } : {}),
  }));
  return { rows, modifiersTotal: rows.reduce((sum, row) => sum + row.amount, 0) };
};

export const buildCartLineModifiers = (
  menu: CFResolvedModifier[] | undefined,
  selections: CFModifierSelection[] | undefined,
  productTaxTableId?: string,
): CFCartLineModifier[] => {
  if (!menu?.length || !selections?.length) return [];
  const byModifier = new Map(menu.map((modifier) => [modifier._id, modifier]));
  const rows: CFCartLineModifier[] = [];
  for (const selection of selections) {
    const modifier = byModifier.get(selection.modifierId);
    if (!modifier) continue;
    const byChoice = new Map(modifier.choices.map((choice) => [choice._id, choice]));
    for (const picked of selection.choices ?? []) {
      const choice = byChoice.get(picked.choiceId);
      // `quantity` is units per ONE line unit; 0 means "not chosen" and carries no row.
      if (!choice || !(picked.quantity > 0)) continue;
      rows.push({
        modifierId: modifier._id,
        modifierName: modifier.name,
        choiceId: choice._id,
        choiceName: choice.name,
        // The cart's display label, like CustomFee.label — "Toppings - Avocado".
        label: `${modifier.name} - ${choice.name}`,
        unitPrice: choice.price,
        quantity: picked.quantity,
        // Modifier tax follows the parent product's table, as a fee's does.
        ...(productTaxTableId ? { taxTableId: productTaxTableId } : {}),
      });
    }
  }
  return rows;
};

// Demo of `getGiftCard` / `redeemGiftCard` / `addGiftCardLoad`: three live cards, one of them empty,
// and two printed cards a shop imported and has not sold yet (`status: 'unsold'`), one of them
// printed with a fixed value. A card without a `status` is active. Integer minor units.
//
// On a website a card is used only with its PIN (`applyGiftCard`, and `getGiftCard` called with a
// `pin`): the live cards have one. The printed card's PIN does not make it usable online: it has
// not been sold yet. A till never asks for a PIN.
export const MOCK_GIFT_CARDS: {
  cardNumber: string;
  balance: number;
  status?: 'unsold';
  faceValue?: number;
  pin?: string;
  /** Locked by the shop: refused at the till and online (`card-locked`), balance kept. */
  locked?: boolean;
}[] = [
  { cardNumber: 'GC-1000', balance: 5000, pin: '123456' },
  { cardNumber: 'GC-2000', balance: 1250, pin: '200020' },
  { cardNumber: 'GC-EMPTY', balance: 0, pin: '000000' },
  { cardNumber: 'GC-UNSOLD', balance: 0, status: 'unsold' },
  { cardNumber: 'GC-UNSOLD-25', balance: 0, status: 'unsold', faceValue: 2500, pin: '252525' },
  { cardNumber: 'GC-LOCKED', balance: 2000, pin: '424242', locked: true },
];

// Demo of paying a website order with a gift card (`applyGiftCard`, `removeGiftCard`,
// `completeCheckout`): the order the mock `startCheckout` last made, where its mock payment fields
// are, and the demo cards held against it. Integer minor units.
export const MOCK_CHECKOUT: {
  order: { orderId: string; receiptId: string; serverTotal: number; currency: string } | null;
  container: string | null;
  giftCards: { holdId: string; cardNumber: string; last4: string; amount: number }[];
} = { order: null, container: null, giftCards: [] };

// Demo of `getGiftCardSettings`: what the demo company sells cards for. Integer minor units.
export const MOCK_GIFT_CARD_SETTINGS: { presetAmounts: number[]; allowCustomAmount: boolean; maxAmount: number } = {
  presetAmounts: [2500, 5000, 10000],
  allowCustomAmount: true,
  maxAmount: 1_000_000,
};
