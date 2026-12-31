-- What a customer wanted and could not buy: one row per customer and item.
CREATE TABLE product_requests (
    tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    channel_account_id TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    -- The variant's id, or the words in one spelling, so that requests for the
    -- same thing share it.
    item_key TEXT NOT NULL,
    -- The item in the assistant's words, such as "zapatilla blanca talla 38".
    wanted TEXT NOT NULL,
    -- Null when the business does not sell it.
    variant_id TEXT REFERENCES product_variants(id) ON DELETE SET NULL,
    asked_at INTEGER NOT NULL,
    PRIMARY KEY (tenant_id, item_key, channel_account_id, phone_number),
    FOREIGN KEY (channel_account_id, tenant_id)
        REFERENCES channel_accounts(id, tenant_id) ON DELETE CASCADE,
    FOREIGN KEY (tenant_id, channel_account_id, phone_number)
        REFERENCES conversations(tenant_id, channel_account_id, phone_number) ON DELETE CASCADE
);

CREATE INDEX idx_product_requests_asked ON product_requests(tenant_id, asked_at DESC);
CREATE INDEX idx_product_requests_conversation
    ON product_requests(tenant_id, channel_account_id, phone_number);
CREATE INDEX idx_product_requests_variant ON product_requests(variant_id);
