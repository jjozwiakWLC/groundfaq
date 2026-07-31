ALTER TABLE "tenants" ADD COLUMN IF NOT EXISTS "onboarding_completed_at" timestamp with time zone;
--> statement-breakpoint
-- Existing workspaces skip the new wizard; only fresh signups must complete it.
UPDATE "tenants" SET "onboarding_completed_at" = COALESCE("onboarding_completed_at", "created_at") WHERE "onboarding_completed_at" IS NULL;
