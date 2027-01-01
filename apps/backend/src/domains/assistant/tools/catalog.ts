import {
  covers,
  describeRule,
  type Promotion,
  type StockRow,
} from "@vendeya/types";
import { db } from "../../../db/index.ts";
import { ProductImageService } from "../../catalog/images.ts";
import { ProductRequests } from "../../catalog/requests.ts";
import { searchActiveProducts } from "../../catalog/search.ts";
import {
  DeliveryZoneService,
  PaymentMethodService,
} from "../../orders/index.ts";
import { TAYPI_ASSISTANT_METHOD } from "../../payments/charges.ts";
import { taypiKeys } from "../../payments/taypi.ts";
import { PromotionService } from "../../promotions/index.ts";
import { StockService } from "../../stock/index.ts";
import { optionalText, soles, text } from "./args.ts";
import { answer, type Tool, type ToolContext } from "./types.ts";

/** Most products one search returns, so a broad query stays a short reply. */
const SEARCH_LIMIT = 8;
/** Said when no product has every word of a search. */
const CLOSEST =
  "No product matches every word. These are the closest: check that one is " +
  "what the customer wants before you offer it.";
/** Most photos one call sends to the customer. */
const PHOTO_LIMIT = 3;
/** Most characters kept of an item a customer could not buy. */
const WANTED_LENGTH = 80;

/**
 * The location the assistant sells from: the one its settings name, or the
 * business's only one. Undefined when the business has several and named
 * none; stock is then summed over all of them and an order cannot be taken.
 */
export async function assistantLocation(
  ctx: ToolContext,
): Promise<string | undefined> {
  if (ctx.stockLocationId) return ctx.stockLocationId;
  return (await StockService.defaultLocation(ctx.tenantId))?.id;
}

async function stockFor(
  ctx: ToolContext,
  productIds: string[],
): Promise<StockRow[]> {
  const location = await assistantLocation(ctx);
  const rows = await StockService.levels(ctx.tenantId, location, productIds);
  return rows.filter((r) => r.is_active);
}

/** The promotions that reach a product, as the shop says them. */
function promotionsOf(
  promotions: Promotion[],
  productId: string,
): { promotions?: string[] } {
  const reaching = promotions.filter((p) => covers(p, productId));
  return reaching.length > 0 ? { promotions: reaching.map(describeRule) } : {};
}

const searchProducts: Tool = {
  name: "search_products",
  description:
    "Search the catalog by words in the product's name, brand, model, " +
    "category, description or variants. Accents and plurals do not matter. " +
    "Pass null to list products. Returns at most " +
    `${SEARCH_LIMIT} products for sale, each with its lowest price before ` +
    "promotions, the promotions it has, whether any unit is available and " +
    "whether it has photos.",
  parameters: {
    type: "object",
    properties: { query: { type: ["string", "null"] } },
    required: ["query"],
    additionalProperties: false,
  },
  run: async (ctx, args) => {
    // Products are filtered to those with a variant for sale after the read,
    // so the read takes more than it returns.
    const { products, matchesAll } = await searchActiveProducts(
      ctx.tenantId,
      optionalText(args, "query") ?? "",
      SEARCH_LIMIT * 3,
    );
    const [stock, promotions] = await Promise.all([
      stockFor(
        ctx,
        products.map((p) => p.id),
      ),
      PromotionService.active(ctx.tenantId, Date.now()),
    ]);
    const found = products.flatMap((p) => {
      const variants = stock.filter((s) => s.product_id === p.id);
      if (variants.length === 0) return [];
      return [
        {
          product_id: p.id,
          name: p.name,
          brand: p.brand,
          category: p.category,
          description: p.description?.slice(0, 300) ?? null,
          price_from: soles(Math.min(...variants.map((v) => v.price_cents))),
          available: variants.some((v) => v.available > 0),
          has_photos: p.has_photos === 1,
          ...promotionsOf(promotions, p.id),
        },
      ];
    });
    return answer({
      products: found.slice(0, SEARCH_LIMIT),
      ...(found.length > 0 && !matchesAll && { note: CLOSEST }),
    });
  },
};

const getProduct: Tool = {
  name: "get_product",
  description:
    "Read one product: its description, its promotions, how many photos it " +
    "has, and each " +
    "variant for sale with its id, name, price, the units available now and " +
    "whether it has photos of its own.",
  parameters: {
    type: "object",
    properties: { product_id: { type: "string" } },
    required: ["product_id"],
    additionalProperties: false,
  },
  run: async (ctx, args) => {
    const id = text(args, "product_id");
    const product = await db
      .selectFrom("products")
      .select(["id", "name", "brand", "model", "category", "description"])
      .where("tenant_id", "=", ctx.tenantId)
      .where("id", "=", id)
      .where("status", "=", "active")
      .executeTakeFirst();
    if (!product) return answer({ error: "product not found" });
    const [stock, photos, promotions] = await Promise.all([
      stockFor(ctx, [id]),
      ProductImageService.list(ctx.tenantId, id),
      PromotionService.active(ctx.tenantId, Date.now()),
    ]);
    return answer({
      ...product,
      ...promotionsOf(promotions, id),
      photos: photos.length,
      variants: stock.map((v) => ({
        variant_id: v.variant_id,
        name: v.variant_name,
        sku: v.sku,
        price: soles(v.price_cents),
        available: Math.max(0, v.available),
        own_photos: photos.some((p) => p.variant_ids.includes(v.variant_id)),
      })),
    });
  },
};

const sendProductPhotos: Tool = {
  name: "send_product_photos",
  description:
    `Send the customer up to ${PHOTO_LIMIT} photos of a product, after your ` +
    "reply. Pass variant_id when the customer asks about one variant: its own " +
    "photos go first, then those of the whole product, and never photos of " +
    "other variants. Pass null for photos of the product as a whole.",
  parameters: {
    type: "object",
    properties: {
      product_id: { type: "string" },
      variant_id: { type: ["string", "null"] },
    },
    required: ["product_id", "variant_id"],
    additionalProperties: false,
  },
  run: async (ctx, args) => {
    const id = text(args, "product_id");
    const variantId = optionalText(args, "variant_id") ?? undefined;
    const product = await db
      .selectFrom("products")
      .select("name")
      .where("tenant_id", "=", ctx.tenantId)
      .where("id", "=", id)
      .where("status", "=", "active")
      .executeTakeFirst();
    if (!product) return answer({ error: "product not found" });
    const storageKeys = await ProductImageService.storageKeys(
      ctx.tenantId,
      id,
      PHOTO_LIMIT,
      variantId,
    );
    if (storageKeys.length === 0)
      return answer({ error: "the product has no photos" });
    return answer({ photos_sent: storageKeys.length }, [
      {
        kind: "send_photos",
        productId: id,
        productName: product.name,
        storageKeys,
      },
    ]);
  },
};

const noteMissingProduct: Tool = {
  name: "note_missing_product",
  description:
    "Record that the customer wants something they cannot buy: the catalog " +
    "does not have it, or the variant they want has no units. Search with " +
    "other words first. Call it once per item, then offer what you do have. " +
    "It does not reserve or order anything, so promise no date.",
  parameters: {
    type: "object",
    properties: {
      wanted: {
        type: "string",
        description:
          "The item in a few Spanish words, singular, with the colour or size " +
          'that matters, such as "zapatilla blanca talla 38".',
      },
      variant_id: {
        type: ["string", "null"],
        description: "The variant without units. Null when it is not sold.",
      },
    },
    required: ["wanted", "variant_id"],
    additionalProperties: false,
  },
  run: async (ctx, args) => {
    const wanted = text(args, "wanted").slice(0, WANTED_LENGTH);
    const variantId = optionalText(args, "variant_id");

    if (variantId) {
      const variant = await db
        .selectFrom("product_variants")
        .select("id")
        .where("tenant_id", "=", ctx.tenantId)
        .where("id", "=", variantId)
        .executeTakeFirst();
      if (!variant) return answer({ error: "variant not found" });
    }

    if (!ctx.simulated) {
      await ProductRequests.note(
        {
          tenantId: ctx.tenantId,
          channelAccountId: ctx.channelAccountId,
          phoneNumber: ctx.phone,
        },
        { wanted, variantId },
      );
    }
    return answer({ noted: true });
  },
};

/** Most products named for one promotion. */
const PROMOTED_LIMIT = 12;

const listPromotions: Tool = {
  name: "list_promotions",
  description:
    "The promotions running today and the products each one covers. Units of " +
    "different covered products add up. Call it when the customer asks for " +
    "offers or discounts.",
  parameters: {
    type: "object",
    properties: {},
    required: [],
    additionalProperties: false,
  },
  run: async (ctx) => {
    const [promotions, products] = await Promise.all([
      PromotionService.active(ctx.tenantId, Date.now()),
      db
        .selectFrom("products")
        .select(["id", "name"])
        .where("tenant_id", "=", ctx.tenantId)
        .where("status", "=", "active")
        .orderBy("name")
        .execute(),
    ]);

    return answer({
      promotions: promotions.map((p) => {
        const covered = products.filter((product) => covers(p, product.id));
        return {
          promotion: describeRule(p),
          products: p.covers_all
            ? "all"
            : covered.slice(0, PROMOTED_LIMIT).map((product) => product.name),
          ...(!p.covers_all && { product_count: covered.length }),
          last_day: p.ends_on,
        };
      }),
    });
  },
};

const listDeliveryZones: Tool = {
  name: "list_delivery_zones",
  description:
    "The zones the business delivers to and the fee of each. An address " +
    "outside them is a pickup or a question for staff.",
  parameters: {
    type: "object",
    properties: {},
    required: [],
    additionalProperties: false,
  },
  run: async (ctx) => {
    const zones = await DeliveryZoneService.list(ctx.tenantId);
    return answer({
      zones: zones
        .filter((z) => z.is_active)
        .map((z) => ({ zone_id: z.id, name: z.name, fee: soles(z.fee_cents) })),
    });
  },
};

const listPaymentMethods: Tool = {
  name: "list_payment_methods",
  description:
    "The ways the business takes payment, each with what to tell the customer.",
  parameters: {
    type: "object",
    properties: {},
    required: [],
    additionalProperties: false,
  },
  run: async (ctx) => {
    const methods = await PaymentMethodService.list(ctx.tenantId);
    const offered = methods
      .filter((m) => m.is_active)
      .map((m) => ({
        payment_method_id: m.id,
        name: m.name,
        instructions: m.instructions,
      }));
    if (await taypiKeys(ctx.tenantId)) {
      offered.unshift({
        payment_method_id: TAYPI_ASSISTANT_METHOD.id,
        name: TAYPI_ASSISTANT_METHOD.name,
        instructions: TAYPI_ASSISTANT_METHOD.instructions,
      });
    }
    return answer({ payment_methods: offered });
  },
};

export const catalogTools = [
  searchProducts,
  getProduct,
  sendProductPhotos,
  noteMissingProduct,
  listPromotions,
  listDeliveryZones,
  listPaymentMethods,
];
