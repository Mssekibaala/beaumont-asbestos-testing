CREATE TABLE enquiries (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    zip_code TEXT NOT NULL,
    property_type TEXT NOT NULL,
    enquiry_reason TEXT NOT NULL,
    description TEXT NOT NULL,
    preferred_contact TEXT NOT NULL,
    share_consent INTEGER NOT NULL CHECK (share_consent IN (0, 1)),
    status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'reviewed', 'referred', 'closed'))
);

CREATE INDEX idx_enquiries_created_at ON enquiries(created_at);
CREATE INDEX idx_enquiries_status ON enquiries(status);
