-- Create BrandNewsViews table for tracking views
CREATE TABLE IF NOT EXISTS "BrandNewsViews" (
  "id" SERIAL PRIMARY KEY,
  "newsId" INTEGER NOT NULL REFERENCES "BrandNews"("id") ON DELETE CASCADE,
  "userId" INTEGER REFERENCES "Users"("id") ON DELETE SET NULL,
  "ipAddress" VARCHAR(45),
  "viewedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create index for efficient lookups
CREATE INDEX IF NOT EXISTS "brand_news_views_lookup_idx" ON "BrandNewsViews" ("newsId", "userId", "ipAddress", "viewedAt");
