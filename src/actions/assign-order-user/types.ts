import type { CFOrderAssignedUser, CFOrderAssignmentCreditKind } from '../../CommonTypes';

export interface AssignOrderUserParams {
  /** Order to assign. Omit to target the live cart's order — it must already exist (parked, paid or transitioned). */
  orderId?: string;
  /**
   * User to assign (e.g. the driver), or null to unassign everyone (see `label`). By default
   * assigning replaces the current assignee with the same `label`; the replaced one stays in
   * the order's record, ended. With `unassign: true`, ends this user's assignment instead.
   * null cannot be combined with `unassign`, `mode` or `credit` — the call is refused.
   */
  userId: string | null;
  /**
   * Why the user is assigned — the status key when the flow defines statuses (e.g.
   * 'out-for-delivery'), else free text such as 'delivery'. Omit for an unlabeled assignment.
   * When unassigning, ends only this label's assignees; omit it to end every current
   * assignment (of `userId`, with `unassign: true`).
   */
  label?: string | null;
  /**
   * 'replace' (default): the user takes over the label from whoever has it. 'add': the user
   * joins the people already at the label — several servers on one table — up to 10; an
   * eleventh is refused.
   */
  mode?: 'replace' | 'add';
  /** With a `userId`: end that user's current assignment (at `label`, or everywhere) and leave the others. */
  unassign?: boolean;
  /**
   * What the assignment earns while current: 'sales' (a share of the order's sales in staff
   * reports) and/or 'tips' (a share of every tip on the order, stored on each payment as
   * `tip.shares`). Shares are split evenly between the current assignees holding that kind.
   * Pass null or [] for a new assignment that earns nothing (a kitchen queue). Omit it to use
   * the label's status setting (`credit` on the flow's order status) — nothing when the status
   * has none, the label is not a status, or the flow defines no statuses: credit is opt-in.
   * Re-assigning the current holder with a different `credit` changes theirs: their entry ends
   * and a new one with the same `assignedAt` and the new credit follows it, so the list keeps
   * what they earned before. Omitting it keeps theirs; [] removes it; null is refused for a
   * current holder. A kind other than 'sales' / 'tips' is refused, as is `credit` with `unassign`.
   */
  credit?: CFOrderAssignmentCreditKind[] | null;
}

export interface AssignOrderUserResponse {
  success: boolean;
  orderId: string;
  /**
   * Everyone who has had the order after the call, oldest first. Entries without
   * `unassignedAt` are the current assignees.
   */
  assignedUser: CFOrderAssignedUser[];
  timestamp: string;
}

export type AssignOrderUser = (params: AssignOrderUserParams) => Promise<AssignOrderUserResponse>;
