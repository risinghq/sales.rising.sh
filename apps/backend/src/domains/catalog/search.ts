import { sql } from "kysely";
import { db } from "../../db/index.ts";

/** Words that say nothing about which product is meant. */
const FILLER = new Set(
  "a al con de del el en la las lo los o para por que talla un una y".split(
    " ",
  ),
);
/** Each word is one bound value, and D1 takes at most 100 of them. */
const WORD_LIMIT = 12;

/** The accented letters of Spanish, which SQLite's `lower` leaves as they are. */
const ACCENTED = "áéíóúüñÁÉÍÓÚÜÑ";

function withoutAccents(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

/** Drops a plural ending. The rest is looked up inside words, so a stem may stop short. */
function singular(word: string): string {
  if (word.length < 4) return word;
  return word.replace(/(?<=[^aeiou])es$|s$/, "");
}

/** The words that tell a product apart, in one spelling: "Pantalones de niño" is `pantalon`, `nino`. */
export function searchWords(text: string): string[] {
  const words = withoutAccents(text)
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word && !FILLER.has(word));
  return [...new Set(words.map(singular))];
}

/** Everything a customer may call a product by, in the spelling of `searchWords`. */
function searchedText() {
  const written = sql<string>`lower(concat_ws(' ', p.name, p.brand, p.model, p.category, p.description,
    (SELECT group_concat(v.name, ' ') FROM product_variants v
      WHERE v.product_id = p.id AND v.tenant_id = p.tenant_id AND v.is_active = 1)))`;

  return [...ACCENTED].reduce(
    (text, letter) =>
      sql<string>`replace(${text}, ${sql.lit(letter)}, ${sql.lit(withoutAccents(letter).toLowerCase())})`,
    written,
  );
}

/**
 * The active products that match the most words of a query, by name. An empty
 * query matches them all. `matchesAll` is false when no product has every word.
 */
export async function searchActiveProducts(
  tenantId: string,
  query: string,
  limit: number,
) {
  const words = searchWords(query).slice(0, WORD_LIMIT);
  const matched = words.reduce(
    (count, word) => sql<number>`${count} + (instr(t.text, ${word}) > 0)`,
    sql<number>`0`,
  );

  const { rows } = await sql<{
    id: string;
    name: string;
    brand: string | null;
    category: string;
    description: string | null;
    has_photos: number;
    matched: number;
  }>`
    WITH t AS MATERIALIZED (
      SELECT p.id, p.name, p.brand, p.category, p.description, ${searchedText()} AS text,
        EXISTS (SELECT 1 FROM product_images i
          WHERE i.product_id = p.id AND i.tenant_id = p.tenant_id) AS has_photos
      FROM products p
      WHERE p.tenant_id = ${tenantId} AND p.status = 'active'
    )
    SELECT id, name, brand, category, description, has_photos, ${matched} AS matched
    FROM t ORDER BY matched DESC, name LIMIT ${limit}
  `.execute(db);

  const best = rows[0]?.matched ?? 0;
  const isMiss = best === 0 && query.trim() !== "";
  return {
    matchesAll: best === words.length && !isMiss,
    products: isMiss ? [] : rows.filter((row) => row.matched === best),
  };
}
