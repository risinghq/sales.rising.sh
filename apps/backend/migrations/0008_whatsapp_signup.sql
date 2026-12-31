-- How the number was connected. A number connected by the business itself
-- through Meta's signup is signed by the platform's Meta app; one a platform
-- operator registered carries its own app's secret.
ALTER TABLE channel_accounts ADD COLUMN connection TEXT NOT NULL DEFAULT 'manual'
  CHECK (connection IN ('manual', 'signup'));
