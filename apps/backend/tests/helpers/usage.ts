import { getOne, run } from "./db.ts";

type Usage = { replies: number; trials: number; neurons: number };

/** Sets what a business has used of the assistant today, in UTC. */
export async function setUsage(
  tenantId: string,
  { replies = 0, trials = 0, neurons = 0 }: Partial<Usage>,
): Promise<void> {
  await run(
    `INSERT INTO ai_usage (tenant_id, day, replies, trials, neurons)
     VALUES (?, date('now'), ?, ?, ?)
     ON CONFLICT (tenant_id, day) DO UPDATE SET
       replies = excluded.replies,
       trials = excluded.trials,
       neurons = excluded.neurons`,
    [tenantId, replies, trials, neurons],
  );
}

/** What a business has used in all, or null when it used nothing. */
export const usageOf = (tenantId: string) =>
  getOne<Usage>(
    `SELECT sum(replies) AS replies, sum(trials) AS trials,
            sum(neurons) AS neurons
     FROM ai_usage WHERE tenant_id = ? HAVING count(*) > 0`,
    [tenantId],
  );
