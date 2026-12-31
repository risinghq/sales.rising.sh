export type PromotionKind = "percent" | "bundle" | "take_pay";

/** What a promotion takes off, apart from what it covers and when. */
export type PromotionRule =
  /** `percent` off every unit, once the order has `units` of them. */
  | { kind: "percent"; units: number; percent: number }
  /** Each `units` units cost `price_cents`. */
  | { kind: "bundle"; units: number; price_cents: number }
  /** Of each `units` units the customer pays the `pay_units` dearest. */
  | { kind: "take_pay"; units: number; pay_units: number };

export type Promotion = PromotionRule & {
  id: string;
  covers_all: boolean;
  /** The products it covers when it does not cover them all. */
  product_ids: string[];
  /** Lima calendar dates `YYYY-MM-DD`, both included. Null leaves it open. */
  starts_on: string | null;
  ends_on: string | null;
  is_active: boolean;
  created_at: number;
};

export type PromotionState = "active" | "scheduled" | "paused" | "ended";

/** Where a promotion stands on `today`, a Lima date `YYYY-MM-DD`. */
export function promotionState(
  promotion: Pick<Promotion, "is_active" | "starts_on" | "ends_on">,
  today: string,
): PromotionState {
  if (promotion.ends_on !== null && promotion.ends_on < today) return "ended";
  if (!promotion.is_active) return "paused";
  if (promotion.starts_on !== null && promotion.starts_on > today)
    return "scheduled";
  return "active";
}

function plainSoles(cents: number): string {
  return `S/ ${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

/** The rule as a shop says it, such as "2 por S/ 80", "3x2" or "10% menos". */
export function describeRule(rule: PromotionRule): string {
  switch (rule.kind) {
    case "percent":
      return rule.units > 1
        ? `${rule.percent}% menos desde ${rule.units} unidades`
        : `${rule.percent}% menos`;
    case "bundle":
      return `${rule.units} por ${plainSoles(rule.price_cents)}`;
    case "take_pay":
      return `${rule.units}x${rule.pay_units}`;
  }
}

export function covers(
  promotion: Pick<Promotion, "covers_all" | "product_ids">,
  productId: string,
): boolean {
  return promotion.covers_all || promotion.product_ids.includes(productId);
}

/** A line of an order before promotions. */
export type PricedLine = {
  /** Null for a line no promotion reaches, such as one priced by hand. */
  productId: string | null;
  unitPriceCents: number;
  quantity: number;
};

export type LineDiscount = { cents: number; promotion: string | null };

/** What a promotion takes off the lines it reaches, by line index. */
type Offer = { label: string; byLine: Map<number, number>; total: number };

type Unit = { line: number; cents: number };

/** The units of `lines` a promotion covers, dearest first. */
function coveredUnits(promotion: Promotion, lines: PricedLine[]): Unit[] {
  return lines
    .flatMap((line, index) =>
      line.productId !== null && covers(promotion, line.productId)
        ? Array.from({ length: line.quantity }, () => ({
            line: index,
            cents: line.unitPriceCents,
          }))
        : [],
    )
    .sort((a, b) => b.cents - a.cents);
}

/** `cents` split over `set` by price. The last unit takes the rounding. */
function split(cents: number, set: Unit[]): Unit[] {
  const full = set.reduce((sum, unit) => sum + unit.cents, 0);
  let left = cents;
  return set.map((unit, i) => {
    const share =
      i === set.length - 1 ? left : Math.floor((cents * unit.cents) / full);
    left -= share;
    return { line: unit.line, cents: share };
  });
}

/** What one full set of units saves, unit by unit. */
function setSavings(rule: PromotionRule, set: Unit[]): Unit[] {
  if (rule.kind === "take_pay") return set.slice(rule.pay_units);
  if (rule.kind === "percent") return [];

  const full = set.reduce((sum, unit) => sum + unit.cents, 0);
  return full > rule.price_cents ? split(full - rule.price_cents, set) : [];
}

function offer(promotion: Promotion, lines: PricedLine[]): Offer {
  const units = coveredUnits(promotion, lines);
  const byLine = new Map<number, number>();
  const add = (line: number, cents: number) =>
    byLine.set(line, (byLine.get(line) ?? 0) + cents);

  if (promotion.kind === "percent") {
    if (units.length >= promotion.units) {
      for (const line of new Set(units.map((unit) => unit.line))) {
        const { unitPriceCents, quantity } = lines[line]!;
        add(
          line,
          Math.round((unitPriceCents * quantity * promotion.percent) / 100),
        );
      }
    }
  } else {
    for (let at = 0; at + promotion.units <= units.length; ) {
      const set = units.slice(at, at + promotion.units);
      // Every unit of the set used the promotion, the full-price ones too.
      for (const unit of set) add(unit.line, 0);
      for (const { line, cents } of setSavings(promotion, set))
        add(line, cents);
      at += promotion.units;
    }
  }

  const total = [...byLine.values()].reduce((sum, cents) => sum + cents, 0);
  return { label: describeRule(promotion), byLine, total };
}

/**
 * What the active `promotions` take off each line. A line uses one promotion:
 * its best percentage, unless a promotion by quantity saves more over the
 * lines it reaches.
 */
export function discounts(
  lines: PricedLine[],
  promotions: Promotion[],
): LineDiscount[] {
  const result: LineDiscount[] = lines.map(() => ({
    cents: 0,
    promotion: null,
  }));

  for (const promotion of promotions.filter((p) => p.kind === "percent")) {
    const { label, byLine } = offer(promotion, lines);
    for (const [line, cents] of byLine) {
      if (cents > result[line]!.cents)
        result[line] = { cents, promotion: label };
    }
  }

  // The one that saves most goes first. It takes its lines out of the next.
  let open = lines;
  let left = promotions.filter((p) => p.kind !== "percent");
  while (left.length > 0) {
    const [best] = left
      .map((promotion) => {
        const found = offer(promotion, open);
        const replaced = [...found.byLine.keys()].reduce(
          (sum, line) => sum + result[line]!.cents,
          0,
        );
        return { promotion, ...found, gain: found.total - replaced };
      })
      .sort((a, b) => b.gain - a.gain);
    if (!best || best.gain <= 0) break;

    for (const [line, cents] of best.byLine)
      result[line] = { cents, promotion: best.label };
    open = open.map((line, i) =>
      best.byLine.has(i) ? { ...line, productId: null } : line,
    );
    left = left.filter((p) => p !== best.promotion);
  }
  return result;
}
