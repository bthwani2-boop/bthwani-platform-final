import { Migration } from '@mikro-orm/migrations';

export class Migration20241202300000 extends Migration {

  async up(): Promise<void> {
    // Create enum types for captain tiers system
    this.addSql(`create type "captain_tier" as enum('silver', 'gold');`);
    this.addSql(`create type "captain_tier_change_reason" as enum('performance_upgrade', 'performance_downgrade', 'initial_assignment', 'manual_override');`);
    this.addSql(`create type "performance_period" as enum('daily', 'weekly', 'monthly', 'quarterly');`);
    this.addSql(`create type "rating_type" as enum('delivery_rating', 'service_rating', 'overall_rating');`);
    this.addSql(`create type "achievement_type" as enum('perfect_delivery', 'high_rating_streak', 'fast_delivery', 'customer_satisfaction', 'loyalty_milestone', 'monthly_champion', 'weekly_top_performer', 'no_violations_streak');`);
    this.addSql(`create type "badge_type" as enum('bronze', 'silver', 'gold', 'platinum', 'diamond');`);

    // Create captain_tiers table
    this.addSql(`
      create table "captain_tiers" (
        "id" uuid not null default uuid_generate_v4(),
        "captain_id" uuid not null,
        "tier" "captain_tier" not null,
        "current_rating" decimal(3,2) not null default 0,
        "completed_orders_30d" integer not null default 0,
        "acceptance_rate_30d" decimal(5,2) not null default 0,
        "on_time_delivery_rate_30d" decimal(5,2) not null default 0,
        "violations_count_30d" integer not null default 0,
        "is_active" boolean not null default true,
        "tier_updated_at" timestamptz not null,
        "last_change_reason" "captain_tier_change_reason" not null,
        "change_notes" text null,
        "performance_metrics" jsonb null,
        "tier_requirements_check" jsonb null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        constraint "captain_tiers_pkey" primary key ("id")
      );
    `);

    this.addSql(`create unique index "captain_tiers_captain_id_active_idx" on "captain_tiers" ("captain_id") where ("is_active" = true);`);
    this.addSql(`create index "captain_tiers_tier_idx" on "captain_tiers" ("tier");`);
    this.addSql(`create index "captain_tiers_tier_updated_at_idx" on "captain_tiers" ("tier_updated_at");`);

    // Create captain_performance_history table
    this.addSql(`
      create table "captain_performance_history" (
        "id" uuid not null default uuid_generate_v4(),
        "captain_id" uuid not null,
        "period" "performance_period" not null,
        "period_start_date" date not null,
        "period_end_date" date not null,
        "total_orders" integer not null default 0,
        "completed_orders" integer not null default 0,
        "cancelled_orders" integer not null default 0,
        "accepted_orders" integer not null default 0,
        "total_ratings" integer not null default 0,
        "average_rating" decimal(3,2) not null default 0,
        "low_ratings_count" integer not null default 0,
        "high_ratings_count" integer not null default 0,
        "acceptance_rate" decimal(5,2) not null default 0,
        "completion_rate" decimal(5,2) not null default 0,
        "on_time_delivery_rate" decimal(5,2) not null default 0,
        "violations_count" integer not null default 0,
        "customer_complaints" integer not null default 0,
        "average_delivery_time_minutes" integer not null default 0,
        "total_distance_km" decimal(8,2) not null default 0,
        "average_distance_per_order" decimal(8,2) not null default 0,
        "total_cod_amount" decimal(10,2) not null default 0,
        "cod_transactions_count" integer not null default 0,
        "performance_score_breakdown" jsonb null,
        "tier_at_period_end" varchar(20) null,
        "achievements" jsonb null,
        "notes" text null,
        "created_at" timestamptz not null default now(),
        constraint "captain_performance_history_pkey" primary key ("id")
      );
    `);

    this.addSql(`create index "captain_performance_history_captain_id_idx" on "captain_performance_history" ("captain_id");`);
    this.addSql(`create index "captain_performance_history_period_idx" on "captain_performance_history" ("period");`);
    this.addSql(`create index "captain_performance_history_period_dates_idx" on "captain_performance_history" ("period_start_date", "period_end_date");`);

    // Create captain_ratings table
    this.addSql(`
      create table "captain_ratings" (
        "id" uuid not null default uuid_generate_v4(),
        "captain_id" uuid not null,
        "order_id" uuid not null,
        "customer_id" uuid not null,
        "rating_type" "rating_type" not null default 'overall_rating',
        "rating" integer not null,
        "comment" text null,
        "rating_details" jsonb null,
        "is_public" boolean not null default true,
        "requires_followup" boolean not null default false,
        "followup_notes" text null,
        "reviewed_by_user_id" uuid null,
        "reviewed_at" timestamptz null,
        "metadata" jsonb null,
        "created_at" timestamptz not null default now(),
        constraint "captain_ratings_pkey" primary key ("id"),
        constraint "captain_ratings_rating_check" check ("rating" >= 1 AND "rating" <= 5)
      );
    `);

    this.addSql(`create index "captain_ratings_captain_id_idx" on "captain_ratings" ("captain_id");`);
    this.addSql(`create index "captain_ratings_order_id_idx" on "captain_ratings" ("order_id");`);
    this.addSql(`create index "captain_ratings_customer_id_idx" on "captain_ratings" ("customer_id");`);
    this.addSql(`create index "captain_ratings_rating_idx" on "captain_ratings" ("rating");`);
    this.addSql(`create index "captain_ratings_created_at_idx" on "captain_ratings" ("created_at");`);
    this.addSql(`create unique index "captain_ratings_order_id_unique_idx" on "captain_ratings" ("order_id");`);

    // Create captain_gamification table
    this.addSql(`
      create table "captain_gamification" (
        "id" uuid not null default uuid_generate_v4(),
        "captain_id" uuid not null,
        "total_points" integer not null default 0,
        "current_streak" integer not null default 0,
        "longest_streak" integer not null default 0,
        "completed_orders_count" integer not null default 0,
        "perfect_deliveries_count" integer not null default 0,
        "high_ratings_count" integer not null default 0,
        "fast_deliveries_count" integer not null default 0,
        "achievements" jsonb not null default '[]'::jsonb,
        "badges" jsonb not null default '[]'::jsonb,
        "milestones" jsonb not null default '{}'::jsonb,
        "last_activity_at" timestamptz not null,
        "streak_reset_at" timestamptz null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        constraint "captain_gamification_pkey" primary key ("id")
      );
    `);

    this.addSql(`create unique index "captain_gamification_captain_id_unique_idx" on "captain_gamification" ("captain_id");`);
    this.addSql(`create index "captain_gamification_total_points_idx" on "captain_gamification" ("total_points");`);
    this.addSql(`create index "captain_gamification_last_activity_at_idx" on "captain_gamification" ("last_activity_at");`);
  }

  async down(): Promise<void> {
    // Drop tables in reverse order
    this.addSql(`drop table if exists "captain_gamification";`);
    this.addSql(`drop table if exists "captain_ratings";`);
    this.addSql(`drop table if exists "captain_performance_history";`);
    this.addSql(`drop table if exists "captain_tiers";`);

    // Drop enum types
    this.addSql(`drop type if exists "badge_type";`);
    this.addSql(`drop type if exists "achievement_type";`);
    this.addSql(`drop type if exists "rating_type";`);
    this.addSql(`drop type if exists "performance_period";`);
    this.addSql(`drop type if exists "captain_tier_change_reason";`);
    this.addSql(`drop type if exists "captain_tier";`);
  }

}
