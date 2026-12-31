import {
  ASSISTANT_MODELS,
  ASSISTANT_TEXT_LIMIT,
  type AssistantModel,
  type AssistantSettings,
  type AssistantVersions,
} from "@vendeya/types";
import { batch, db } from "../../db/index.ts";
import { StockService } from "../stock/index.ts";

type Fields = Omit<AssistantSettings, "updated_at">;

const TEXT_FIELDS = ["instructions", "faq", "policies"] as const;

/** What a business that never saved its settings runs on. */
export function defaultAssistantSettings(): AssistantSettings {
  return {
    instructions: "",
    faq: "",
    policies: "",
    model: ASSISTANT_MODELS[0],
    stock_location_id: null,
    updated_at: null,
  };
}

function isModel(value: unknown): value is AssistantModel {
  return ASSISTANT_MODELS.includes(value as AssistantModel);
}

/** The fields an update sets, or the reason the body is refused. */
export function parseAssistantFields(
  body: Record<string, unknown>,
): Partial<Fields> | string {
  const fields: Partial<Fields> = {};
  for (const key of TEXT_FIELDS) {
    const value = body[key];
    if (value === undefined) continue;
    if (typeof value !== "string") return `${key} must be a string`;
    if (value.length > ASSISTANT_TEXT_LIMIT) {
      return `${key} is longer than ${ASSISTANT_TEXT_LIMIT} characters`;
    }
    fields[key] = value.trim();
  }
  if (body.model !== undefined) {
    if (!isModel(body.model)) {
      return `model must be one of ${ASSISTANT_MODELS.join(", ")}`;
    }
    fields.model = body.model;
  }
  if (body.stock_location_id !== undefined) {
    const id = body.stock_location_id;
    if (id !== null && (typeof id !== "string" || id === "")) {
      return "stock_location_id must be a location id or null";
    }
    fields.stock_location_id = id;
  }
  return fields;
}

/** The location named does not belong to the business. */
export class UnknownLocationError extends Error {
  constructor() {
    super("stock location not found");
  }
}

/** The draft is gone, or someone saved it again since it was read. */
export class DraftChangedError extends Error {
  constructor() {
    super("the draft changed since you read it");
  }
}

const COLUMNS = [
  "instructions",
  "faq",
  "policies",
  "model",
  "stock_location_id",
] as const;

async function read(
  table: "assistant_settings" | "assistant_drafts",
  tenantId: string,
): Promise<AssistantSettings | null> {
  const row = await db
    .selectFrom(table)
    .select([...COLUMNS, "updated_at"])
    .where("tenant_id", "=", tenantId)
    .executeTakeFirst();
  if (!row) return null;

  // A model dropped from the list falls back to the default.
  return {
    ...row,
    model: isModel(row.model) ? row.model : ASSISTANT_MODELS[0],
  };
}

const draftOf = (tenantId: string) =>
  db.deleteFrom("assistant_drafts").where("tenant_id", "=", tenantId);

/** The fields where the two differ. */
export function changedFields(
  before: AssistantSettings,
  after: AssistantSettings,
): (keyof Fields)[] {
  return COLUMNS.filter((column) => before[column] !== after[column]);
}

/**
 * Copies the draft over what customers get and drops it, both only while the
 * draft is still the one saved at `savedAt`.
 */
function publishStatements(
  tenantId: string,
  savedAt: number,
  userId: string | null,
) {
  const copy = db
    .insertInto("assistant_settings")
    .columns(["tenant_id", ...COLUMNS, "updated_by", "updated_at"])
    .expression((eb) =>
      eb
        .selectFrom("assistant_drafts")
        .select([
          "tenant_id",
          ...COLUMNS,
          eb.val(userId).as("updated_by"),
          eb.val(Date.now()).as("updated_at"),
        ])
        .where("tenant_id", "=", tenantId)
        .where("updated_at", "=", savedAt),
    )
    .onConflict((oc) =>
      oc.column("tenant_id").doUpdateSet((eb) => ({
        instructions: eb.ref("excluded.instructions"),
        faq: eb.ref("excluded.faq"),
        policies: eb.ref("excluded.policies"),
        model: eb.ref("excluded.model"),
        stock_location_id: eb.ref("excluded.stock_location_id"),
        updated_by: eb.ref("excluded.updated_by"),
        updated_at: eb.ref("excluded.updated_at"),
      })),
    );

  return [copy, draftOf(tenantId).where("updated_at", "=", savedAt)];
}

export const AssistantSettingsService = {
  versions: async (tenantId: string): Promise<AssistantVersions> => {
    const [published, draft] = await Promise.all([
      read("assistant_settings", tenantId),
      read("assistant_drafts", tenantId),
    ]);
    return { published: published ?? defaultAssistantSettings(), draft };
  },

  /** What answers a turn: a simulated one tries the draft. */
  forTurn: async (
    tenantId: string,
    simulated: boolean,
  ): Promise<AssistantSettings> => {
    const { published, draft } =
      await AssistantSettingsService.versions(tenantId);
    return simulated && draft ? draft : published;
  },

  /**
   * Saves the fields given over the draft, or over what is published when
   * there is none. A draft that ends up equal to it is dropped.
   *
   * @throws UnknownLocationError
   */
  saveDraft: async (
    tenantId: string,
    fields: Partial<Fields>,
    userId: string | null,
  ): Promise<AssistantVersions> => {
    if (fields.stock_location_id) {
      const location = await StockService.getLocation(
        tenantId,
        fields.stock_location_id,
      );
      if (!location) throw new UnknownLocationError();
    }

    const { published, draft } =
      await AssistantSettingsService.versions(tenantId);
    const next = { ...(draft ?? published), ...fields };
    if (changedFields(published, next).length === 0) {
      return AssistantSettingsService.discardDraft(tenantId);
    }

    const values = { ...next, updated_by: userId, updated_at: Date.now() };
    await db
      .insertInto("assistant_drafts")
      .values({ tenant_id: tenantId, ...values })
      .onConflict((oc) => oc.column("tenant_id").doUpdateSet(values))
      .execute();
    return AssistantSettingsService.versions(tenantId);
  },

  discardDraft: async (tenantId: string): Promise<AssistantVersions> => {
    await draftOf(tenantId).execute();
    return AssistantSettingsService.versions(tenantId);
  },

  /**
   * Gives customers the draft saved at `savedAt`.
   *
   * @throws DraftChangedError
   */
  publish: async (
    tenantId: string,
    savedAt: number,
    userId: string | null,
  ): Promise<AssistantVersions> => {
    const [copied] = await batch(publishStatements(tenantId, savedAt, userId));
    if (!copied?.meta.changes) throw new DraftChangedError();
    return AssistantSettingsService.versions(tenantId);
  },
};
