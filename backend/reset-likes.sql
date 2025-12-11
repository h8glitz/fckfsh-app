UPDATE "BrandNews" SET likes = 0, "likedBy" = '[]' WHERE id = 14;
SELECT id, likes, "likedBy" FROM "BrandNews" WHERE id = 14;
