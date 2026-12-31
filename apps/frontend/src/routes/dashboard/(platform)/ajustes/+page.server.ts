import { readApi } from "#lib/server/read-api.js";
import {
  platformSettings,
  type PlatformSettings,
} from "#lib/utils/platform-settings.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ fetch }) => {
  const stored = await readApi<Partial<PlatformSettings>>(
    fetch,
    "/api/platform/settings",
  );
  return { settings: platformSettings(stored) };
};
