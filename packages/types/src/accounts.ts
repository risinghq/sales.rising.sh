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
