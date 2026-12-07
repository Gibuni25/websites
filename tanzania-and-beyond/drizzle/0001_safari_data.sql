CREATE TABLE safari_inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  package_id TEXT,
  travel_date TEXT,
  travelers INTEGER CHECK (travelers IS NULL OR travelers BETWEEN 1 AND 99),
  message TEXT,
  marketing_consent INTEGER NOT NULL DEFAULT 0 CHECK (marketing_consent IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint

CREATE TABLE newsletter_subscriptions (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint

CREATE TABLE booking_quotes (
  reference TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  amount_minor INTEGER NOT NULL CHECK (amount_minor > 0 AND amount_minor <= 1000000000),
  currency TEXT NOT NULL CHECK (currency IN ('USD', 'EUR', 'GBP', 'TZS', 'KES')),
  mode TEXT NOT NULL CHECK (mode IN ('sandbox', 'live')),
  expires_at INTEGER NOT NULL,
  voided INTEGER NOT NULL DEFAULT 0 CHECK (voided IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint

CREATE TABLE payments (
  id TEXT PRIMARY KEY,
  quote_reference TEXT NOT NULL UNIQUE REFERENCES booking_quotes(reference),
  amount_minor INTEGER NOT NULL CHECK (amount_minor > 0),
  currency TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('sandbox', 'live')),
  status TEXT NOT NULL CHECK (status IN ('starting', 'pending', 'paid', 'failed', 'reversed', 'needs_review')),
  provider_tracking_id TEXT UNIQUE,
  provider_confirmation_code TEXT,
  checkout_url TEXT,
  provider_checked_at INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint

CREATE TABLE rate_limits (
  bucket TEXT PRIMARY KEY,
  window INTEGER NOT NULL,
  hits INTEGER NOT NULL CHECK (hits > 0)
);
--> statement-breakpoint
CREATE INDEX rate_limits_window ON rate_limits(window);
