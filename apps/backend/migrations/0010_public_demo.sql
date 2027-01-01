-- What visitors used of the demo on the public pages, by UTC day. It belongs to
-- no business, and the model it runs on is paid from the same daily allowance
-- as `ai_usage`.
CREATE TABLE demo_usage (
    -- YYYY-MM-DD
    day TEXT PRIMARY KEY,
    answers INTEGER NOT NULL DEFAULT 0,
    neurons REAL NOT NULL DEFAULT 0
);
