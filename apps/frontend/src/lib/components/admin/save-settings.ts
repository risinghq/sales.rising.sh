import { fetchApi } from "#lib/utils/api.js";

/** Saves only the settings named; the others keep their value. */
export function saveSettings(settings: Record<string, string>): Promise<void> {
  return fetchApi("/api/admin/settings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  });
}
