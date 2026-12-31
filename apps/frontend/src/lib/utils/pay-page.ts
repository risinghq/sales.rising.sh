/** What `GET /api/pay/:chargeId` answers. */
export type PayPage = {
  business_name: string;
  order_number: number;
  amount_cents: number;
  status: "pending" | "completed" | "expired" | "failed";
  expires_at: number;
  checkout: { public_key: string; token: string; script: string } | null;
};

export type PayStep = "pay" | "confirming" | "unconfirmed" | "paid" | "closed";

/**
 * What the payer sees. Once TAYPI told the browser that the payment went
 * through, the page never offers to pay again: the confirmation can take
 * longer than the page waits, and it counts even after the link expires.
 */
export function payStep(
  { status, checkout }: Pick<PayPage, "status" | "checkout">,
  payment: { wasMade: boolean; isChecking: boolean },
): PayStep {
  if (status === "completed") return "paid";
  if (status === "failed") return "closed";
  if (payment.wasMade) return payment.isChecking ? "confirming" : "unconfirmed";

  // A shop that disconnected TAYPI leaves pending links with no checkout.
  return status === "pending" && checkout ? "pay" : "closed";
}
