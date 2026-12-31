import type { ParamBinding, ParamField } from "./campaigns.ts";

const PLACEHOLDER = /\{\{(\d+)\}\}/g;

/** The longest template body Meta accepts. */
export const TEMPLATE_BODY_MAX = 1024;

/** The `{{n}}` numbers a body uses, each once and in order. */
export function placeholders(body: string): number[] {
  const found = new Set<number>();
  for (const match of body.matchAll(PLACEHOLDER)) found.add(Number(match[1]));

  return [...found].sort((a, b) => a - b);
}

/**
 * Why Meta would refuse a body: it is empty or too long, its numbers do not
 * run 1, 2, 3, or it starts or ends with a parameter.
 */
export type TemplateBodyProblem = "empty" | "too_long" | "numbering" | "edge";

export function templateBodyProblem(body: string): TemplateBodyProblem | null {
  const text = body.trim();
  if (!text) return "empty";
  if (text.length > TEMPLATE_BODY_MAX) return "too_long";
  if (placeholders(text).some((number, index) => number !== index + 1))
    return "numbering";
  if (/^\{\{\d+\}\}|\{\{\d+\}\}$/.test(text)) return "edge";

  return null;
}

/** The body with `values[0]` in place of `{{1}}`, `values[1]` of `{{2}}`. */
export function fillTemplate(body: string, values: string[]): string {
  return body.replace(
    PLACEHOLDER,
    (_, number: string) => values[Number(number) - 1] || "-",
  );
}

/** What each field looks like in a message, for Meta's review and a preview. */
const FIELD_SAMPLES: Record<ParamField, string> = {
  customer_name: "Lucía Flores",
  order_number: "#1042",
  order_total: "S/ 129.90",
  pay_link: "https://pago.example/1042",
};

export function sampleValues(params: ParamBinding[]): string[] {
  return params.map((param) =>
    param.kind === "text" ? param.text : FIELD_SAMPLES[param.field],
  );
}

/**
 * Whether a template names an order. Only the abandoned cart reminder has one
 * to fill in; a campaign and the inactive reminder know the customer alone.
 */
export function needsOrder(params: ParamBinding[]): boolean {
  return params.some(
    (param) => param.kind === "field" && param.field !== "customer_name",
  );
}
