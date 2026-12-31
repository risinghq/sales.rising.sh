import {
  type ParamBinding,
  type ParamField,
  placeholders,
  TEMPLATE_BODY_MAX,
  type TemplateBodyProblem,
  type TemplateCategory,
  templateBodyProblem,
} from "@vendeya/types";

/** What one `{{n}}` shows: a field of the customer, or a text for everyone. */
export type Binding = { source: ParamField | "text"; text: string };

export type TemplateDraft = {
  name: string;
  language: string;
  category: TemplateCategory;
  body: string;
  /** By number. A number without one shows the customer's name. */
  bindings: Record<number, Binding>;
};

export type TemplateProblems = {
  name?: string;
  body?: string;
  bindings?: Record<number, string>;
};

const BODY_PROBLEMS: Record<TemplateBodyProblem, string> = {
  empty: "Escribe el mensaje",
  too_long: `Meta acepta hasta ${TEMPLATE_BODY_MAX} caracteres`,
  numbering: "Numera los datos en orden, sin saltos: {{1}}, {{2}}, {{3}}",
  edge: "Meta no acepta un dato al inicio ni al final. Agrega texto o un punto.",
};

export const emptyTemplate = (): TemplateDraft => ({
  name: "",
  language: "es",
  category: "marketing",
  body: "",
  bindings: {},
});

export const bindingOf = (draft: TemplateDraft, number: number): Binding =>
  draft.bindings[number] ?? { source: "customer_name", text: "" };

export function paramsOf(draft: TemplateDraft): ParamBinding[] {
  return placeholders(draft.body).map((number) => {
    const { source, text } = bindingOf(draft, number);

    return source === "text"
      ? { kind: "text", text: text.trim() }
      : { kind: "field", field: source };
  });
}

/** The name as Meta stores it: lowercase letters, digits and underscores. */
export function metaName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 512);
}

export function templateProblems(draft: TemplateDraft): TemplateProblems {
  const problems: TemplateProblems = {};
  if (!metaName(draft.name)) problems.name = "Ponle un nombre";

  const body = templateBodyProblem(draft.body);
  if (body) return { ...problems, body: BODY_PROBLEMS[body] };

  const unwritten = placeholders(draft.body).filter((number) => {
    const { source, text } = bindingOf(draft, number);
    return source === "text" && !text.trim();
  });
  if (unwritten.length > 0)
    problems.bindings = Object.fromEntries(
      unwritten.map((number) => [number, "Escribe el texto"]),
    );

  return problems;
}

/** The body with the next `{{n}}` written at `position`. */
export function withPlaceholder(body: string, position: number): string {
  const next = Math.max(0, ...placeholders(body)) + 1;

  return `${body.slice(0, position)}{{${next}}}${body.slice(position)}`;
}
