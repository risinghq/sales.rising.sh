import { sql } from "kysely";
import { db } from "../../db/index.ts";
import { modelAllowanceIsSpent, today } from "../../intelligence/usage.ts";

/** Keeps most of the day's model allowance for the businesses. */
export const DEMO_DAILY_ANSWERS = 300;

/** Takes one of today's answers. False when the demo has none left. */
export async function reserveDemoAnswer(): Promise<boolean> {
  if (await modelAllowanceIsSpent()) return false;

  const taken = await db
    .insertInto("demo_usage")
    .values({ day: today(), answers: 1 })
    .onConflict((oc) =>
      oc
        .column("day")
        .doUpdateSet({ answers: sql`demo_usage.answers + 1` })
        .where("demo_usage.answers", "<", DEMO_DAILY_ANSWERS),
    )
    .returning("answers")
    .executeTakeFirst();
  return taken !== undefined;
}

export async function countDemoNeurons(neurons: number): Promise<void> {
  await db
    .updateTable("demo_usage")
    .set({ neurons: sql`neurons + ${neurons}` })
    .where("day", "=", today())
    .execute();
}
