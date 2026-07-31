ALTER TABLE "agents" ADD COLUMN "citation_mode" text DEFAULT 'inline_collapsed' NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "display_name" text;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "logo_url" text;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "widget_position" text DEFAULT 'bottom-right' NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "header_subtitle" text;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "welcome_message" text;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "lead_form_enabled" boolean DEFAULT true NOT NULL;