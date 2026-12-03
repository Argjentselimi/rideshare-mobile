-- Run after schema-java11.sql in the RideShare Neon database.
-- Acceptance decrements seats in the same transaction as the request update.
ALTER TABLE udhetimet
  DROP CONSTRAINT IF EXISTS udhetimet_vende_nonnegative_check;

ALTER TABLE udhetimet
  ADD CONSTRAINT udhetimet_vende_nonnegative_check CHECK (vende >= 0);

-- Supports the conditional pending -> accepted transition efficiently.
CREATE INDEX IF NOT EXISTS udhetim_kerkesa_pending_trip_idx
  ON udhetim_kerkesa (udhetim_id, id)
  WHERE status = 'ne_pritje';
