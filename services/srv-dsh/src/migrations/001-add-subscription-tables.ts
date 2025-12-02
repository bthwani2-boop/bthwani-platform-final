import { Migration } from '@mikro-orm/migrations';

export class Migration20241202100000 extends Migration {

  async up(): Promise<void> {
    // Create enum types
    this.addSql(`create type "subscription_tier" as enum('basic', 'pro', 'family');`);
    this.addSql(`create type "subscription_status" as enum('active', 'expired', 'cancelled', 'trial', 'grace_period');`);
    this.addSql(`create type "subscription_source" as enum('manual', 'promo', 'paid', 'family_member');`);
    this.addSql(`create type "family_subscription_status" as enum('active', 'expired', 'cancelled', 'trial', 'grace_period');`);
    this.addSql(`create type "family_points_mode" as enum('shared', 'individual', 'mixed');`);
    this.addSql(`create type "family_member_role" as enum('owner', 'admin', 'member');`);
    this.addSql(`create type "family_member_status" as enum('active', 'inactive', 'pending', 'removed');`);
    this.addSql(`create type "reward_transaction_type" as enum('earned', 'redeemed', 'expired', 'bonus', 'adjustment', 'transfer');`);
    this.addSql(`create type "reward_transaction_source" as enum('order_completion', 'subscription_upgrade', 'family_creation', 'promotion', 'referral', 'manual_adjustment', 'expiry');`);

    // Create user_subscriptions table
    this.addSql(`
      create table "user_subscriptions" (
        "id" uuid not null default uuid_generate_v4(),
        "user_id" uuid not null,
        "tier" "subscription_tier" not null default 'basic',
        "status" "subscription_status" not null default 'active',
        "source" "subscription_source" not null default 'manual',
        "family_id" uuid null,
        "started_at" timestamptz null,
        "expires_at" timestamptz null,
        "trial_ends_at" timestamptz null,
        "grace_period_ends_at" timestamptz null,
        "auto_renew" boolean not null default false,
        "metadata" jsonb null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        constraint "user_subscriptions_pkey" primary key ("id")
      );
    `);

    this.addSql(`create index "user_subscriptions_user_id_index" on "user_subscriptions" ("user_id");`);
    this.addSql(`create index "user_subscriptions_family_id_index" on "user_subscriptions" ("family_id");`);
    this.addSql(`alter table "user_subscriptions" add constraint "user_subscriptions_tier_check" check ("tier" in ('basic', 'pro', 'family'));`);
    this.addSql(`alter table "user_subscriptions" add constraint "user_subscriptions_status_check" check ("status" in ('active', 'expired', 'cancelled', 'trial', 'grace_period'));`);
    this.addSql(`alter table "user_subscriptions" add constraint "user_subscriptions_source_check" check ("source" in ('manual', 'promo', 'paid', 'family_member'));`);

    // Create family_accounts table
    this.addSql(`
      create table "family_accounts" (
        "id" uuid not null default uuid_generate_v4(),
        "family_name" varchar(100) not null,
        "owner_user_id" uuid not null,
        "subscription_status" "family_subscription_status" not null default 'active',
        "subscription_started_at" timestamptz null,
        "subscription_expires_at" timestamptz null,
        "trial_ends_at" timestamptz null,
        "grace_period_ends_at" timestamptz null,
        "max_members" integer not null default 10,
        "current_members" integer not null default 1,
        "points_balance" integer not null default 0,
        "monthly_discount_used" decimal(10,2) not null default 0,
        "points_mode" "family_points_mode" not null default 'shared',
        "auto_renew" boolean not null default false,
        "settings" jsonb null,
        "metadata" jsonb null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        constraint "family_accounts_pkey" primary key ("id")
      );
    `);

    this.addSql(`create index "family_accounts_owner_user_id_index" on "family_accounts" ("owner_user_id");`);
    this.addSql(`alter table "family_accounts" add constraint "family_accounts_subscription_status_check" check ("subscription_status" in ('active', 'expired', 'cancelled', 'trial', 'grace_period'));`);
    this.addSql(`alter table "family_accounts" add constraint "family_accounts_points_mode_check" check ("points_mode" in ('shared', 'individual', 'mixed'));`);

    // Create family_members table
    this.addSql(`
      create table "family_members" (
        "id" uuid not null default uuid_generate_v4(),
        "family_id" uuid not null,
        "user_id" uuid not null,
        "role" "family_member_role" not null default 'member',
        "status" "family_member_status" not null default 'pending',
        "invited_at" timestamptz not null default now(),
        "joined_at" timestamptz null,
        "last_activity_at" timestamptz null,
        "invited_by_user_id" uuid null,
        "permissions" jsonb null,
        "metadata" jsonb null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        constraint "family_members_pkey" primary key ("id")
      );
    `);

    this.addSql(`create unique index "family_members_family_id_user_id_unique" on "family_members" ("family_id", "user_id");`);
    this.addSql(`create index "family_members_family_id_index" on "family_members" ("family_id");`);
    this.addSql(`create index "family_members_user_id_index" on "family_members" ("user_id");`);
    this.addSql(`alter table "family_members" add constraint "family_members_role_check" check ("role" in ('owner', 'admin', 'member'));`);
    this.addSql(`alter table "family_members" add constraint "family_members_status_check" check ("status" in ('active', 'inactive', 'pending', 'removed'));`);

    // Create user_rewards table
    this.addSql(`
      create table "user_rewards" (
        "id" uuid not null default uuid_generate_v4(),
        "user_id" uuid not null,
        "family_id" uuid null,
        "order_id" uuid null,
        "related_entity_id" uuid null,
        "transaction_type" "reward_transaction_type" not null,
        "source" "reward_transaction_source" not null,
        "points" integer not null,
        "balance_before" integer not null default 0,
        "balance_after" integer not null,
        "description" varchar(500) null,
        "expires_at" timestamptz null,
        "metadata" jsonb null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        constraint "user_rewards_pkey" primary key ("id")
      );
    `);

    this.addSql(`create index "user_rewards_user_id_index" on "user_rewards" ("user_id");`);
    this.addSql(`create index "user_rewards_family_id_index" on "user_rewards" ("family_id");`);
    this.addSql(`create index "user_rewards_order_id_index" on "user_rewards" ("order_id");`);
    this.addSql(`alter table "user_rewards" add constraint "user_rewards_transaction_type_check" check ("transaction_type" in ('earned', 'redeemed', 'expired', 'bonus', 'adjustment', 'transfer'));`);
    this.addSql(`alter table "user_rewards" add constraint "user_rewards_source_check" check ("source" in ('order_completion', 'subscription_upgrade', 'family_creation', 'promotion', 'referral', 'manual_adjustment', 'expiry'));`);

    // Add foreign key constraints
    this.addSql(`alter table "user_subscriptions" add constraint "user_subscriptions_family_id_foreign" foreign key ("family_id") references "family_accounts" ("id") on delete set null;`);

    this.addSql(`alter table "family_members" add constraint "family_members_family_id_foreign" foreign key ("family_id") references "family_accounts" ("id") on delete cascade;`);
  }

  async down(): Promise<void> {
    // Drop tables in reverse order
    this.addSql(`drop table if exists "user_rewards";`);
    this.addSql(`drop table if exists "family_members";`);
    this.addSql(`drop table if exists "family_accounts";`);
    this.addSql(`drop table if exists "user_subscriptions";`);

    // Drop enum types
    this.addSql(`drop type if exists "reward_transaction_source";`);
    this.addSql(`drop type if exists "reward_transaction_type";`);
    this.addSql(`drop type if exists "family_member_status";`);
    this.addSql(`drop type if exists "family_member_role";`);
    this.addSql(`drop type if exists "family_points_mode";`);
    this.addSql(`drop type if exists "family_subscription_status";`);
    this.addSql(`drop type if exists "subscription_source";`);
    this.addSql(`drop type if exists "subscription_status";`);
    this.addSql(`drop type if exists "subscription_tier";`);
  }

}
