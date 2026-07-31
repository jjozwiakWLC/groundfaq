-- EN-only product: new agents default to English; existing agents drop Polish.
ALTER TABLE "agents" ALTER COLUMN "languages" SET DEFAULT ARRAY['en']::text[];
UPDATE "agents" SET "languages" = ARRAY['en']::text[] WHERE "languages" IS NULL OR "languages" @> ARRAY['pl']::text[] OR cardinality("languages") = 0;
