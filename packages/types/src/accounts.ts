/** The shortest password an account may have, wherever it is set. */
export const MIN_PASSWORD_LENGTH = 12;

/** Why an account was not created, changed or opened: the `code` of the answer. */
export type AccountRefusal =
  | "invalid_email"
  | "invalid_name"
  | "invalid_phone"
  | "password_too_short"
  | "wrong_password"
  | "email_taken"
  | "conflicting_scope"
  | "no_tenant"
  | "tenant_required"
  | "unknown_tenant"
  | "not_found"
  | "inactive";

/** Why an admin may not change a member: the `code` of the answer. */
export type MemberRefusal =
  /** Their own role, access or password. */
  | "own_access"
  /** The account also works for a business this admin does not run. */
  | "other_businesses"
  /** The account belongs to VendeYa staff. */
  | "platform_operator";
