/**
 * State machine protocol types for the command-frame boundary.
 * These mirror @final-commerce/common shapes but carry no logic.
 * command-frame must NOT depend on common.
 */

export interface CFStatePair {
  payment: string;
  fulfillment: string;
}

export type CFBlockedBy = 'financial_invariant' | 'cross_axis_rule' | 'path' | 'condition';

export interface CFTransitionResult {
  allowed: boolean;
  blockedBy?: CFBlockedBy;
  guard?: string;
  reason?: string;
  failedConditions?: CFFailedCondition[];
}

export interface CFFailedCondition {
  field: string;
  operator: string;
  value: unknown;
  reason?: string;
}

export interface CFConditionStatus {
  met: boolean;
  description: string;
}

export interface CFAvailableTransition {
  to: CFStatePair;
  displayLabel: string;
  conditions: CFConditionStatus[];
}

/**
 * An order status the running flow defines (authored in the flow builder, shipped with
 * each deployed version). `fulfillmentState`: setting the status moves the order there
 * (normal state-machine rules). `requiresPaymentState`: setting it fails unless the
 * order's payment state is one of these — a status never moves money. Neither set = a
 * label-only status.
 */
export interface CFOrderStatusDefinition {
  /** Durable id; survives a renamed key or label. */
  id: string;
  /** What flow code passes to setOrderStatus and getOrders({ customStatusKey }), e.g. 'in-kitchen'. */
  key: string;
  /** What staff see. */
  label: string;
  color?: string;
  icon?: string;
  fulfillmentState?: string;
  requiresPaymentState?: string[];
  /**
   * What people assigned at this status earn when assignOrderUser names no `credit`:
   * 'none', 'tips' or 'sales_and_tips'. Absent = 'none'. A status SETTING, not a credit list:
   * it is the value the builder saves and data-layer stores on the version, and the POS turns it
   * into assignOrderUser's `('sales' | 'tips')[]` (common's ORDER_STATUS_CREDIT_KINDS). Spelled
   * out here because this file takes nothing from common; order-state.test.ts checks it is
   * exactly common's `OrderStatusCredit`.
   */
  credit?: CFOrderStatusCredit;
}

/** What people assigned at a status earn — common's `OrderStatusCredit` (checked in order-state.test.ts). */
export type CFOrderStatusCredit = 'none' | 'tips' | 'sales_and_tips';
