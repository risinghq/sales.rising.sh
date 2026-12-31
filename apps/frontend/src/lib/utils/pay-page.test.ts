import { describe, expect, test } from "bun:test";
import { payStep } from "./pay-page.ts";

const checkout = { public_key: "pk", token: "t", script: "/checkout.js" };
const pending = { status: "pending", checkout } as const;
const expired = { status: "expired", checkout: null } as const;

const notMade = { wasMade: false, isChecking: false };
const checking = { wasMade: true, isChecking: true };
const gaveUp = { wasMade: true, isChecking: false };

describe("the step a payment link shows", () => {
  test("never offers to pay again after a payment that is not confirmed", () => {
    expect(payStep(pending, notMade)).toBe("pay");
    expect(payStep(pending, checking)).toBe("confirming");
    expect(payStep(pending, gaveUp)).toBe("unconfirmed");
  });

  test("does not ask for a new link when the old one expires after the payment", () => {
    expect(payStep(expired, notMade)).toBe("closed");
    expect(payStep(expired, gaveUp)).toBe("unconfirmed");
  });

  test("does not offer a checkout the shop no longer has", () => {
    expect(payStep({ status: "pending", checkout: null }, notMade)).toBe(
      "closed",
    );
  });

  test("takes the backend's answer over what the browser saw", () => {
    expect(payStep({ status: "completed", checkout: null }, checking)).toBe(
      "paid",
    );
    expect(payStep({ status: "failed", checkout: null }, gaveUp)).toBe(
      "closed",
    );
  });
});
