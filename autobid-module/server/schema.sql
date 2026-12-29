CREATE TABLE IF NOT EXISTS bid_policies (
  id BIGSERIAL PRIMARY KEY,
  organization_id TEXT NOT NULL UNIQUE,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  categories TEXT[] NOT NULL DEFAULT '{}',
  regions TEXT[] NOT NULL DEFAULT '{}',
  max_tender_value NUMERIC(18, 2),
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD', 'ZiG')),
  minimum_margin_percent NUMERIC(7, 3) NOT NULL DEFAULT 0,
  tax_rate_percent NUMERIC(7, 3),
  delivery_limit_days INTEGER,
  max_price_age_hours INTEGER NOT NULL DEFAULT 24,
  require_verified_stock BOOLEAN NOT NULL DEFAULT TRUE,
  require_company_docs BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tenders (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL,
  source_id TEXT,
  reference TEXT,
  buyer TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT,
  region TEXT,
  delivery_location TEXT,
  closing_at TIMESTAMPTZ,
  delivery_days INTEGER,
  bid_validity_days INTEGER,
  source_url TEXT,
  status TEXT NOT NULL DEFAULT 'matched',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tender_items (
  id BIGSERIAL PRIMARY KEY,
  tender_id TEXT NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  line_number INTEGER NOT NULL,
  description TEXT NOT NULL,
  specification TEXT,
  quantity NUMERIC(18, 4) NOT NULL,
  unit TEXT NOT NULL,
  UNIQUE(tender_id, line_number)
);

CREATE TABLE IF NOT EXISTS suppliers (
  id BIGSERIAL PRIMARY KEY,
  organization_id TEXT NOT NULL,
  name TEXT NOT NULL,
  town TEXT,
  branch TEXT,
  contact_method TEXT,
  source_type TEXT NOT NULL DEFAULT 'manual',
  source_url TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS price_sources (
  id BIGSERIAL PRIMARY KEY,
  organization_id TEXT NOT NULL,
  label TEXT NOT NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('retailer_api', 'catalog_feed', 'csv_import', 'marketplace', 'manual')),
  town TEXT,
  status TEXT NOT NULL DEFAULT 'not_connected' CHECK (status IN ('not_connected', 'connected', 'paused', 'error')),
  credential_ref TEXT,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS market_offers (
  id BIGSERIAL PRIMARY KEY,
  organization_id TEXT NOT NULL,
  supplier_id BIGINT REFERENCES suppliers(id) ON DELETE SET NULL,
  tender_item_id BIGINT REFERENCES tender_items(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  specification JSONB NOT NULL DEFAULT '{}',
  unit TEXT NOT NULL,
  currency TEXT NOT NULL CHECK (currency IN ('USD', 'ZiG')),
  unit_price NUMERIC(18, 4) NOT NULL CHECK (unit_price >= 0),
  stock_quantity NUMERIC(18, 4),
  delivery_cost NUMERIC(18, 2),
  other_costs NUMERIC(18, 2),
  other_costs_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  delivery_days INTEGER,
  delivery_location TEXT,
  delivery_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  tax_included BOOLEAN,
  exact_match BOOLEAN NOT NULL DEFAULT FALSE,
  match_confidence NUMERIC(5, 2),
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  verified_at TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  source_url TEXT,
  source_label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS exchange_rates (
  id BIGSERIAL PRIMARY KEY,
  base_currency TEXT NOT NULL CHECK (base_currency IN ('USD', 'ZiG')),
  quote_currency TEXT NOT NULL CHECK (quote_currency IN ('USD', 'ZiG')),
  rate NUMERIC(24, 10) NOT NULL CHECK (rate > 0),
  source TEXT NOT NULL,
  observed_at TIMESTAMPTZ NOT NULL,
  valid_until TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS company_documents (
  id BIGSERIAL PRIMARY KEY,
  organization_id TEXT NOT NULL,
  document_type TEXT NOT NULL,
  label TEXT NOT NULL,
  storage_ref TEXT NOT NULL,
  valid_from DATE,
  expires_at DATE,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS portal_connectors (
  id BIGSERIAL PRIMARY KEY,
  organization_id TEXT NOT NULL,
  portal_name TEXT NOT NULL,
  connector_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_connected' CHECK (status IN ('not_connected', 'connected', 'paused', 'error')),
  credential_ref TEXT,
  last_checked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quotations (
  id BIGSERIAL PRIMARY KEY,
  organization_id TEXT NOT NULL,
  tender_id TEXT NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1,
  currency TEXT NOT NULL CHECK (currency IN ('USD', 'ZiG')),
  status TEXT NOT NULL DEFAULT 'needs_review',
  subtotal NUMERIC(18, 2),
  delivery_total NUMERIC(18, 2),
  fees_total NUMERIC(18, 2),
  tax_total NUMERIC(18, 2),
  margin_percent NUMERIC(7, 3),
  total NUMERIC(18, 2),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(organization_id, tender_id, version)
);

CREATE TABLE IF NOT EXISTS quotation_lines (
  id BIGSERIAL PRIMARY KEY,
  quotation_id BIGINT NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
  tender_item_id BIGINT REFERENCES tender_items(id) ON DELETE SET NULL,
  supplier_id BIGINT REFERENCES suppliers(id) ON DELETE SET NULL,
  market_offer_id BIGINT REFERENCES market_offers(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  quantity NUMERIC(18, 4) NOT NULL,
  unit TEXT NOT NULL,
  currency TEXT NOT NULL CHECK (currency IN ('USD', 'ZiG')),
  unit_cost NUMERIC(18, 4),
  quoted_unit_price NUMERIC(18, 4),
  source_currency TEXT CHECK (source_currency IN ('USD', 'ZiG')),
  exchange_rate NUMERIC(24, 10),
  exchange_rate_source TEXT,
  exchange_rate_observed_at TIMESTAMPTZ,
  delivery_cost NUMERIC(18, 2),
  other_costs NUMERIC(18, 2),
  tax_cost NUMERIC(18, 2),
  margin_percent NUMERIC(7, 3),
  line_total NUMERIC(18, 2),
  price_verified BOOLEAN NOT NULL DEFAULT FALSE,
  price_observed_at TIMESTAMPTZ,
  price_source TEXT,
  price_source_url TEXT,
  match_confidence NUMERIC(5, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS submission_events (
  id BIGSERIAL PRIMARY KEY,
  organization_id TEXT NOT NULL,
  tender_id TEXT NOT NULL REFERENCES tenders(id) ON DELETE CASCADE,
  quotation_id BIGINT REFERENCES quotations(id) ON DELETE SET NULL,
  status TEXT NOT NULL,
  connector TEXT,
  message TEXT,
  receipt_reference TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS market_offers_org_verified_idx
  ON market_offers (organization_id, verified, verified_at DESC);
CREATE INDEX IF NOT EXISTS tenders_org_closing_idx
  ON tenders (organization_id, closing_at);
CREATE INDEX IF NOT EXISTS submission_events_org_time_idx
  ON submission_events (organization_id, occurred_at DESC);
