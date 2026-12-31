-- Changes to the assistant that customers do not get yet. A business has a row
-- only while its draft differs from what is published in assistant_settings.
CREATE TABLE assistant_drafts (
    tenant_id TEXT PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
    instructions TEXT NOT NULL,
    faq TEXT NOT NULL,
    policies TEXT NOT NULL,
    model TEXT NOT NULL,
    stock_location_id TEXT REFERENCES stock_locations(id) ON DELETE SET NULL,
    updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
    updated_at INTEGER NOT NULL
);
