import { Migration } from '@mikro-orm/migrations';

export class Migration20250120000002_CreateDshTables extends Migration {
  async up(): Promise<void> {
    // Orders table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS dsh.orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_number VARCHAR(50) UNIQUE NOT NULL,
        customer_id UUID NOT NULL REFERENCES shared.users(id),
        store_id UUID NOT NULL,
        captain_id UUID REFERENCES shared.users(id),
        partner_id UUID REFERENCES shared.users(id),

        -- Order details
        items JSONB NOT NULL,
        pricing JSONB NOT NULL,
        delivery_address JSONB NOT NULL,
        delivery_slot JSONB,

        -- Status and tracking
        status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'preparing', 'ready', 'assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled', 'disputed')),
        payment_status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'authorized', 'captured', 'failed', 'refunded')),
        payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN ('wallet', 'cash', 'card', 'cod')),

        -- Financial tracking
        subtotal BIGINT NOT NULL DEFAULT 0, -- Amount in smallest currency unit (fils for YER)
        delivery_fee BIGINT NOT NULL DEFAULT 0,
        tax_amount BIGINT NOT NULL DEFAULT 0,
        discount_amount BIGINT NOT NULL DEFAULT 0,
        total_amount BIGINT NOT NULL DEFAULT 0,

        -- Additional info
        notes TEXT,
        special_instructions TEXT,
        estimated_delivery_time TIMESTAMPTZ,
        actual_delivery_time TIMESTAMPTZ,

        -- Idempotency
        idempotency_key UUID UNIQUE,

        -- Timestamps
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        cancelled_at TIMESTAMPTZ,
        delivered_at TIMESTAMPTZ
      );

      CREATE INDEX IF NOT EXISTS idx_dsh_orders_order_number ON dsh.orders(order_number);
      CREATE INDEX IF NOT EXISTS idx_dsh_orders_customer_id ON dsh.orders(customer_id);
      CREATE INDEX IF NOT EXISTS idx_dsh_orders_store_id ON dsh.orders(store_id);
      CREATE INDEX IF NOT EXISTS idx_dsh_orders_captain_id ON dsh.orders(captain_id);
      CREATE INDEX IF NOT EXISTS idx_dsh_orders_partner_id ON dsh.orders(partner_id);
      CREATE INDEX IF NOT EXISTS idx_dsh_orders_status ON dsh.orders(status);
      CREATE INDEX IF NOT EXISTS idx_dsh_orders_payment_status ON dsh.orders(payment_status);
      CREATE INDEX IF NOT EXISTS idx_dsh_orders_created_at ON dsh.orders(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_dsh_orders_idempotency_key ON dsh.orders(idempotency_key);
    `);

    // Deliveries table (separate from orders for tracking)
    this.addSql(`
      CREATE TABLE IF NOT EXISTS dsh.deliveries (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL REFERENCES dsh.orders(id) ON DELETE CASCADE,
        captain_id UUID REFERENCES shared.users(id),

        -- Delivery details
        pickup_address JSONB NOT NULL,
        delivery_address JSONB NOT NULL,
        estimated_distance_km DECIMAL(10,2),
        actual_distance_km DECIMAL(10,2),

        -- Status tracking
        status VARCHAR(50) NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'picked_up', 'in_transit', 'delivered', 'failed', 'cancelled')),
        pickup_time TIMESTAMPTZ,
        delivery_time TIMESTAMPTZ,

        -- GPS tracking
        current_location JSONB,
        route_coordinates JSONB,

        -- Performance metrics
        estimated_duration_minutes INTEGER,
        actual_duration_minutes INTEGER,

        -- Timestamps
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE(order_id)
      );

      CREATE INDEX IF NOT EXISTS idx_dsh_deliveries_order_id ON dsh.deliveries(order_id);
      CREATE INDEX IF NOT EXISTS idx_dsh_deliveries_captain_id ON dsh.deliveries(captain_id);
      CREATE INDEX IF NOT EXISTS idx_dsh_deliveries_status ON dsh.deliveries(status);
    `);

    // Stores table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS dsh.stores (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        partner_id UUID NOT NULL REFERENCES shared.users(id),
        store_name VARCHAR(255) NOT NULL,
        store_name_ar VARCHAR(255),
        store_name_en VARCHAR(255),

        -- Location
        address JSONB NOT NULL,
        location_coordinates JSONB,

        -- Business info
        business_type VARCHAR(100) NOT NULL,
        cuisine_types TEXT[], -- Array of cuisine types
        operating_hours JSONB,

        -- Status and settings
        is_active BOOLEAN NOT NULL DEFAULT true,
        is_open BOOLEAN NOT NULL DEFAULT false,
        auto_accept_orders BOOLEAN NOT NULL DEFAULT true,

        -- Delivery settings
        delivery_radius_km DECIMAL(5,2) DEFAULT 10.00,
        minimum_order_amount BIGINT DEFAULT 0,
        delivery_fee BIGINT DEFAULT 0,

        -- Contact
        phone VARCHAR(20),
        email VARCHAR(255),

        -- Media
        logo_url VARCHAR(500),
        banner_url VARCHAR(500),
        images TEXT[],

        -- Timestamps
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_dsh_stores_partner_id ON dsh.stores(partner_id);
      CREATE INDEX IF NOT EXISTS idx_dsh_stores_business_type ON dsh.stores(business_type);
      CREATE INDEX IF NOT EXISTS idx_dsh_stores_is_active ON dsh.stores(is_active);
      CREATE INDEX IF NOT EXISTS idx_dsh_stores_is_open ON dsh.stores(is_open);
    `);

    // Products table
    this.addSql(`
      CREATE TABLE IF NOT EXISTS dsh.products (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        store_id UUID NOT NULL REFERENCES dsh.stores(id) ON DELETE CASCADE,
        product_name VARCHAR(255) NOT NULL,
        product_name_ar VARCHAR(255),
        product_name_en VARCHAR(255),

        -- Product details
        description TEXT,
        description_ar TEXT,
        description_en TEXT,

        -- Pricing
        base_price BIGINT NOT NULL, -- Price in smallest currency unit
        discounted_price BIGINT,
        currency VARCHAR(3) NOT NULL DEFAULT 'YER',

        -- Categorization
        category_id UUID,
        subcategory_id UUID,
        tags TEXT[],

        -- Inventory
        is_available BOOLEAN NOT NULL DEFAULT true,
        stock_quantity INTEGER DEFAULT -1, -- -1 means unlimited
        max_order_quantity INTEGER DEFAULT 10,

        -- Media
        images TEXT[],
        video_url VARCHAR(500),

        -- Customization options
        customization_options JSONB,

        -- Timestamps
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_dsh_products_store_id ON dsh.products(store_id);
      CREATE INDEX IF NOT EXISTS idx_dsh_products_category_id ON dsh.products(category_id);
      CREATE INDEX IF NOT EXISTS idx_dsh_products_is_available ON dsh.products(is_available);
      CREATE INDEX IF NOT EXISTS idx_dsh_products_base_price ON dsh.products(base_price);
    `);

    // Menus table (for organizing products)
    this.addSql(`
      CREATE TABLE IF NOT EXISTS dsh.menus (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        store_id UUID NOT NULL REFERENCES dsh.stores(id) ON DELETE CASCADE,
        menu_name VARCHAR(255) NOT NULL,
        menu_name_ar VARCHAR(255),
        menu_name_en VARCHAR(255),

        description TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true,
        display_order INTEGER NOT NULL DEFAULT 0,

        -- Availability
        available_from TIME,
        available_until TIME,
        available_days INTEGER[], -- Array of day numbers (0=Sunday, 1=Monday, etc.)

        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_dsh_menus_store_id ON dsh.menus(store_id);
      CREATE INDEX IF NOT EXISTS idx_dsh_menus_is_active ON dsh.menus(is_active);
      CREATE INDEX IF NOT EXISTS idx_dsh_menus_display_order ON dsh.menus(display_order);
    `);

    // Zones table (delivery zones)
    this.addSql(`
      CREATE TABLE IF NOT EXISTS dsh.zones (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        zone_name VARCHAR(255) NOT NULL,
        zone_name_ar VARCHAR(255),
        zone_name_en VARCHAR(255),

        -- Geographic boundaries
        boundaries JSONB, -- GeoJSON polygon
        center_coordinates JSONB,

        -- Service settings
        is_active BOOLEAN NOT NULL DEFAULT true,
        base_delivery_fee BIGINT NOT NULL DEFAULT 0,
        fee_per_km BIGINT DEFAULT 0,

        -- Partner assignments
        assigned_partners UUID[], -- Array of partner IDs

        -- Metadata
        color_code VARCHAR(7), -- Hex color for UI
        description TEXT,

        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_dsh_zones_is_active ON dsh.zones(is_active);
      CREATE INDEX IF NOT EXISTS idx_dsh_zones_boundaries ON dsh.zones USING GIN (boundaries);
    `);

    // Delivery Events table (tracking events)
    this.addSql(`
      CREATE TABLE IF NOT EXISTS dsh.delivery_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        delivery_id UUID NOT NULL REFERENCES dsh.deliveries(id) ON DELETE CASCADE,
        event_type VARCHAR(100) NOT NULL, -- 'pickup_started', 'picked_up', 'delivery_started', 'delivered', etc.

        -- Event details
        description TEXT,
        location JSONB,
        metadata JSONB,

        -- System info
        recorded_by UUID REFERENCES shared.users(id), -- Who recorded this event
        is_system_generated BOOLEAN NOT NULL DEFAULT true,

        -- Timestamps
        event_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_dsh_delivery_events_delivery_id ON dsh.delivery_events(delivery_id);
      CREATE INDEX IF NOT EXISTS idx_dsh_delivery_events_event_type ON dsh.delivery_events(event_type);
      CREATE INDEX IF NOT EXISTS idx_dsh_delivery_events_event_time ON dsh.delivery_events(event_time DESC);
      CREATE INDEX IF NOT EXISTS idx_dsh_delivery_events_recorded_by ON dsh.delivery_events(recorded_by);
    `);
  }

  async down(): Promise<void> {
    this.addSql(`DROP TABLE IF EXISTS dsh.delivery_events CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS dsh.zones CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS dsh.menus CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS dsh.products CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS dsh.stores CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS dsh.deliveries CASCADE;`);
    this.addSql(`DROP TABLE IF EXISTS dsh.orders CASCADE;`);
  }
}
