-- Copyright 2026 United Nations Children's Fund (UNICEF)
-- SPDX-License-Identifier: Apache-2.0

-- Saved queries (savedQueries.ts): the SQL of an Explore answer kept under a
-- name, so another system can ask for its current result through the API.
-- The SQL is copied from the answer when it is saved, so the query outlives
-- the chat it came from. link_key is the secret in the query's link: a
-- request that presents it reads this query's rows without signing in, as a
-- webhook token lets a sender post without one. It is kept readable so the
-- link can be shown again, and replaced to cut off whoever holds the old one.
CREATE TABLE app.saved_queries (
  id text PRIMARY KEY CHECK (id ~ '^[a-z][a-z0-9_]*$'),
  name text NOT NULL,
  sql text NOT NULL,
  link_key text NOT NULL UNIQUE,
  last_fetched_at timestamptz,
  created_by uuid REFERENCES app.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
