// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import { execFile } from "node:child_process"
import { promisify } from "node:util"
import path from "node:path"
import { fileURLToPath } from "node:url"
import pg from "pg"
import { LanguageModel } from "ai"
import { migrate } from "../src/migrations.js"
import { DashboardAgentState, DashboardImplementation, saveDashboardSession } from "../src/agent/dashboard.js"
import { AgentService } from "../src/agent/service.js"
import { checkStoredQueries, DashboardQuery } from "../src/dashboards/queries.js"
import { listDashboards, renameDashboard } from "../src/dashboards/service.js"
import { startTestDb, TestDb } from "./helpers/pg.js"

const execFileP = promisify(execFile)
const MIGRATIONS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "migrations")

const PODMAN = await execFileP("podman", ["--version"]).then(() => true, () => false)
const AVAILABLE = PODMAN || !!process.env.TEST_DATABASE_URL

let db: TestDb
let pool: pg.Pool

const SOURCE = "export default function Dashboard() { return null }"

/** A query that runs, with the optional-filter idiom dashboards use. */
const GOOD: DashboardQuery = {
  name: "by_name",
  sql: "SELECT name, level FROM dq_sites WHERE ($1::text IS NULL OR name = $1) ORDER BY name",
  params: [{ name: "site", type: "text" }]
}

/** A join that names a column the table does not have. */
const BAD: DashboardQuery = {
  name: "combined",
  sql: "SELECT s.name, r.rain_mm FROM dq_sites s JOIN dq_sites r USING (name)",
  params: []
}

/** A built, never-saved draft with the agent's proposal, as ready_to_save leaves it. */
function draft(overrides: Partial<DashboardAgentState> = {}): DashboardAgentState {
  return {
    dashboardId: "",
    name: "Water Points",
    source: SOURCE,
    queries: [],
    layers: [],
    build: { rev: 1, ok: true, errors: [] },
    saved: null,
    dirty: true,
    proposed: { id: "water_points", name: "Water Points" },
    schemas: "",
    ...overrides
  }
}

/** Inserts a dashboard design session holding the given state. */
async function session(state: object): Promise<string> {
  const row = await pool.query(
    `INSERT INTO app.agent_sessions (kind, status, messages, client_state, usage)
     VALUES ('dashboard', 'paused', '[]', $1, '{}') RETURNING id`,
    [JSON.stringify(state)]
  )
  return row.rows[0].id
}

const stateOf = async (id: string) =>
  (await pool.query("SELECT client_state FROM app.agent_sessions WHERE id = $1", [id])).rows[0].client_state as DashboardAgentState

before(async () => {
  if (!AVAILABLE) return
  db = await startTestDb()
  pool = new pg.Pool({ connectionString: db.url, max: 5 })
  await migrate(pool, MIGRATIONS_DIR)
  await pool.query("CREATE TABLE data.dq_sites (name text, level double precision, geom geometry(Point, 4326))")
  await pool.query(
    `INSERT INTO data.dq_sites VALUES
       ('well_a', 4.2, ST_SetSRID(ST_MakePoint(47.1, -19.2), 4326)),
       ('well_b', 7.9, ST_SetSRID(ST_MakePoint(45.5, -20.1), 4326)),
       ('spring_c', 1.3, NULL)`
  )
}, { timeout: 120_000 })

after(async () => {
  if (!AVAILABLE) return
  await pool?.end()
  await db?.stop()
})

test("first save takes the agent's proposal, binds the session and clears unsaved", { skip: !AVAILABLE }, async () => {
  const id = await session(draft())
  const result = await saveDashboardSession(pool, id, {})
  assert.ok(result.ok, result.ok ? "" : result.error)
  assert.equal(result.dashboardId, "water_points")
  assert.equal(result.version, 1)

  const state = await stateOf(id)
  assert.equal(state.dashboardId, "water_points")
  assert.deepEqual(state.saved, { version: 1 })
  assert.equal(state.dirty, false)
  assert.ok((await listDashboards(pool)).some(d => d.id === "water_points" && d.name === "Water Points"))

  // Edits after the save mark it unsaved again; the next save is version 2 on the same slug
  await pool.query(
    "UPDATE app.agent_sessions SET client_state = jsonb_set(client_state, '{dirty}', 'true') WHERE id = $1",
    [id]
  )
  const user = await pool.query(
    "INSERT INTO app.users (email, password_hash, role) VALUES ('saver@example.org', 'x', 'editor') RETURNING id"
  )
  const again = await saveDashboardSession(pool, id, { id: "ignored_once_bound" }, user.rows[0].id)
  assert.ok(again.ok)
  assert.deepEqual([again.dashboardId, again.version], ["water_points", 2])
  const author = await pool.query(
    "SELECT created_by FROM app.dashboard_versions WHERE dashboard_id = 'water_points' AND version = 2"
  )
  assert.equal(author.rows[0].created_by, user.rows[0].id)
})

test("a new draft cannot take an address another dashboard already has", { skip: !AVAILABLE }, async () => {
  const id = await session(draft())
  const clash = await saveDashboardSession(pool, id, {})
  assert.equal(clash.ok, false)
  assert.match(clash.ok ? "" : clash.error, /already uses the address #\/dashboard\/water_points/)
  // The existing dashboard was not touched
  const versions = await pool.query("SELECT count(*)::int AS n FROM app.dashboard_versions WHERE dashboard_id = 'water_points'")
  assert.equal(versions.rows[0].n, 2)

  const chosen = await saveDashboardSession(pool, id, { id: "water_points_north", name: "North" })
  assert.ok(chosen.ok)
  assert.deepEqual([chosen.dashboardId, chosen.version], ["water_points_north", 1])
  assert.equal((await stateOf(id)).name, "North")
})

test("a draft whose latest build failed cannot be saved", { skip: !AVAILABLE }, async () => {
  const id = await session(draft({ build: { rev: 2, ok: false, errors: ["boom"] }, proposed: { id: "broken", name: "Broken" } }))
  const result = await saveDashboardSession(pool, id, {})
  assert.equal(result.ok, false)
  assert.match(result.ok ? "" : result.error, /latest build has errors/)
  assert.equal((await pool.query("SELECT 1 FROM app.dashboards WHERE id = 'broken'")).rows.length, 0)
})

test("checkStoredQueries runs each query with no filter set and names the ones that fail", { skip: !AVAILABLE }, async () => {
  const required: DashboardQuery = {
    name: "one_site",
    sql: "SELECT level FROM dq_sites WHERE name = $1",
    params: [{ name: "site", type: "text", required: true }]
  }
  const tiles: DashboardQuery = {
    name: "site_tiles",
    sql: "SELECT geom, name FROM dq_sites WHERE $1 >= 0",
    params: [{ name: "zoom", type: "integer" }],
    tile: true
  }
  assert.deepEqual(await checkStoredQueries(pool, []), [])
  assert.deepEqual(await checkStoredQueries(pool, [GOOD, required, tiles]), [])

  const failures = await checkStoredQueries(pool, [
    GOOD,
    BAD,
    required,
    { name: "every_row", sql: "SELECT name FROM dq_sites", params: [], maxRows: 2 },
    tiles,
    { name: "no_geom", sql: "SELECT name FROM dq_sites", params: [], tile: true },
    { name: "bad_tiles", sql: "SELECT geom FROM dq_nowhere", params: [], tile: true },
    { name: "untyped", sql: "SELECT name FROM dq_sites WHERE $1 IS NULL", params: [{ name: "site", type: "text" }] }
  ])
  assert.deepEqual(failures, [
    'query combined fails when run with no filter set: column r.rain_mm does not exist',
    "query every_row fails when run with no filter set: query every_row exceeds 2 rows; aggregate or add a filter",
    'tile query no_geom must select a geometry column named "geom"',
    'tile query bad_tiles fails: relation "dq_nowhere" does not exist',
    "query untyped fails when run with no filter set: could not determine data type of parameter $1"
  ])
})

test("a draft with a query that fails cannot be saved", { skip: !AVAILABLE }, async () => {
  const id = await session(draft({ queries: [GOOD, BAD], proposed: { id: "cunene", name: "Cunene" } }))
  const refused = await saveDashboardSession(pool, id, {})
  assert.equal(refused.ok, false)
  assert.equal(
    refused.ok ? "" : refused.error,
    "Not saved. Ask the agent to fix this, then save again: " +
      "query combined fails when run with no filter set: column r.rain_mm does not exist"
  )
  assert.equal((await pool.query("SELECT 1 FROM app.dashboards WHERE id = 'cunene'")).rows.length, 0, "nothing stored")
  assert.equal((await stateOf(id)).saved, null)

  // With the query corrected the same draft saves
  await pool.query("UPDATE app.agent_sessions SET client_state = $2 WHERE id = $1", [
    id,
    JSON.stringify(draft({ queries: [GOOD], proposed: { id: "cunene", name: "Cunene" } }))
  ])
  const saved = await saveDashboardSession(pool, id, {})
  assert.ok(saved.ok, saved.ok ? "" : saved.error)
})

test("set_queries stores no query when one of them fails", { skip: !AVAILABLE }, async () => {
  const agent = new DashboardImplementation({ pool, model: {} as LanguageModel })
  const noEvents = () => {}
  const rejected = await agent.execute("set_queries", { queries: [GOOD, BAD] }, draft({ dirty: false }), noEvents, "s")
  assert.equal(
    rejected.result,
    "Queries not stored; fix these and call set_queries again:\n" +
      "query combined fails when run with no filter set: column r.rain_mm does not exist"
  )
  assert.equal(rejected.state, undefined, "the draft is unchanged")

  const stored = await agent.execute("set_queries", { queries: [GOOD] }, draft({ dirty: false }), noEvents, "s")
  assert.equal(stored.result, "Stored 1 query.")
  assert.deepEqual(stored.state?.queries, [GOOD])
})

test("renaming a dashboard moves open sessions with it, so their next save follows", { skip: !AVAILABLE }, async () => {
  const id = await session(draft({ proposed: { id: "rename_me", name: "Rename Me" } }))
  assert.ok((await saveDashboardSession(pool, id, {})).ok)
  assert.deepEqual(await renameDashboard(pool, "rename_me", "renamed", null), { ok: true })
  assert.equal((await stateOf(id)).dashboardId, "renamed")

  const result = await saveDashboardSession(pool, id, {})
  assert.ok(result.ok)
  assert.deepEqual([result.dashboardId, result.version], ["renamed", 2])
  assert.equal((await pool.query("SELECT 1 FROM app.dashboards WHERE id = 'rename_me'")).rows.length, 0)
})

test("the agent proposes but never saves; its edits mark the draft unsaved", { skip: !AVAILABLE }, async () => {
  const agent = new DashboardImplementation({ pool, model: {} as LanguageModel })
  const noEvents = () => {}
  const failed = await agent.execute("ready_to_save", { id: "x", name: "X" }, draft({ build: null }), noEvents, "s")
  assert.match(failed.result, /rejected/)

  const ready = await agent.execute("ready_to_save", { id: "agent_pick", name: "Agent Pick" }, draft({ proposed: null }), noEvents, "s")
  assert.equal(ready.pause, true)
  assert.deepEqual(ready.state?.proposed, { id: "agent_pick", name: "Agent Pick" })
  assert.equal((await pool.query("SELECT 1 FROM app.dashboards WHERE id = 'agent_pick'")).rows.length, 0, "nothing saved")

  const edited = await agent.execute("set_queries", { queries: [] }, draft({ dirty: false }), noEvents, "s")
  assert.equal(edited.state?.dirty, true)
})

test("session list flags unsaved drafts", { skip: !AVAILABLE }, async () => {
  const service = AgentService.forDashboard(pool, { pool, model: {} as LanguageModel })
  const unsaved = await session(draft({ proposed: null }))
  const clean = await session(draft({ dirty: false, saved: { version: 1 }, dashboardId: "water_points" }))

  const flags = Object.fromEntries((await service.listSessions()).map(s => [s.id, s.unsaved]))
  assert.equal(flags[unsaved], true)
  assert.equal(flags[clean], false)
})
