-- Add likedBy column to BrandNews table for tracking user likes
ALTER TABLE "BrandNews" ADD COLUMN IF NOT EXISTS "likedBy" JSON DEFAULT '[]';
