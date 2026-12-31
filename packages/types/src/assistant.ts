/**
 * Longest text a business may store in one field. Every field goes into each
 * model call, so a long field costs on every customer message.
 */
export const ASSISTANT_TEXT_LIMIT = 8000;

/** What customers get, and the draft that only the simulator answers with. */
export type AssistantVersions = {
  published: AssistantSettings;
  /** Null while it would equal what is published. */
  draft: AssistantSettings | null;
};

export type AssistantSettings = {
  instructions: string;
  faq: string;
  policies: string;
  stock_location_id: string | null;
  updated_at: number | null;
};
