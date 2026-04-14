-- =================================================================
-- StockPulse Production Schema
-- PostgreSQL 15+
-- Supports: multi-tenancy, audit trail, soft deletes, full-text search
-- =================================================================

-- 0. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- fuzzy text search

-- 1. TENANTS (each customer/business is a tenant)
CREATE TABLE tenants (
    id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    slug            VARCHAR(100) UNIQUE NOT NULL,   -- subdomain: acme.stockpulse.app
    plan            VARCHAR(20) DEFAULT 'free',     -- free, starter, pro, enterprise
    currency        VARCHAR(3) DEFAULT 'GBP',
    timezone        VARCHAR(50) DEFAULT 'Europe/London',
    settings        JSONB DEFAULT '{}',
    is_active       BOOLEAN DEFAULT true,
    trial_ends_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 2. USERS
CREATE TABLE users (
    id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email           VARCHAR(255) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(255) NOT NULL,
    role            VARCHAR(20) NOT NULL DEFAULT 'STAFF',
    avatar_url      TEXT,
    last_login_at   TIMESTAMPTZ,
    is_active       BOOLEAN DEFAULT true,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(tenant_id, email)
);

CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_users_email ON users(email);

-- 3. CATEGORIES
CREATE TABLE categories (
    id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    icon            VARCHAR(10) DEFAULT '📦',
    color           VARCHAR(7) DEFAULT '#6366f1',
    sort_order      INTEGER DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(tenant_id, name)
);

CREATE INDEX idx_categories_tenant ON categories(tenant_id);

-- 4. SUPPLIERS
CREATE TABLE suppliers (
    id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name            VARCHAR(255) NOT NULL,
    contact_name    VARCHAR(255),
    email           VARCHAR(255),
    phone           VARCHAR(50),
    address         TEXT,
    notes           TEXT,
    is_active       BOOLEAN DEFAULT true,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_suppliers_tenant ON suppliers(tenant_id);

-- 5. PRODUCTS
CREATE TABLE products (
    id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name            VARCHAR(255) NOT NULL,
    sku             VARCHAR(50),
    barcode         VARCHAR(100),
    description     TEXT,
    category_id     UUID REFERENCES categories(id) ON DELETE SET NULL,
    supplier_id     UUID REFERENCES suppliers(id) ON DELETE SET NULL,
    quantity         INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    unit            VARCHAR(30) DEFAULT 'pieces',
    buy_price       DECIMAL(12,2) DEFAULT 0.00 CHECK (buy_price >= 0),
    sell_price      DECIMAL(12,2) DEFAULT 0.00 CHECK (sell_price >= 0),
    expiry_date     DATE,
    batch_number    VARCHAR(100),
    location        VARCHAR(255),
    image_url       TEXT,
    low_stock_threshold INTEGER DEFAULT 10 CHECK (low_stock_threshold >= 0),
    reorder_quantity INTEGER DEFAULT 0,
    tags            TEXT[] DEFAULT '{}',
    is_active       BOOLEAN DEFAULT true,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(tenant_id, sku)
);

CREATE INDEX idx_products_tenant ON products(tenant_id);
CREATE INDEX idx_products_sku ON products(tenant_id, sku);
CREATE INDEX idx_products_barcode ON products(tenant_id, barcode);
CREATE INDEX idx_products_expiry ON products(tenant_id, expiry_date);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_supplier ON products(supplier_id);
CREATE INDEX idx_products_search ON products USING gin (name gin_trgm_ops);

-- 6. STOCK MOVEMENTS (immutable audit trail)
CREATE TABLE stock_movements (
    id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    product_id      UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    movement_type   VARCHAR(20) NOT NULL CHECK (movement_type IN ('IN','OUT','ADJUSTMENT','EXPIRED','RETURN','DAMAGED','TRANSFER')),
    quantity         INTEGER NOT NULL CHECK (quantity > 0),
    quantity_before  INTEGER NOT NULL,
    quantity_after   INTEGER NOT NULL,
    unit_cost       DECIMAL(12,2),
    reference       VARCHAR(255),
    notes           TEXT,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_movements_tenant ON stock_movements(tenant_id);
CREATE INDEX idx_movements_product ON stock_movements(product_id);
CREATE INDEX idx_movements_date ON stock_movements(created_at);
CREATE INDEX idx_movements_type ON stock_movements(movement_type);

-- 7. BUDGET CATEGORIES
CREATE TABLE budget_categories (
    id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    monthly_limit   DECIMAL(12,2) DEFAULT 0.00,
    color           VARCHAR(7) DEFAULT '#6366f1',
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(tenant_id, name)
);

CREATE INDEX idx_budget_cats_tenant ON budget_categories(tenant_id);

-- 8. EXPENSES
CREATE TABLE expenses (
    id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    budget_category_id UUID REFERENCES budget_categories(id) ON DELETE SET NULL,
    description     VARCHAR(255) NOT NULL,
    amount          DECIMAL(12,2) NOT NULL CHECK (amount > 0),
    expense_date    DATE NOT NULL DEFAULT CURRENT_DATE,
    receipt_url     TEXT,
    notes           TEXT,
    is_recurring    BOOLEAN DEFAULT false,
    created_by      UUID REFERENCES users(id),
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_expenses_tenant ON expenses(tenant_id);
CREATE INDEX idx_expenses_date ON expenses(tenant_id, expense_date);
CREATE INDEX idx_expenses_category ON expenses(budget_category_id);

-- 9. ALERTS / NOTIFICATIONS
CREATE TABLE alerts (
    id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    alert_type      VARCHAR(30) NOT NULL,  -- EXPIRY_WARNING, LOW_STOCK, BUDGET_EXCEEDED, EXPIRED
    severity        VARCHAR(10) DEFAULT 'warning', -- info, warning, critical
    title           VARCHAR(255) NOT NULL,
    message         TEXT,
    product_id      UUID REFERENCES products(id) ON DELETE CASCADE,
    is_read         BOOLEAN DEFAULT false,
    is_dismissed    BOOLEAN DEFAULT false,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_alerts_tenant ON alerts(tenant_id);
CREATE INDEX idx_alerts_unread ON alerts(tenant_id, is_read) WHERE is_read = false;

-- 10. AUDIT LOG (who did what when)
CREATE TABLE audit_log (
    id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id         UUID REFERENCES users(id),
    action          VARCHAR(50) NOT NULL,   -- CREATE, UPDATE, DELETE, LOGIN, EXPORT
    entity_type     VARCHAR(50),            -- product, expense, user, etc.
    entity_id       UUID,
    old_values      JSONB,
    new_values      JSONB,
    ip_address      VARCHAR(45),
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_tenant ON audit_log(tenant_id);
CREATE INDEX idx_audit_date ON audit_log(created_at);
CREATE INDEX idx_audit_entity ON audit_log(entity_type, entity_id);

-- 11. AUTO-UPDATE TIMESTAMPS
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_tenants_ts BEFORE UPDATE ON tenants FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_users_ts BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_suppliers_ts BEFORE UPDATE ON suppliers FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_products_ts BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 12. VIEWS (commonly used queries as views)
CREATE OR REPLACE VIEW v_product_status AS
SELECT
    p.*,
    c.name AS category_name,
    c.icon AS category_icon,
    s.name AS supplier_name,
    CASE
        WHEN p.expiry_date IS NULL THEN 'NO_EXPIRY'
        WHEN p.expiry_date < CURRENT_DATE THEN 'EXPIRED'
        WHEN p.expiry_date <= CURRENT_DATE + INTERVAL '7 days' THEN 'CRITICAL'
        WHEN p.expiry_date <= CURRENT_DATE + INTERVAL '30 days' THEN 'WARNING'
        ELSE 'SAFE'
    END AS expiry_status,
    CASE WHEN p.expiry_date IS NOT NULL THEN (p.expiry_date - CURRENT_DATE) ELSE NULL END AS days_until_expiry,
    CASE WHEN p.buy_price > 0 THEN ROUND(((p.sell_price - p.buy_price) / p.buy_price) * 100, 1) ELSE NULL END AS margin_percent,
    (p.buy_price * p.quantity) AS stock_value,
    (p.sell_price * p.quantity) AS retail_value,
    CASE WHEN p.quantity <= p.low_stock_threshold THEN true ELSE false END AS is_low_stock
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
LEFT JOIN suppliers s ON p.supplier_id = s.id
WHERE p.is_active = true;

CREATE OR REPLACE VIEW v_monthly_budget AS
SELECT
    bc.tenant_id,
    bc.id AS category_id,
    bc.name AS category_name,
    bc.monthly_limit,
    bc.color,
    COALESCE(SUM(e.amount) FILTER (
        WHERE e.expense_date >= date_trunc('month', CURRENT_DATE)
        AND e.expense_date < date_trunc('month', CURRENT_DATE) + INTERVAL '1 month'
    ), 0) AS spent,
    bc.monthly_limit - COALESCE(SUM(e.amount) FILTER (
        WHERE e.expense_date >= date_trunc('month', CURRENT_DATE)
        AND e.expense_date < date_trunc('month', CURRENT_DATE) + INTERVAL '1 month'
    ), 0) AS remaining
FROM budget_categories bc
LEFT JOIN expenses e ON e.budget_category_id = bc.id
GROUP BY bc.id;
