import type {
  CampaignSummary,
  MessageTemplate,
  Product,
  ReminderSettings,
} from "@vendeya/types";
import { readApi } from "#lib/server/read-api.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => {
  const [templates, campaigns, reminders, catalog] = await Promise.all([
    readApi<MessageTemplate[]>(fetch, "/api/campaigns/templates"),
    readApi<CampaignSummary[]>(fetch, "/api/campaigns"),
    readApi<ReminderSettings>(fetch, "/api/campaigns/settings/reminders"),
    readApi<Product[]>(fetch, "/api/catalog/products"),
  ]);

  return {
    templates,
    campaigns,
    reminders,
    products: catalog.map(({ id, name }) => ({ id, name })),
    categories: [...new Set(catalog.map(({ category }) => category))]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, "es")),
  };
};
