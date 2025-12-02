import { Migration } from '@mikro-orm/migrations';

export class Migration20241202200000 extends Migration {

  async up(): Promise<void> {
    // Create enum types for partner private features
    this.addSql(`create type "partner_entry_type" as enum('receivable', 'payable', 'expense', 'income', 'note');`);
    this.addSql(`create type "partner_entry_status" as enum('open', 'partially_paid', 'closed', 'cancelled');`);
    this.addSql(`create type "partner_entry_tag" as enum('supplier', 'customer', 'employee', 'rent', 'utilities', 'salary', 'maintenance', 'other');`);
    this.addSql(`create type "inventory_transaction_type" as enum('manual_adjustment', 'purchase', 'sale', 'return', 'damage', 'expiry', 'transfer');`);
    this.addSql(`create type "sales_insight_type" as enum('top_products', 'peak_days', 'today_vs_average', 'sales_trend', 'low_stock_alert', 'expiry_alert');`);
    this.addSql(`create type "sales_insight_period" as enum('today', 'this_week', 'this_month', 'last_30_days');`);
    this.addSql(`create type "insight_notification_type" as enum('old_debts', 'low_stock', 'unusual_expense', 'sales_drop', 'expiry_warning', 'overdue_receivable');`);
    this.addSql(`create type "insight_notification_priority" as enum('low', 'medium', 'high', 'urgent');`);
    this.addSql(`create type "insight_notification_status" as enum('active', 'dismissed', 'resolved', 'expired');`);

    // Create partner_private_entries table
    this.addSql(`
      create table "partner_private_entries" (
        "id" uuid not null default uuid_generate_v4(),
        "partner_id" uuid not null,
        "store_id" uuid null,
        "type" "partner_entry_type" not null,
        "status" "partner_entry_status" not null default 'open',
        "counterparty_name" varchar(255) not null,
        "amount" decimal(12,2) null,
        "paid_amount" decimal(12,2) not null default 0,
        "description" text not null,
        "due_date" date null,
        "tags" text[] null,
        "attachment_url" varchar(500) null,
        "created_by_user_id" uuid null,
        "last_modified_by_user_id" uuid null,
        "metadata" jsonb null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        constraint "partner_private_entries_pkey" primary key ("id")
      );
    `);

    this.addSql(`create index "partner_private_entries_partner_id_index" on "partner_private_entries" ("partner_id");`);
    this.addSql(`create index "partner_private_entries_store_id_index" on "partner_private_entries" ("store_id");`);
    this.addSql(`create index "partner_private_entries_type_index" on "partner_private_entries" ("type");`);
    this.addSql(`create index "partner_private_entries_status_index" on "partner_private_entries" ("status");`);
    this.addSql(`create index "partner_private_entries_due_date_index" on "partner_private_entries" ("due_date");`);

    // Create partner_inventory table
    this.addSql(`
      create table "partner_inventory" (
        "id" uuid not null default uuid_generate_v4(),
        "partner_id" uuid not null,
        "store_id" uuid null,
        "product_name" varchar(255) not null,
        "product_sku" varchar(100) null,
        "unit" varchar(50) not null default 'قطعة',
        "current_stock" integer not null default 0,
        "reorder_level" integer not null default 10,
        "unit_cost" decimal(10,2) null,
        "selling_price" decimal(10,2) null,
        "expiry_date" date null,
        "notes" varchar(500) null,
        "is_active" boolean not null default true,
        "created_by_user_id" uuid null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        constraint "partner_inventory_pkey" primary key ("id")
      );
    `);

    this.addSql(`create index "partner_inventory_partner_id_index" on "partner_inventory" ("partner_id");`);
    this.addSql(`create index "partner_inventory_store_id_index" on "partner_inventory" ("store_id");`);
    this.addSql(`create index "partner_inventory_product_sku_index" on "partner_inventory" ("product_sku");`);
    this.addSql(`create index "partner_inventory_expiry_date_index" on "partner_inventory" ("expiry_date");`);

    // Create partner_inventory_transactions table
    this.addSql(`
      create table "partner_inventory_transactions" (
        "id" uuid not null default uuid_generate_v4(),
        "partner_id" uuid not null,
        "store_id" uuid null,
        "inventory_item_id" uuid not null,
        "transaction_type" "inventory_transaction_type" not null,
        "quantity_change" integer not null,
        "stock_before" integer not null,
        "stock_after" integer not null,
        "notes" varchar(500) null,
        "related_order_id" uuid null,
        "performed_by_user_id" uuid null,
        "counterparty_name" varchar(255) null,
        "unit_cost" decimal(10,2) null,
        "total_cost" decimal(10,2) null,
        "metadata" jsonb null,
        "created_at" timestamptz not null default now(),
        constraint "partner_inventory_transactions_pkey" primary key ("id")
      );
    `);

    this.addSql(`create index "partner_inventory_transactions_partner_id_index" on "partner_inventory_transactions" ("partner_id");`);
    this.addSql(`create index "partner_inventory_transactions_inventory_item_id_index" on "partner_inventory_transactions" ("inventory_item_id");`);
    this.addSql(`create index "partner_inventory_transactions_related_order_id_index" on "partner_inventory_transactions" ("related_order_id");`);

    // Create partner_sales_insights table
    this.addSql(`
      create table "partner_sales_insights" (
        "id" uuid not null default uuid_generate_v4(),
        "partner_id" uuid not null,
        "store_id" uuid null,
        "insight_type" "sales_insight_type" not null,
        "period" "sales_insight_period" not null,
        "title" varchar(255) not null,
        "description" text null,
        "data" jsonb not null,
        "priority" integer not null default 1,
        "is_active" boolean not null default true,
        "data_date" date not null,
        "next_refresh_at" timestamptz null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        constraint "partner_sales_insights_pkey" primary key ("id")
      );
    `);

    this.addSql(`create index "partner_sales_insights_partner_id_index" on "partner_sales_insights" ("partner_id");`);
    this.addSql(`create index "partner_sales_insights_store_id_index" on "partner_sales_insights" ("store_id");`);
    this.addSql(`create index "partner_sales_insights_type_index" on "partner_sales_insights" ("insight_type");`);
    this.addSql(`create index "partner_sales_insights_period_index" on "partner_sales_insights" ("period");`);

    // Create partner_insight_notifications table
    this.addSql(`
      create table "partner_insight_notifications" (
        "id" uuid not null default uuid_generate_v4(),
        "partner_id" uuid not null,
        "store_id" uuid null,
        "notification_type" "insight_notification_type" not null,
        "priority" "insight_notification_priority" not null default 'medium',
        "status" "insight_notification_status" not null default 'active',
        "title" varchar(255) not null,
        "message" text not null,
        "data" jsonb null,
        "related_entity_id" uuid null,
        "related_entity_type" varchar(100) null,
        "action_required_by" timestamptz null,
        "dismissed_by_user_id" uuid null,
        "dismissed_at" timestamptz null,
        "dismissal_reason" varchar(500) null,
        "expires_at" timestamptz null,
        "metadata" jsonb null,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),
        constraint "partner_insight_notifications_pkey" primary key ("id")
      );
    `);

    this.addSql(`create index "partner_insight_notifications_partner_id_index" on "partner_insight_notifications" ("partner_id");`);
    this.addSql(`create index "partner_insight_notifications_type_index" on "partner_insight_notifications" ("notification_type");`);
    this.addSql(`create index "partner_insight_notifications_status_index" on "partner_insight_notifications" ("status");`);
    this.addSql(`create index "partner_insight_notifications_related_entity_id_index" on "partner_insight_notifications" ("related_entity_id");`);
  }

  async down(): Promise<void> {
    // Drop tables in reverse order
    this.addSql(`drop table if exists "partner_insight_notifications";`);
    this.addSql(`drop table if exists "partner_sales_insights";`);
    this.addSql(`drop table if exists "partner_inventory_transactions";`);
    this.addSql(`drop table if exists "partner_inventory";`);
    this.addSql(`drop table if exists "partner_private_entries";`);

    // Drop enum types
    this.addSql(`drop type if exists "insight_notification_status";`);
    this.addSql(`drop type if exists "insight_notification_priority";`);
    this.addSql(`drop type if exists "insight_notification_type";`);
    this.addSql(`drop type if exists "sales_insight_period";`);
    this.addSql(`drop type if exists "sales_insight_type";`);
    this.addSql(`drop type if exists "inventory_transaction_type";`);
    this.addSql(`drop type if exists "partner_entry_tag";`);
    this.addSql(`drop type if exists "partner_entry_status";`);
    this.addSql(`drop type if exists "partner_entry_type";`);
  }

}
