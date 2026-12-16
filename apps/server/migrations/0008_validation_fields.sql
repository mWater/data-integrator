-- Copyright 2026 United Nations Children's Fund (UNICEF)
-- SPDX-License-Identifier: Apache-2.0

-- A definition's `validation` block holds expectedCadence and ranges, and
-- saving a definition with anything else in it is refused. Definitions saved
-- before that check could carry other rules (row counts, required columns),
-- which no run has ever applied. Left in place they make every later edit of
-- the integration fail, and its export fail to import, so they are removed.
-- A block with nothing else in it goes entirely.
CREATE FUNCTION pg_temp.known_validation(definition jsonb) RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE WHEN kept.rules IS NULL THEN definition - 'validation'
              ELSE jsonb_set(definition, '{validation}', kept.rules) END
  FROM (
    SELECT jsonb_object_agg(key, value) AS rules
    FROM jsonb_each(CASE WHEN jsonb_typeof(definition->'validation') = 'object' THEN definition->'validation' ELSE '{}' END)
    WHERE key IN ('expectedCadence', 'ranges')
  ) kept
$$;

UPDATE app.integrations
  SET definition = pg_temp.known_validation(definition)
  WHERE definition ? 'validation' AND definition <> pg_temp.known_validation(definition);
UPDATE app.integration_versions
  SET definition = pg_temp.known_validation(definition)
  WHERE definition ? 'validation' AND definition <> pg_temp.known_validation(definition);

DROP FUNCTION pg_temp.known_validation(jsonb);
