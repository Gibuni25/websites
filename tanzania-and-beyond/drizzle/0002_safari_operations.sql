CREATE TABLE enquiry_workflow (
  inquiry_id TEXT PRIMARY KEY REFERENCES safari_inquiries(id),
  status TEXT NOT NULL CHECK (status IN ('new', 'contacted', 'proposal_sent', 'booked', 'closed')),
  notes TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE INDEX safari_inquiries_created ON safari_inquiries(created_at DESC, id DESC);
--> statement-breakpoint
CREATE TABLE inquiry_mail (
  inquiry_id TEXT NOT NULL REFERENCES safari_inquiries(id),
  kind TEXT NOT NULL CHECK (kind IN ('receipt', 'alert')),
  status TEXT NOT NULL CHECK (status IN ('sending', 'sent', 'failed', 'suppressed')),
  attempt_at INTEGER NOT NULL,
  PRIMARY KEY (inquiry_id, kind)
);
--> statement-breakpoint
CREATE INDEX inquiry_mail_receipt_time ON inquiry_mail(kind, attempt_at);
--> statement-breakpoint
CREATE TABLE itinerary_details (
  journey_id TEXT PRIMARY KEY,
  plan_en TEXT NOT NULL,
  plan_es TEXT NOT NULL,
  rates_json TEXT NOT NULL,
  published INTEGER NOT NULL CHECK (published IN (0, 1)),
  revision INTEGER NOT NULL DEFAULT 1
);
--> statement-breakpoint
CREATE TABLE safari_proposals (
  id TEXT PRIMARY KEY,
  inquiry_id TEXT NOT NULL REFERENCES safari_inquiries(id),
  token_hash TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  itinerary TEXT NOT NULL,
  reference TEXT UNIQUE REFERENCES booking_quotes(reference),
  expires_at INTEGER NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0 CHECK (revoked IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE INDEX safari_proposals_inquiry ON safari_proposals(inquiry_id, created_at DESC);
