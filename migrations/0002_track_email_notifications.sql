ALTER TABLE enquiries
ADD COLUMN notification_status TEXT NOT NULL DEFAULT 'pending'
CHECK (notification_status IN ('pending', 'sent', 'failed'));

ALTER TABLE enquiries
ADD COLUMN notification_attempts INTEGER NOT NULL DEFAULT 0;

ALTER TABLE enquiries
ADD COLUMN notification_sent_at TEXT;
