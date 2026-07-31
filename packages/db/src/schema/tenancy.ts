import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const tenants = pgTable("tenants", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  /** free | starter | growth */
  plan: text("plan").notNull().default("free"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  stripeSubscriptionStatus: text("stripe_subscription_status"),
  /** Null until user finishes /onboarding wizard (or we backfill). */
  onboardingCompletedAt: timestamp("onboarding_completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    name: text("name"),
    // bcrypt hash for the Credentials provider; nullable so future OAuth-only
    // users (or an Auth.js adapter) don't require a password.
    passwordHash: text("password_hash"),
    emailVerified: timestamp("email_verified", { withTimezone: true }),
    /** SHA-256 hex of one-time password reset token. */
    passwordResetTokenHash: text("password_reset_token_hash"),
    passwordResetExpiresAt: timestamp("password_reset_expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("users_email_uidx").on(t.email)]
);

export const memberships = pgTable(
  "memberships",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // owner|admin|member
    role: text("role").notNull().default("owner"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("memberships_tenant_user_uidx").on(t.tenantId, t.userId)]
);

/** Pending email invites to join a tenant. */
export const tenantInvites = pgTable(
  "tenant_invites",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    /** admin | member */
    role: text("role").notNull().default("member"),
    tokenHash: text("token_hash").notNull(),
    invitedByUserId: uuid("invited_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("tenant_invites_token_hash_uidx").on(t.tokenHash)]
);

export const agents = pgTable(
  "agents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    primaryDomain: text("primary_domain"),
    // loose|balanced|strict|quotes_only
    strictMode: text("strict_mode").notNull().default("balanced"),
    widgetKey: text("widget_key").notNull(),
    brandColor: text("brand_color").default("#0F766E"),
    languages: text("languages").array().notNull().default(["en"]),
    /** When true, short greetings get a conversational reply instead of unknown+lead. */
    smallTalkEnabled: boolean("small_talk_enabled").notNull().default(true),
    /** Optional starter questions shown after a greeting (1–5). Empty → locale defaults. */
    suggestedQuestions: text("suggested_questions").array().notNull().default([]),
    /** off | collapsed | inline_collapsed */
    citationMode: text("citation_mode").notNull().default("inline_collapsed"),
    displayName: text("display_name"),
    logoUrl: text("logo_url"),
    /** bottom-right | bottom-left */
    widgetPosition: text("widget_position").notNull().default("bottom-right"),
    headerSubtitle: text("header_subtitle"),
    welcomeMessage: text("welcome_message"),
    leadFormEnabled: boolean("lead_form_enabled").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("agents_widget_key_uidx").on(t.widgetKey)]
);
