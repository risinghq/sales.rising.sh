import type { UserRole } from "@vendeya/types";

const EVERYONE: UserRole[] = [
  "admin",
  "developer",
  "supervisor",
  "sales_agent",
];
const LEADS: UserRole[] = ["admin", "developer", "supervisor"];

/**
 * Which roles may do what in a business. The dashboard hides what a role may
 * not do and explains each role from this list; the API decides on its own.
 */
export const ROLE_RIGHTS = {
  takeOrders: EVERYONE,
  fulfilOrders: LEADS,
  editCatalog: LEADS,
  readReports: LEADS,
  decideMoney: ["admin", "supervisor"],
  deleteCustomers: ["admin", "supervisor"],
  manageCampaigns: ["admin", "supervisor"],
  tryAssistant: ["admin", "developer"],
  administer: ["admin"],
} satisfies Record<string, UserRole[]>;

export type RoleRight = keyof typeof ROLE_RIGHTS;

export function mayRole(role: string | null | undefined, right: RoleRight) {
  const roles: readonly string[] = ROLE_RIGHTS[right];
  return Boolean(role) && roles.includes(role ?? "");
}
