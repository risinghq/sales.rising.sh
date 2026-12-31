import { Hono } from "hono";
import { listLLMCalls } from "../intelligence/tracker.ts";
import { assistantUsage } from "../intelligence/usage.ts";
import { jsonObject, queryLimit, queryOffset } from "../lib/http.ts";
import {
  AssistantSettingsService,
  changedFields,
  DraftChangedError,
  parseAssistantFields,
  UnknownLocationError,
} from "../domains/assistant/settings.ts";
import { logAction } from "../platform/audit/logger.ts";
import {
  activeTenantId,
  requireRole,
  requireTenantScope,
} from "../middleware/auth.ts";

const assistant = new Hono();

// The assistant's settings belong to one business.
assistant.use("/*", requireTenantScope);

assistant.get("/settings", async (c) => {
  return c.json(await AssistantSettingsService.versions(activeTenantId(c)));
});

/** What the business used of its plan this month. */
assistant.get("/usage", async (c) =>
  c.json(await assistantUsage(activeTenantId(c))),
);

/** Who changes the assistant, as a draft or for customers. */
const tunes = requireRole("admin", "developer", "supervisor");

// A draft reaches no customer, so the history records the publishing only.
assistant.put("/draft", tunes, async (c) => {
  const body = await jsonObject(c);
  if (!body) return c.json({ error: "body must be a JSON object" }, 400);
  const fields = parseAssistantFields(body);
  if (typeof fields === "string") return c.json({ error: fields }, 400);

  try {
    return c.json(
      await AssistantSettingsService.saveDraft(
        activeTenantId(c),
        fields,
        c.get("user").id,
      ),
    );
  } catch (error) {
    if (error instanceof UnknownLocationError) {
      return c.json({ error: error.message }, 400);
    }
    throw error;
  }
});

assistant.delete("/draft", tunes, async (c) => {
  return c.json(await AssistantSettingsService.discardDraft(activeTenantId(c)));
});

assistant.post("/publish", tunes, async (c) => {
  const tenantId = activeTenantId(c);
  const userId = c.get("user").id;
  const savedAt = (await jsonObject(c))?.saved_at;
  if (typeof savedAt !== "number") {
    return c.json({ error: "saved_at must be the draft's updated_at" }, 400);
  }

  try {
    const { published: before } =
      await AssistantSettingsService.versions(tenantId);
    const after = await AssistantSettingsService.publish(
      tenantId,
      savedAt,
      userId,
    );
    await logAction(
      { userId, tenantId },
      "update_assistant_settings",
      "assistant_settings",
      tenantId,
      { fields: changedFields(before, after.published) },
    );
    return c.json(after);
  } catch (error) {
    if (error instanceof DraftChangedError) {
      return c.json({ error: error.message }, 409);
    }
    throw error;
  }
});

/**
 * The assistant's calls to the model, with the prompt and the answer. A prompt
 * holds the customer's messages, so only the people who tune the assistant
 * read it.
 */
assistant.get("/calls", requireRole("admin", "developer"), async (c) => {
  const status = c.req.query("status") || undefined;
  if (status !== undefined && status !== "success" && status !== "error") {
    return c.json({ error: "status must be success or error" }, 400);
  }

  return c.json(
    await listLLMCalls(activeTenantId(c), {
      status,
      limit: queryLimit(c, 50),
      offset: queryOffset(c),
    }),
  );
});

export default assistant;
