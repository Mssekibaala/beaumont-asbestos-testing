ALTER TABLE enquiries
ADD COLUMN last_meaningful_contact_at TEXT;

UPDATE enquiries
SET last_meaningful_contact_at = created_at
WHERE last_meaningful_contact_at IS NULL;
