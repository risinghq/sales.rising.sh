import type {
  CampaignSummary,
  MessageTemplate,
  ReminderSettings,
} from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => {
  const [templates, campaigns, reminders] = await Promise.all([
    readApi<MessageTemplate[]>(fetch, "/api/campaigns/templates"),
    readApi<CampaignSummary[]>(fetch, "/api/campaigns"),
    readApi<ReminderSettings>(fetch, "/api/campaigns/settings/reminders"),
  ]);

  return { templates, campaigns, reminders };
};
