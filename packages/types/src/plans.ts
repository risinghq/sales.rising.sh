/** What a business pays for, by how many replies of the assistant it includes. */
export const PLANS = ["emprende", "crece", "escala"] as const;
export type Plan = (typeof PLANS)[number];

export const PLAN_NAMES: Record<Plan, string> = {
  emprende: "Emprende",
  crece: "Crece",
  escala: "Escala",
};

/** Customer messages the assistant answers in a calendar month. */
export const MONTHLY_REPLIES: Record<Plan, number> = {
  emprende: 1000,
  crece: 5000,
  escala: 20_000,
};

/** Answers in the simulator each month. They leave the plan's replies alone. */
export const MONTHLY_TRIALS = 300;

/** Share of the month's replies from which the panel warns. */
export const REPLIES_WARNING_SHARE = 0.8;

export function isPlan(value: unknown): value is Plan {
  return (PLANS as readonly unknown[]).includes(value);
}

/** Why the assistant may not answer now. Both are handover codes too. */
export type AssistantPause = "ai_replies_used_up" | "ai_paused_today";

export type UsageCount = { used: number; limit: number };

/** What a business has used of its plan this month. */
export type AssistantUsage = {
  plan: Plan;
  replies: UsageCount;
  trials: UsageCount;
  /** The day the counts go back to zero, YYYY-MM-DD. */
  renews_on: string;
  /** Why customers get no answer from the assistant now, or null. */
  pause: AssistantPause | null;
};
