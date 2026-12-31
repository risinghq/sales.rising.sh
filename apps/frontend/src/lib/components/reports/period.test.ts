import { describe, expect, it } from "bun:test";
import { lastDays, reportDays } from "./period.ts";

const at = (query: string) => new URL(`https://ventas.test/reports${query}`);

describe("the period of a report", () => {
  it("comes from the address", () => {
    expect(reportDays(at("?dias=30"))).toBe(30);
  });

  it("is a week when the address names no known period", () => {
    expect(reportDays(at(""))).toBe(7);
    expect(reportDays(at("?dias=5000"))).toBe(7);
    expect(reportDays(at("?dias=ayer"))).toBe(7);
  });

  it("counts today, as Lima dates it", () => {
    // 22:00 on the 18th in Lima, already the 19th in UTC.
    const now = Date.parse("2026-09-19T03:00:00.000Z");

    expect(lastDays(1, now)).toEqual(["2026-09-18", "2026-09-18"]);
    expect(lastDays(7, now)).toEqual(["2026-09-12", "2026-09-18"]);
  });
});
