import { limaDateString } from "../../utils/formatters.ts";

const DAY_MS = 86_400_000;

export const PERIODS = [
  { label: "Hoy", days: 1 },
  { label: "7 días", days: 7 },
  { label: "30 días", days: 30 },
  { label: "90 días", days: 90 },
];

const DEFAULT_DAYS = 7;

/** The days a report covers, from `?dias=`; a number no period has is a week. */
export function reportDays(url: URL): number {
  const asked = Number(url.searchParams.get("dias"));
  return PERIODS.some(({ days }) => days === asked) ? asked : DEFAULT_DAYS;
}

/** The first and last Lima date of a period that ends today and counts today. */
export function lastDays(
  days: number,
  now = Date.now(),
): [start: string, end: string] {
  return [limaDateString(now - (days - 1) * DAY_MS), limaDateString(now)];
}
