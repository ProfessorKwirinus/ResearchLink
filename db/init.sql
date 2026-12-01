CREATE TABLE IF NOT EXISTS links (
    code VARCHAR(32) PRIMARY KEY,
    original_url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    clicks INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT valid_code
        CHECK (code ~ '^[A-Za-z0-9_-]{3,32}$'),

    CONSTRAINT valid_clicks
        CHECK (clicks >= 0)
);