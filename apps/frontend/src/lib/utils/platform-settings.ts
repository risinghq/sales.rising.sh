import { fetchApi } from "./api.js";

/**
 * The settings the platform's Ajustes page shows. The same table holds others
 * of the deployment, which never leave the server.
 */
const KEYS = [
  "powerbi_resource_key",
  "powerbi_report_id",
  "powerbi_dataset_id",
  "powerbi_model_id",
  "force_fnb_down",
  "force_gaso_down",
] as const;

export type PlatformSettings = Record<(typeof KEYS)[number], string>;

/** The page's settings out of the stored ones; one never set is empty. */
export function platformSettings(
  stored: Partial<PlatformSettings>,
): PlatformSettings {
  return Object.fromEntries(
    KEYS.map((key) => [key, stored[key] ?? ""]),
  ) as PlatformSettings;
}

/** Saves only the settings named; the others keep their value. */
export function savePlatformSettings(
  settings: Partial<PlatformSettings>,
): Promise<void> {
  return fetchApi("/api/platform/settings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  });
}
