-- Copyright 2026 United Nations Children's Fund (UNICEF)
-- SPDX-License-Identifier: Apache-2.0

-- Who saved each dashboard version, and the version a restore copied.
-- Versions saved before this migration have no recorded author.
ALTER TABLE app.dashboard_versions
  ADD COLUMN created_by uuid REFERENCES app.users(id),
  ADD COLUMN restored_from int;
