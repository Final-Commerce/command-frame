import type {
  BookingResourceKind,
  BookingRulesInput,
  CategoryModifierRow,
  MeasurementUnit,
  MeasurementUnitFamily,
  ModifierRow,
  WeeklyHours,
} from '@final-commerce/common';
import { CFAttribute, CFCategory, CFModifierSelectionType } from '../../CommonTypes';
import type { CustomStockActionPayload } from '../get-custom-stock-actions/types';
import type { CFTaxExceptionInput } from '../save-product/types';

// The setup records that saveProductSetup, deleteProductSetup and getProductSetup work on. Each type
// lists what a create takes, what an edit takes (only the fields sent change) and the record as stored.

// ---------------------------------------------------------------------------
// Units
// ---------------------------------------------------------------------------

/** A selling unit. Seeded units (`EA`, `KGM`, ...) ship with the platform and cannot be edited. */
export type CFMeasurementUnit = MeasurementUnit & {
  /** The unit `ratioToBase` was typed in, for display only. */
  quotedInUnitId?: string;
};

export interface CFUnitCreateFields {
  /** A seeded family code (`weight-metric`) or one of the company's families. */
  familyId: string;
  /** Unique in the family, case ignored. */
  name: string;
  abbreviation: string;
  /** How many base units one of this unit is: a whole number above 0, divisible by 10^precision. */
  ratioToBase: number;
  /** Decimals a quantity may have, 0 to 5. */
  precision: number;
  quotedInUnitId?: string;
}
/** The family never changes. `quotedInUnitId: null` removes it. A family's base unit cannot be edited. */
export type CFUnitEditFields = Partial<Omit<CFUnitCreateFields, 'familyId' | 'quotedInUnitId'>> & {
  quotedInUnitId?: string | null;
};

export type CFUnitFamily = MeasurementUnitFamily;

export interface CFUnitFamilyCreateFields {
  name: string;
  /** The unit stock is counted in. Saved as the family's first unit; it never changes. */
  base: { name: string; abbreviation: string };
}
/** A rename: hub-api's RenameFamilyDto requires the name. */
export interface CFUnitFamilyEditFields {
  name: string;
}

// ---------------------------------------------------------------------------
// Modifiers
// ---------------------------------------------------------------------------

/** One answer to a modifier, e.g. "Oat milk". */
export interface CFModifierChoiceInput {
  /** A saved choice being kept. Absent = a new choice. */
  _id?: string;
  /** Unique in the modifier, case ignored. */
  name: string;
  /** Surcharge per unit, integer minor units, 0 or more. */
  price: number;
  /** Default: its position. */
  sortOrder?: number;
  /** Picked by default (not on a quantity modifier; at most one on a single-selection one). */
  isDefault?: boolean;
  /** Quantity modifiers only: how many come by default. */
  defaultQuantity?: number;
  /** Outlets where this choice is not sold. Empty = sold everywhere. */
  unavailableOutletIds?: string[];
}

/** A category whose products ask this modifier, with that category's rule. */
export interface CFModifierCategoryInput {
  categoryId: string;
  /** Default false. `required: false` cannot go with `min >= 1`. */
  required?: boolean;
  /** Picks (or units, when the modifier counts units) at least. `null` = no minimum. */
  min?: number | null;
  /** Picks at most. `null` = no cap. */
  max?: number | null;
  /** Position in the category's list of modifiers. */
  sortOrder?: number;
}

/** A modifier (the question, e.g. "Milk") with its choices and the categories that ask it. */
export type CFModifier = ModifierRow & {
  categories: Omit<CategoryModifierRow, 'modifierId'>[];
};

export interface CFModifierCreateFields {
  /** Unique in the company, case ignored. */
  name: string;
  selectionType: CFModifierSelectionType;
  /** Multiple-selection modifiers only: each choice can be picked more than once. */
  allowQuantity?: boolean;
  /** Replaces all choices. */
  choices?: CFModifierChoiceInput[];
  /** Replaces the categories that ask this modifier. */
  categories?: CFModifierCategoryInput[];
}
/** `selectionType` and `allowQuantity` are fixed once the modifier exists. */
export type CFModifierEditFields = Partial<Omit<CFModifierCreateFields, 'selectionType' | 'allowQuantity'>>;

// ---------------------------------------------------------------------------
// Booking
// ---------------------------------------------------------------------------

/** A named rule set shared by booking products: how they are booked, when, and for how long. */
export type CFBookingRuleSet = BookingRulesInput & {
  _id: string;
  name: string;
  /** Resource kinds listed first when picking one. A hint, never a restriction. */
  suitableKinds?: (BookingResourceKind | `${BookingResourceKind}`)[];
};

export type CFBookingRuleSetCreateFields = Omit<CFBookingRuleSet, '_id'>;
/**
 * Only the fields sent change, but `slot`, `window` and `availability` are each replaced whole. How a rule set
 * is booked (time slots, sessions or date ranges) is fixed once it exists.
 */
export type CFBookingRuleSetEditFields = Partial<CFBookingRuleSetCreateFields>;

/** Where a resource works. No hours = whenever the product is open there. */
export interface CFBookingResourceOutlet {
  outletId: string;
  weeklyHours?: WeeklyHours[];
}

/** A booking resource as set up (the person, room or kayak), with the outlets it works at. */
export interface CFBookingResourceRecord {
  _id: string;
  kind: BookingResourceKind | `${BookingResourceKind}`;
  name: string;
  /** The physical instance, e.g. "Kayak 7". */
  tag?: string;
  image?: string;
  /** Bookings it takes at once, 2 or more. Absent = one at a time. */
  seats?: number;
  status: 'active' | 'inactive';
  /** Empty = works at every outlet. */
  outlets: CFBookingResourceOutlet[];
}

export interface CFBookingResourceCreateFields {
  kind: BookingResourceKind | `${BookingResourceKind}`;
  name: string;
  tag?: string;
  image?: string;
  seats?: number;
  /** Default `active`. */
  status?: 'active' | 'inactive';
  /** Replaces where it works. Empty or absent = every outlet. */
  outlets?: CFBookingResourceOutlet[];
}
/** `seats: null` = back to one booking at a time. */
export type CFBookingResourceEditFields = Partial<Omit<CFBookingResourceCreateFields, 'seats'>> & {
  seats?: number | null;
};

// ---------------------------------------------------------------------------
// Categories and attributes
// ---------------------------------------------------------------------------

export interface CFCategoryCreateFields {
  name: string;
  description?: string;
  image?: string;
  parentId?: string;
  menuOrder?: number;
  /** Automatic tax type (key of an active type in the tax table). Products in it without their own inherit it. */
  taxType?: string;
  /** Province tax exceptions for products in it; a product's own exception for the same place wins. */
  taxExceptions?: CFTaxExceptionInput[];
}
/** `parentId: null` makes it a top-level category. `taxType: null` / `taxExceptions: null` clear them. */
export type CFCategoryEditFields = Partial<Omit<CFCategoryCreateFields, 'parentId' | 'taxType' | 'taxExceptions'>> & {
  parentId?: string | null;
  taxType?: string | null;
  taxExceptions?: CFTaxExceptionInput[] | null;
};

export interface CFAttributeCreateFields {
  /** The option, e.g. "Size". */
  optionName: string;
  sortingOrder?: number;
  /** Its values in order, e.g. S, M, L. Default none. Replaces them all on an edit. */
  options?: { name: string; order: number }[];
}
export type CFAttributeEditFields = Partial<CFAttributeCreateFields>;

// ---------------------------------------------------------------------------
// Custom stock actions
// ---------------------------------------------------------------------------

/** A company's own stock adjustment reason, e.g. "Exhibition loan". */
export interface CFCustomStockActionCreateFields {
  /** Shown in pickers and stock history. At most 40 characters, unique among the company's actions. */
  name: string;
  /** What the action does to stock. Set once: an edit only renames. */
  baseAction: CustomStockActionPayload['baseAction'];
}
export type CFCustomStockActionEditFields = Pick<CFCustomStockActionCreateFields, 'name'>;

// ---------------------------------------------------------------------------
// The map every command reads
// ---------------------------------------------------------------------------

export interface CFProductSetups {
  unit: { create: CFUnitCreateFields; edit: CFUnitEditFields; record: CFMeasurementUnit };
  unitFamily: { create: CFUnitFamilyCreateFields; edit: CFUnitFamilyEditFields; record: CFUnitFamily };
  modifier: { create: CFModifierCreateFields; edit: CFModifierEditFields; record: CFModifier };
  bookingRuleSet: {
    create: CFBookingRuleSetCreateFields;
    edit: CFBookingRuleSetEditFields;
    record: CFBookingRuleSet;
  };
  bookingResource: {
    create: CFBookingResourceCreateFields;
    edit: CFBookingResourceEditFields;
    record: CFBookingResourceRecord;
  };
  category: { create: CFCategoryCreateFields; edit: CFCategoryEditFields; record: CFCategory };
  attribute: { create: CFAttributeCreateFields; edit: CFAttributeEditFields; record: CFAttribute };
  customStockAction: {
    create: CFCustomStockActionCreateFields;
    edit: CFCustomStockActionEditFields;
    record: CustomStockActionPayload;
  };
}

export type CFProductSetupType = keyof CFProductSetups;
export type CFProductSetupRecord<T extends CFProductSetupType> = CFProductSetups[T]['record'];
