-- The photo, voice note, video or document a customer's message carried. The
-- message's own row keeps the words that stand for it ("[Foto] caption").
CREATE TABLE message_attachments (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    message_id TEXT NOT NULL UNIQUE REFERENCES messages(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK(kind IN ('image', 'audio', 'video', 'document')),
    -- Meta's id for the file. Meta forgets it after 7 days.
    provider_media_id TEXT NOT NULL,
    file_name TEXT,
    content_type TEXT,
    byte_size INTEGER,
    -- Null until the bytes are in the FILES bucket.
    storage_key TEXT,
    created_at INTEGER NOT NULL DEFAULT (unixepoch('now', 'subsec') * 1000)
);

CREATE INDEX idx_message_attachments_tenant ON message_attachments(tenant_id);
