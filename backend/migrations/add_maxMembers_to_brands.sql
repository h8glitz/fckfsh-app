-- Add maxMembers column to Brands table
-- Created: 2025-10-08

ALTER TABLE "Brands" 
ADD COLUMN IF NOT EXISTS "maxMembers" INTEGER DEFAULT 10;

-- Add comment
COMMENT ON COLUMN "Brands"."maxMembers" IS 'Maximum number of members allowed in the brand';

