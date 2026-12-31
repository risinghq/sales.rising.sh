-- What a business takes off its prices. `units` is how many units of the
-- covered products the rule needs, and each kind reads one more column:
--   percent    `percent` off every unit, from `units` units on.
--   bundle     each `units` units cost `price_cents`.
--   take_pay   of each `units` units the customer pays `pay_units`.
CREATE TABLE promotions (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK(kind IN ('percent', 'bundle', 'take_pay')),
    units INTEGER NOT NULL CHECK(units >= 1),
    percent INTEGER,
    price_cents INTEGER,
    pay_units INTEGER,
    -- Set apart from its products: a promotion whose last product is deleted
    -- covers nothing, not the whole catalog.
    covers_all INTEGER NOT NULL CHECK(covers_all IN (0, 1)),
    -- Lima calendar dates, YYYY-MM-DD, both included. Null leaves that end open.
    starts_on TEXT,
    ends_on TEXT,
    is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0, 1)),
    created_at INTEGER NOT NULL DEFAULT (unixepoch('now', 'subsec') * 1000),
    UNIQUE(id, tenant_id),
    CHECK(starts_on IS NULL OR ends_on IS NULL OR starts_on <= ends_on),
    CHECK(CASE kind
        WHEN 'percent' THEN percent BETWEEN 1 AND 99
            AND price_cents IS NULL AND pay_units IS NULL
        WHEN 'bundle' THEN units >= 2 AND price_cents >= 1
            AND percent IS NULL AND pay_units IS NULL
        ELSE pay_units >= 1 AND pay_units < units
            AND percent IS NULL AND price_cents IS NULL
    END IS TRUE)
);

CREATE INDEX idx_promotions_tenant ON promotions(tenant_id);

CREATE TABLE promotion_products (
    tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    promotion_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    PRIMARY KEY (promotion_id, product_id),
    FOREIGN KEY (promotion_id, tenant_id)
        REFERENCES promotions(id, tenant_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id, tenant_id)
        REFERENCES products(id, tenant_id) ON DELETE CASCADE
);

CREATE INDEX idx_promotion_products_product
    ON promotion_products(product_id, tenant_id);

-- What a promotion took off the line, and the promotion as it read that day.
-- `orders.subtotal_cents` is the sum of the lines after their discounts.
ALTER TABLE order_lines ADD COLUMN discount_cents INTEGER NOT NULL DEFAULT 0
    CHECK(discount_cents >= 0 AND discount_cents <= unit_price_cents * quantity);
ALTER TABLE order_lines ADD COLUMN promotion TEXT;
