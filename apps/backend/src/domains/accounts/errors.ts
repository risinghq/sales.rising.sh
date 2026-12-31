import type { AccountRefusal } from "@vendeya/types";

export class AccountError extends Error {
  constructor(
    public readonly reason: AccountRefusal,
    message: string,
  ) {
    super(message);
    this.name = "AccountError";
  }
}

export type NewAccount = {
  email: string;
  name?: string;
  platformOperator?: boolean;
  tenantId?: string;
};

export type CreatedAccount = {
  id: string;
  email: string;
  name: string;
  isPlatformOperator: boolean;
  tenant: { id: string; name: string } | null;
};

export type PromotedAccount = {
  id: string;
  email: string;
  changed: boolean;
};

export type SignUp = {
  email: string;
  password: string;
  name: string;
  businessName: string;
};
