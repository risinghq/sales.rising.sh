import { describe, expect, it } from "bun:test";
import {
  audienceOf,
  campaignProblems,
  emptyCampaign,
  phonesIn,
} from "./campaign-draft.ts";
import {
  emptyTemplate,
  metaName,
  paramsOf,
  templateProblems,
  withPlaceholder,
} from "./template-draft.ts";

describe("a template draft", () => {
  it("writes the name the way Meta stores it", () => {
    expect(metaName(" ¡Oferta de Año Nuevo 2027! ")).toBe(
      "oferta_de_ano_nuevo_2027",
    );
  });

  it("numbers a new placeholder after the highest one, at the caret", () => {
    expect(withPlaceholder("Hola , te espera {{1}}.", 5)).toBe(
      "Hola {{2}}, te espera {{1}}.",
    );
  });

  it("binds each placeholder in the order of its number", () => {
    const draft = {
      ...emptyTemplate(),
      body: "Usa {{2}}, {{1}}.",
      bindings: { 2: { source: "text" as const, text: " FIESTA " } },
    };

    expect(paramsOf(draft)).toEqual([
      { kind: "field", field: "customer_name" },
      { kind: "text", text: "FIESTA" },
    ]);
  });

  it("asks for the text of a placeholder that shows one", () => {
    const draft = {
      ...emptyTemplate(),
      name: "Oferta",
      body: "Usa {{1}} hoy.",
      bindings: { 1: { source: "text" as const, text: " " } },
    };

    expect(Object.keys(templateProblems(draft).bindings ?? {})).toEqual(["1"]);
  });
});

describe("a campaign draft", () => {
  it("keeps the spaces inside a pasted phone", () => {
    expect(phonesIn("+51 900 000 001\n51900000002, 51900000003\n\n")).toEqual([
      "+51 900 000 001",
      "51900000002",
      "51900000003",
    ]);
  });

  it("has no audience until its condition is filled in", () => {
    const draft = { ...emptyCampaign(), audienceKind: "category" as const };

    expect(audienceOf(draft)).toBeNull();
    expect(audienceOf({ ...draft, category: "Polos" })).toEqual({
      kind: "category",
      category: "Polos",
    });
  });

  it("refuses a time that has passed only when it is scheduled", () => {
    const now = new Date("2027-01-10T12:00").getTime();
    const draft = {
      ...emptyCampaign(),
      name: "Verano",
      templateId: "t1",
      scheduledAt: "2027-01-10T11:59",
    };

    expect(campaignProblems(draft, now)).toEqual({});
    expect(campaignProblems({ ...draft, when: "later" }, now)).toHaveProperty(
      "scheduledAt",
    );
  });
});
