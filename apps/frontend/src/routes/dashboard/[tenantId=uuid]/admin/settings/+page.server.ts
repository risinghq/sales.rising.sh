import type { AssistantUsage } from "@vendeya/types";
import type { BusinessSettings } from "#lib/components/admin/types.js";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => {
  const [settings, usage] = await Promise.all([
    readApi<BusinessSettings>(fetch, "/api/admin/settings"),
    readApi<AssistantUsage>(fetch, "/api/assistant/usage"),
  ]);

  return { settings, usage };
};
