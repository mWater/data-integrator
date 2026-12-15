// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import path from "node:path"
import { fileURLToPath } from "node:url"
import pg from "pg"
import { IntegrationDefinition, TableDestination } from "@data-integrator/definitions"
import { migrate } from "../src/migrations.js"
import { installIntegration } from "../src/install.js"
import { DB_AVAILABLE, startTestDb, TestDb } from "./helpers/pg.js"

const MIGRATIONS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "migrations")

/** A draft as a design session first saves it. */
const DRAFT: IntegrationDefinition = {
  id: "versioned",
  name: { _base: "en", en: "Versioned" },
  trigger: {},
  runtime: "python",
  destinations: [{ kind: "table", tableId: "versioned_rows", action: "append", columns: [{ id: "site", type: "text" }] }],
  code: "def run(ctx): return {}",
  contract: 2
}

let db: TestDb
let pool: pg.Pool

before(async () => {
  if (!DB_AVAILABLE) return
  db = await startTestDb()
  pool = new pg.Pool({ connectionString: db.url })
  await migrate(pool, MIGRATIONS_DIR)
})

after(async () => {
  if (!DB_AVAILABLE) return
  await pool?.end()
  await db?.stop()
})

test("install archives what the row holds when a design session rewrote it in place", { skip: !DB_AVAILABLE }, async () => {
  assert.equal((await installIntegration(pool, DRAFT, "draft")).version, 1)
  // Design sessions write the draft's row directly, without archiving
  const edited = { ...DRAFT, code: "def run(ctx): return {'data': {}}" }
  await pool.query("UPDATE app.integrations SET definition = $2 WHERE id = $1", [DRAFT.id, JSON.stringify(edited)])

  // Finishing with that same definition must archive it, not reuse v1
  assert.equal((await installIntegration(pool, edited, "ready")).version, 2)
  const archived = await pool.query("SELECT definition->>'code' AS code FROM app.integration_versions WHERE integration_id = $1 AND version = 2", [DRAFT.id])
  assert.equal(archived.rows[0].code, edited.code)

  // A true re-install of the current version stays a no-op
  assert.equal((await installIntegration(pool, edited, "ready")).version, 2)
})

/** The draft's definition under another id, its one table applying rows as given. */
function withTable(id: string, setting: Pick<TableDestination, "action" | "mergeColumns">): IntegrationDefinition {
  return {
    ...DRAFT,
    id,
    destinations: [
      { kind: "table", tableId: `${id}_rows`, columns: [{ id: "site", type: "text" }, { id: "level", type: "number" }], ...setting }
    ]
  }
}

/** Adds rows for the given sites outside any run. */
async function addSites(id: string, sites: string[]): Promise<void> {
  await pool.query(`INSERT INTO data.${id}_rows (_run_id, site) SELECT gen_random_uuid(), unnest($1::text[])`, [sites])
}

test("a table changed to merge after it was created can be merged into", { skip: !DB_AVAILABLE }, async () => {
  // A session's first valid draft creates the table; the merge comes later
  await installIntegration(pool, withTable("to_merge", { action: "append" }), "draft")
  await addSites("to_merge", ["a"])
  await installIntegration(pool, withTable("to_merge", { action: "merge", mergeColumns: ["site"] }), "ready")
  await pool.query(
    `INSERT INTO data.to_merge_rows (_run_id, site, level) VALUES (gen_random_uuid(), 'a', 5)
     ON CONFLICT (site) DO UPDATE SET level = EXCLUDED.level`
  )
  assert.deepEqual((await pool.query("SELECT site, level FROM data.to_merge_rows")).rows, [{ site: "a", level: 5 }])
})

test("a table changed from merge to append takes repeated keys", { skip: !DB_AVAILABLE }, async () => {
  await installIntegration(pool, withTable("to_append", { action: "merge", mergeColumns: ["site"] }))
  await addSites("to_append", ["a"])
  await installIntegration(pool, withTable("to_append", { action: "append" }))
  await addSites("to_append", ["a"])
  assert.equal((await pool.query("SELECT 1 FROM data.to_append_rows")).rowCount, 2)
})

test("a merge key that stored rows repeat refuses the install whole", { skip: !DB_AVAILABLE }, async () => {
  await installIntegration(pool, withTable("repeats", { action: "append" }))
  await addSites("repeats", ["a", "a", "b"])
  const merged = withTable("repeats", { action: "merge", mergeColumns: ["site"] })
  await assert.rejects(installIntegration(pool, merged), /repeats_rows cannot merge on site/)
  const kept = await pool.query(
    `SELECT i.version, i.definition->'destinations'->0->>'action' AS action, t.spec->>'action' AS spec
     FROM app.integrations i JOIN app.data_tables t ON t.integration_id = i.id WHERE i.id = 'repeats'`
  )
  assert.deepEqual(kept.rows, [{ version: 1, action: "append", spec: "append" }])
  assert.equal((await pool.query("SELECT 1 FROM data.repeats_rows")).rowCount, 3)
})

test("a table already left without its merge index does not block other edits", { skip: !DB_AVAILABLE }, async () => {
  const merged = withTable("stuck", { action: "merge", mergeColumns: ["site"] })
  await installIntegration(pool, merged)
  await pool.query("DROP INDEX data.stuck_rows_merge")
  await addSites("stuck", ["a", "a"])
  assert.equal((await installIntegration(pool, { ...merged, trigger: { cron: "0 6 * * *" } })).version, 2)
})
