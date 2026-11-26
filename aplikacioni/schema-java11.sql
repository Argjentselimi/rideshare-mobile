-- Run after schema-java10.sql. Notifications are unique per request and recipient.
ALTER TABLE udhetim_kerkesa DROP CONSTRAINT IF EXISTS udhetim_kerkesa_status_check;
ALTER TABLE udhetim_kerkesa ADD CONSTRAINT udhetim_kerkesa_status_check
  CHECK (status IN ('ne_pritje', 'pranuar', 'refuzuar'));

CREATE TABLE IF NOT EXISTS udhetim_njoftimet (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kerkesa_id BIGINT NOT NULL UNIQUE REFERENCES udhetim_kerkesa(id) ON DELETE CASCADE,
  udhetar_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  pergjigjja TEXT NOT NULL CHECK (pergjigjja IN ('pranuar', 'refuzuar')),
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lexuar_me TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS udhetim_njoftimet_udhetar_idx
  ON udhetim_njoftimet (udhetar_id, krijuar_me DESC);
