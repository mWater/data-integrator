// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/** Saved queries: an Explore answer's SQL kept under a name and run live through the API. */

import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import { AddressInfo } from "node:net"
import { Server } from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"
import pg from "pg"
import { IntegrationDefinition } from "@data-integrator/definitions"
import { migrate } from "../src/migrations.js"
import { installIntegration } from "../src/install.js"
import { applyRows } from "../src/destinations.js"
import { createApiToken, createUser } from "../src/auth.js"
import { removeAccount } from "../src/users.js"
import { savedQueryId } from "../src/savedQueries.js"
import { createApiServer } from "../src/server.js"
import { TileRenderer } from "../src/tiles.js"
import { RasterStore } from "../src/rasterStore.js"
import { startTestDb, TestDb } from "./helpers/pg.js"

const MIGRATIONS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "migrations")

/** Integration owning the table the saved queries read. */
const SOURCE: IntegrationDefinition = {
  id: "sq_src",
  name: { _base: "en", en: "Rain gauges" },
  trigger: {},
  runtime: "node",
  destinations: [
    {
      kind: "table",
      tableId: "sq_rain",
      action: "append",
      columns: [
        { id: "station", type: "text" },
        { id: "mm", type: "number" }
      ]
    }
  ],
  code: "export default async function run() { return {} }",
  contract: 2
}

/** What the assistant wrote for the answer the tests save. */
const TOTALS_SQL = "SELECT station, sum(mm) AS total_mm FROM sq_rain GROUP BY station ORDER BY station"

let db: TestDb
let pool: pg.Pool
let server: Server
let base: string
let editorId: string
let editor: string
let other: string
let viewer: string
let admin: string
let chatId: string

/** Appends rain readings as one run would. */
async function load(rows: { station: string; mm: number }[]): Promise<void> {
  const runId = (
    await pool.query(
      `INSERT INTO app.runs (integration_id, trigger, status, started_at, finished_at, definition_version)
       VALUES ('sq_src', 'manual', 'succeeded', now(), now(), 1) RETURNING id`
    )
  ).rows[0].id
  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    await applyRows(client, SOURCE.destinations[0] as never, rows, runId)
    await client.query("COMMIT")
  } finally {
    client.release()
  }
}

/** A request with a bearer token, JSON body when given. */
function call(bearer: string, method: string, pathAndQuery: string, body?: unknown): Promise<Response> {
  return fetch(`${base}${pathAndQuery}`, {
    method,
    headers: { authorization: `Bearer ${bearer}`, ...(body === undefined ? {} : { "content-type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body)
  })
}

before(async () => {
  db = await startTestDb()
  pool = new pg.Pool({ connectionString: db.url })
  await migrate(pool, MIGRATIONS_DIR)
  await installIntegration(pool, SOURCE)
  await load([
    { station: "Ondjiva", mm: 12 },
    { station: "Ondjiva", mm: 8 },
    { station: "Xangongo", mm: 3 }
  ])

  const token = async (email: string, role: "admin" | "editor" | "viewer"): Promise<[string, string]> => {
    const user = await createUser(pool, email, "a-long-password-1", role)
    return [user.id, await createApiToken(pool, user.id, "test")]
  }
  ;[editorId, editor] = await token("ed@example.org", "editor")
  ;[, other] = await token("other@example.org", "editor")
  ;[, viewer] = await token("vi@example.org", "viewer")
  ;[, admin] = await token("root@example.org", "admin")

  // An Explore chat of the editor's with two stored results, as the assistant leaves them
  chatId = (
    await pool.query(
      `INSERT INTO app.agent_sessions (kind, user_id, status, client_state)
       VALUES ('assistant', $1, 'finished', $2) RETURNING id`,
      [
        editorId,
        JSON.stringify({
          results: {
            q1: { sql: TOTALS_SQL, columns: ["station", "total_mm"], rows: [] },
            q2: { sql: "SELECT station FROM sq_rain WHERE mm > 1000", columns: ["station"], rows: [] }
          },
          nextResult: 3
        })
      ]
    )
  ).rows[0].id

  server = createApiServer(pool, new TileRenderer(new RasterStore("/nonexistent"), "/nonexistent"))
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

after(async () => {
  server?.close()
  await pool?.end()
  await db?.stop()
})

test("an id reads as the name does, starts with a letter and is never empty", () => {
  assert.equal(savedQueryId("Monthly rainfall, Cunene"), "monthly_rainfall_cunene")
  assert.equal(savedQueryId("Précipitations à Ondjiva (mm)"), "precipitations_a_ondjiva_mm")
  assert.equal(savedQueryId("2026 totals"), "q_2026_totals")
  assert.equal(savedQueryId("降水量"), "query")
  assert.equal(savedQueryId("x".repeat(200)).length, 60)
})

test("an editor saves an answer of their own chat, and any account reads its current rows", async () => {
  const saved = await call(editor, "POST", "/api/queries", { sessionId: chatId, resultId: "q1", name: "  Rain totals  by station " })
  assert.equal(saved.status, 201)
  const { query } = await saved.json()
  assert.equal(query.id, "rain_totals_by_station")
  assert.equal(query.name, "Rain totals by station")
  assert.equal(query.sql, TOTALS_SQL)
  assert.equal(query.createdBy, "ed@example.org")

  const rows = await call(viewer, "GET", "/api/queries/rain_totals_by_station/rows")
  assert.equal(rows.status, 200)
  assert.deepEqual(await rows.json(), {
    columns: ["station", "total_mm"],
    rows: [
      { station: "Ondjiva", total_mm: 20 },
      { station: "Xangongo", total_mm: 3 }
    ]
  })

  // The query runs when asked, so new data shows without saving again
  await load([{ station: "Xangongo", mm: 40 }])
  const csv = await call(viewer, "GET", "/api/queries/rain_totals_by_station/rows?format=csv")
  assert.equal(csv.headers.get("content-type"), "text/csv")
  assert.equal(await csv.text(), "station,total_mm\nOndjiva,20\nXangongo,43\n")

  const listed = await (await call(viewer, "GET", "/api/queries")).json()
  assert.deepEqual(
    listed.queries.map((q: { id: string }) => q.id),
    ["rain_totals_by_station"]
  )
  assert.equal((await (await call(viewer, "GET", "/api/queries/rain_totals_by_station")).json()).query.sql, TOTALS_SQL)
  assert.equal((await fetch(`${base}/api/queries/rain_totals_by_station/rows`)).status, 401)
  assert.equal((await call(viewer, "GET", "/api/queries/rain_totals_by_station/rows?format=xml")).status, 400)
  assert.equal((await call(viewer, "GET", "/api/queries/no_such_query/rows")).status, 404)
})

test("a result with no rows still names its columns", async () => {
  const saved = await call(editor, "POST", "/api/queries", { sessionId: chatId, resultId: "q2", name: "Storms" })
  assert.equal(saved.status, 201)
  assert.deepEqual(await (await call(viewer, "GET", "/api/queries/storms/rows")).json(), { columns: ["station"], rows: [] })
  assert.equal(await (await call(viewer, "GET", "/api/queries/storms/rows?format=csv")).text(), "station\n")
})

test("a second query with the same name gets its own id", async () => {
  const saved = await call(editor, "POST", "/api/queries", { sessionId: chatId, resultId: "q1", name: "Storms" })
  assert.equal((await saved.json()).query.id, "storms_2")
})

test("only the SQL of a stored answer can be saved, by someone who may read that chat", async () => {
  const body = { sessionId: chatId, resultId: "q1", name: "Mine" }
  assert.equal((await call(viewer, "POST", "/api/queries", body)).status, 403)
  // Another editor cannot read this chat, so cannot save from it; an admin can
  assert.equal((await call(other, "POST", "/api/queries", body)).status, 404)
  assert.equal((await call(admin, "POST", "/api/queries", { ...body, name: "By admin" })).status, 201)

  assert.equal((await call(editor, "POST", "/api/queries", { ...body, resultId: "q9" })).status, 404)
  assert.equal((await call(editor, "POST", "/api/queries", { ...body, sessionId: "not-a-session" })).status, 404)
  assert.equal((await call(editor, "POST", "/api/queries", { ...body, name: "   " })).status, 400)
  assert.equal((await call(editor, "POST", "/api/queries", { ...body, name: "n".repeat(101) })).status, 400)
  // SQL in the request is ignored: there is no field for it
  const withSql = await call(editor, "POST", "/api/queries", { ...body, name: "Sneaky", sql: "SELECT * FROM app.users" })
  assert.equal((await withSql.json()).query.sql, TOTALS_SQL)
})

test("a saved query outlives its chat and its author's account, and says so when it can no longer run", async () => {
  await pool.query("DELETE FROM app.agent_sessions WHERE id = $1", [chatId])
  assert.deepEqual(await removeAccount(pool, editorId, []), { ok: true, sessionsDeleted: 0, sessionsKept: 0 })
  const query = (await (await call(viewer, "GET", "/api/queries/rain_totals_by_station")).json()).query
  assert.equal(query.createdBy, null)
  assert.equal((await call(viewer, "GET", "/api/queries/rain_totals_by_station/rows")).status, 200)

  await pool.query("ALTER TABLE data.sq_rain RENAME TO sq_rain_gone")
  try {
    const broken = await call(viewer, "GET", "/api/queries/rain_totals_by_station/rows")
    assert.equal(broken.status, 400)
    assert.match((await broken.json()).error, /sq_rain/)
  } finally {
    await pool.query("ALTER TABLE data.sq_rain_gone RENAME TO sq_rain")
  }
})

test("editors and admins delete a saved query; viewers cannot", async () => {
  assert.equal((await call(viewer, "DELETE", "/api/queries/storms")).status, 403)
  assert.equal((await call(other, "DELETE", "/api/queries/storms")).status, 200)
  assert.equal((await call(other, "DELETE", "/api/queries/storms")).status, 404)
  assert.equal((await call(viewer, "GET", "/api/queries/storms/rows")).status, 404)
})
