-- Copyright 2026 United Nations Children's Fund (UNICEF)
-- SPDX-License-Identifier: Apache-2.0

-- Saved queries (savedQueries.ts): the SQL of an Explore answer kept under a
-- name, so another system can ask for its current result through the API.
-- The SQL is copied from the answer when it is saved, so the query outlives
-- the chat it came from.
CREATE TABLE app.saved_queries (
  id text PRIMARY KEY CHECK (id ~ '^[a-z][a-z0-9_]*$'),
  name text NOT NULL,
  sql text NOT NULL,
  created_by uuid REFERENCES app.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
