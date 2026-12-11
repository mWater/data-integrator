-- Copyright 2026 United Nations Children's Fund (UNICEF)
-- SPDX-License-Identifier: Apache-2.0

-- When an account was removed (users.ts removeAccount). The row of a removed
-- account stays, because versions, uploads and published dashboards refer to
-- it, but its email and password are gone and it is left out of user lists.
ALTER TABLE app.users
  ADD COLUMN removed_at timestamptz;
