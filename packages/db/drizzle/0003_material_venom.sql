ALTER TABLE "agents" ADD COLUMN "small_talk_enabled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "suggested_questions" text[] DEFAULT '{}' NOT NULL;