-- The assistant runs on the platform's own model, and a plan says how many
-- replies a business gets each month. packages/types/src/plans.ts has the
-- numbers.
ALTER TABLE tenants ADD COLUMN plan TEXT NOT NULL DEFAULT 'emprende'
    CHECK(plan IN ('emprende', 'crece', 'escala'));

-- What the assistant did for a business on one UTC day, the day Cloudflare
-- counts its free allowance by. `llm_calls` is a log of what was asked and may
-- be pruned; these are the counts a limit reads.
CREATE TABLE ai_usage (
    tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    -- YYYY-MM-DD
    day TEXT NOT NULL,
    -- Turns answered for customers, and turns answered in the simulator.
    replies INTEGER NOT NULL DEFAULT 0,
    trials INTEGER NOT NULL DEFAULT 0,
    -- What Cloudflare bills for the model calls, failed turns included.
    neurons REAL NOT NULL DEFAULT 0,
    PRIMARY KEY (tenant_id, day)
);

CREATE INDEX idx_ai_usage_day ON ai_usage(day);

ALTER TABLE llm_calls ADD COLUMN neurons REAL;

-- No business picks a model or brings a key any more. Keys already stored in
-- tenant_secrets stay there unread.
ALTER TABLE assistant_settings DROP COLUMN model;
ALTER TABLE assistant_drafts DROP COLUMN model;
UPDATE conversations SET handover_reason = 'turn_failed'
    WHERE handover_reason = 'no_openai_key';
