import type {
  MessageTemplate,
  ParamBinding,
  ParamField,
  TemplateCategory,
  TemplateStatus,
} from "@vendeya/types";
import {
  PARAM_FIELDS,
  placeholders,
  sampleValues,
  TEMPLATE_BODY_MAX,
  TEMPLATE_LANGUAGES,
  type TemplateBodyProblem,
  templateBodyProblem,
} from "@vendeya/types";
import { newId } from "@vendeya/utils";
import { createMessageTemplate } from "../../adapters/whatsapp/cloud-api.ts";
import { db, tenantScope } from "../../db/index.ts";
import { ChannelAccountService } from "../channels/accounts.ts";

/** Meta names a template in lower snake case only. */
const NAME_PATTERN = /^[a-z0-9_]{1,512}$/;

const BODY_REFUSALS: Record<TemplateBodyProblem, string> = {
  empty: "body must be a non-empty string",
  too_long: `body must be at most ${TEMPLATE_BODY_MAX} characters`,
  numbering: "body must number its parameters {{1}}, {{2}}, {{3}} with no gap",
  edge: "body must not start or end with a parameter",
};

function parseBinding(value: unknown): ParamBinding | null {
  const { kind, field, text } = (value ?? {}) as Record<string, unknown>;

  if (kind === "field" && (PARAM_FIELDS as readonly unknown[]).includes(field))
    return { kind, field: field as ParamField };
  if (kind === "text" && typeof text === "string" && text.trim())
    return { kind, text: text.trim() };

  return null;
}

/** One binding per `{{n}}` of the body, or the refusal. */
export function parseParams(
  value: unknown,
  body: string,
): ParamBinding[] | string {
  const params = Array.isArray(value) ? value : [];
  const needed = placeholders(body).length;
  if (params.length !== needed)
    return `body uses ${needed} parameters; params must bind each`;

  const bindings: ParamBinding[] = [];
  for (const [i, raw] of params.entries()) {
    const binding = parseBinding(raw);
    if (!binding)
      return `params[${i}] must be {kind: "text", text} or {kind: "field", field: one of ${PARAM_FIELDS.join(", ")}}`;
    bindings.push(binding);
  }
  return bindings;
}

export function parseTemplateFields(body: Record<string, unknown>):
  | {
      name: string;
      language: string;
      category: TemplateCategory;
      body: string;
      params: ParamBinding[];
    }
  | string {
  const { name, language, category, body: text } = body;
  if (typeof name !== "string" || !NAME_PATTERN.test(name)) {
    return "name must be lower snake case (a-z, 0-9 and _)";
  }
  if (
    typeof language !== "string" ||
    !(TEMPLATE_LANGUAGES as readonly string[]).includes(language)
  ) {
    return `language must be one of ${TEMPLATE_LANGUAGES.join(", ")}`;
  }
  if (category !== "marketing" && category !== "utility") {
    return "category must be marketing or utility";
  }
  if (typeof text !== "string") return BODY_REFUSALS.empty;
  const problem = templateBodyProblem(text);
  if (problem) return BODY_REFUSALS[problem];

  const params = parseParams(body.params, text);
  if (typeof params === "string") return params;
  return {
    name,
    language,
    category,
    body: text.trim(),
    params,
  };
}

/** Why a template was not registered. `detail` is Meta's own explanation. */
export type TemplateRefusal = {
  error: string;
  code: "name_taken" | "no_channel_account" | "meta_refused";
  detail?: string;
};

const STATUSES: TemplateStatus[] = [
  "pending",
  "approved",
  "rejected",
  "paused",
  "disabled",
];

function rowToTemplate(row: Record<string, unknown>): MessageTemplate {
  return {
    ...row,
    params: JSON.parse((row.params as string) ?? "[]"),
  } as MessageTemplate;
}

export const TemplateService = {
  async list(tenantId: string): Promise<MessageTemplate[]> {
    const rows = await db
      .selectFrom("message_templates")
      .selectAll()
      .where(tenantScope(tenantId))
      .orderBy("created_at", "desc")
      .execute();
    return rows.map(rowToTemplate);
  },

  async get(tenantId: string, id: string): Promise<MessageTemplate | null> {
    const row = await db
      .selectFrom("message_templates")
      .selectAll()
      .where(tenantScope(tenantId))
      .where("id", "=", id)
      .executeTakeFirst();
    return row ? rowToTemplate(row) : null;
  },

  /**
   * Registers the template with Meta, then stores it. The Graph call needs an
   * active number with a WABA id and a token.
   */
  async create(
    tenantId: string,
    fields: {
      name: string;
      language: string;
      category: TemplateCategory;
      body: string;
      params: ParamBinding[];
    },
    userId: string | null,
  ): Promise<MessageTemplate | TemplateRefusal> {
    const account = await ChannelAccountService.getDefaultForTenant(tenantId);
    if (!account)
      return { error: "no_channel_account", code: "no_channel_account" };

    const namesake = await db
      .selectFrom("message_templates")
      .select("id")
      .where(tenantScope(tenantId))
      .where("name", "=", fields.name)
      .where("language", "=", fields.language)
      .executeTakeFirst();
    if (namesake) return { error: "name_taken", code: "name_taken" };

    const registered = await createMessageTemplate(account, {
      name: fields.name,
      language: fields.language,
      category: fields.category,
      body: fields.body,
      samples: sampleValues(fields.params),
    });
    if ("error" in registered) return registered;

    const now = Date.now();
    const status = (STATUSES as string[]).includes(
      registered.status.toLowerCase(),
    )
      ? registered.status.toLowerCase()
      : "pending";
    const id = newId();
    await db
      .insertInto("message_templates")
      .values({
        id,
        tenant_id: tenantId,
        name: fields.name,
        language: fields.language,
        category: fields.category,
        body: fields.body,
        params: JSON.stringify(fields.params),
        status: status as TemplateStatus,
        meta_template_id: registered.id,
        created_by: userId,
        created_at: now,
        updated_at: now,
      })
      .execute();
    return (await TemplateService.get(tenantId, id))!;
  },

  /**
   * Applies a `message_template_status_update` webhook to the template it
   * names, inside the tenant the webhook's WABA belongs to.
   */
  async applyStatus(
    tenantId: string,
    metaTemplateId: string | null,
    templateName: string | null,
    event: string,
    reason: string | null,
  ): Promise<void> {
    const status = event.toLowerCase();
    if (!STATUSES.includes(status as TemplateStatus)) return;

    let query = db
      .updateTable("message_templates")
      .set({
        status: status as TemplateStatus,
        rejection_reason: reason,
        updated_at: Date.now(),
      })
      .where(tenantScope(tenantId));
    if (metaTemplateId) {
      query = query.where("meta_template_id", "=", metaTemplateId);
    } else if (templateName) {
      query = query.where("name", "=", templateName);
    } else {
      return;
    }
    await query.execute();
  },
};
