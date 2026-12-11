// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/** Integration alerts: which changes are reported, once each, and how a message is delivered. */

import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import { createServer, Server } from "node:http"
import { AddressInfo } from "node:net"
import path from "node:path"
import { fileURLToPath } from "node:url"
import pg from "pg"
import { IntegrationDefinition } from "@data-integrator/definitions"
import { migrate } from "../src/migrations.js"
import { installIntegration } from "../src/install.js"
import { getIntegration } from "../src/integrations.js"
import { alertBody, listIntegrationHealth, postAlert, sendTestAlert, sweepAlerts } from "../src/alerts.js"
import { DB_AVAILABLE, startTestDb, TestDb } from "./helpers/pg.js"

const MIGRATIONS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "migrations")
const URL = "http://alerts.invalid/hook"

let db: TestDb
let pool: pg.Pool

/** A definition that differs only by id, name and expected cadence. */
function definition(id: string, name: string, expectedCadence?: string): IntegrationDefinition {
  return {
    id,
    name: { _base: "en", en: name },
    trigger: {},
    runtime: "python",
    destinations: [{ kind: "table", tableId: `${id}_rows`, action: "append", columns: [{ id: "site", type: "text" }] }],
    ...(expectedCadence ? { validation: { expectedCadence } } : {}),
    code: "def run(ctx): ...",
    contract: 2
  }
}

/** Records a finished run that was scheduled at the given time. */
async function finishedRun(id: string, status: "succeeded" | "failed" | "timeout", at: string, error: string | null = null): Promise<void> {
  await pool.query(
    `INSERT INTO app.runs (integration_id, trigger, status, scheduled_at, started_at, finished_at, error)
     VALUES ($1, 'cron', $2, $3, $3, $3, $4)`,
    [id, status, at, error]
  )
}

/** A sender that keeps what it was given, and fails while `down` is set. */
function recorder(): { sent: string[]; down: boolean; send: (url: string, text: string) => Promise<void> } {
  const state = {
    sent: [] as string[],
    down: false,
    send: async (url: string, text: string) => {
      assert.equal(url, URL)
      if (state.down) throw new Error("the alert webhook answered 503")
      state.sent.push(text)
    }
  }
  return state
}

before(async () => {
  if (!DB_AVAILABLE) return
  db = await startTestDb()
  pool = new pg.Pool({ connectionString: db.url })
  await migrate(pool, MIGRATIONS_DIR)
  await installIntegration(pool, definition("al_rain", "Rainfall", "P1D"))
  await installIntegration(pool, definition("al_wells", "Wells"))
  // Installed long enough ago that a daily cadence has had its chance
  await pool.query("UPDATE app.integrations SET created_at = '2026-11-01T00:00:00Z'")
})

after(async () => {
  if (!DB_AVAILABLE) return
  await pool?.end()
  await db?.stop()
})

test("a change of condition is reported once, and so is the recovery", { skip: !DB_AVAILABLE }, async () => {
  const hook = recorder()
  const at = (iso: string) => new Date(iso)

  // Both healthy: nothing to say
  await finishedRun("al_rain", "succeeded", "2026-12-01T03:00:00Z")
  await finishedRun("al_wells", "succeeded", "2026-12-01T03:00:00Z")
  assert.equal(await sweepAlerts(pool, URL, hook.send, at("2026-12-01T04:00:00Z")), 0)
  assert.deepEqual(hook.sent, [])

  // Wells fails; a run queued after the failure decides nothing
  await finishedRun("al_wells", "failed", "2026-12-02T03:00:00Z", "503 Service Unavailable   from wells.example.org")
  await pool.query(
    `INSERT INTO app.runs (integration_id, trigger, status, scheduled_at) VALUES ('al_wells', 'cron', 'queued', '2026-12-02T03:30:00Z')`
  )
  assert.equal(await sweepAlerts(pool, URL, hook.send, at("2026-12-02T04:00:00Z")), 1)
  assert.deepEqual(hook.sent, [
    'mWater Data Integrator:\n- "Wells" (al_wells) failed: 503 Service Unavailable from wells.example.org'
  ])

  // Still failing: said once
  assert.equal(await sweepAlerts(pool, URL, hook.send, at("2026-12-02T05:00:00Z")), 0)
  await finishedRun("al_wells", "timeout", "2026-12-02T06:00:00Z")
  assert.equal(await sweepAlerts(pool, URL, hook.send, at("2026-12-02T07:00:00Z")), 0)
  assert.equal(hook.sent.length, 1)

  // Rainfall has had no success for more than twice its daily cadence; wells recovers
  await finishedRun("al_wells", "succeeded", "2026-12-03T03:00:00Z")
  assert.equal(await sweepAlerts(pool, URL, hook.send, at("2026-12-03T03:01:00Z")), 2)
  assert.equal(
    hook.sent[1],
    'mWater Data Integrator:\n- "Rainfall" (al_rain) is overdue: its last successful run was 2026-12-01T03:00Z, and one is expected every P1D\n- "Wells" (al_wells) has recovered'
  )

  // An endpoint that is down is tried again with the same news
  await finishedRun("al_rain", "succeeded", "2026-12-03T04:00:00Z")
  hook.down = true
  await assert.rejects(sweepAlerts(pool, URL, hook.send, at("2026-12-03T04:01:00Z")), /answered 503/)
  hook.down = false
  assert.equal(await sweepAlerts(pool, URL, hook.send, at("2026-12-03T04:02:00Z")), 1)
  assert.equal(hook.sent[2], 'mWater Data Integrator:\n- "Rainfall" (al_rain) has recovered')
  assert.equal(await sweepAlerts(pool, URL, hook.send, at("2026-12-03T04:03:00Z")), 0)
})

test("a crashed job is reported by its exception, not by the top of its stack trace", { skip: !DB_AVAILABLE }, async () => {
  const hook = recorder()
  const traceback = [
    "exit code 1",
    "Traceback (most recent call last):",
    '  File "/harness/harness.py", line 118, in <module>',
    "    sys.exit(main())",
    '  File "/tmp/_integration.py", line 5, in run',
    '    raise RuntimeError("the gauge source answered 503")',
    "RuntimeError: the gauge source answered 503"
  ].join("\n")
  await finishedRun("al_wells", "failed", "2026-12-03T12:00:00Z", traceback)
  assert.equal(await sweepAlerts(pool, URL, hook.send, new Date("2026-12-03T12:01:00Z")), 1)
  assert.equal(
    hook.sent[0],
    'mWater Data Integrator:\n- "Wells" (al_wells) failed: exit code 1: RuntimeError: the gauge source answered 503'
  )
  const run = (await getIntegration(pool, "al_wells"))!.runs[0]
  assert.equal(run.errorSummary, "exit code 1: RuntimeError: the gauge source answered 503")
  assert.equal(run.error, traceback)
  await finishedRun("al_wells", "succeeded", "2026-12-03T13:00:00Z")
  assert.equal(await sweepAlerts(pool, URL, hook.send, new Date("2026-12-03T13:01:00Z")), 1)
})

test("a paused integration is forgotten without a message, and the site title heads the message", { skip: !DB_AVAILABLE }, async () => {
  const hook = recorder()
  await pool.query(`INSERT INTO app.settings (key, value) VALUES ('site_title', '"Cunene Water Data"')`)
  await finishedRun("al_wells", "failed", "2026-12-04T03:00:00Z", "no route to host")
  assert.equal(await sweepAlerts(pool, URL, hook.send, new Date("2026-12-04T03:01:00Z")), 1)
  assert.equal(hook.sent[0], 'Cunene Water Data:\n- "Wells" (al_wells) failed: no route to host')

  await pool.query("UPDATE app.integrations SET enabled = false WHERE id = 'al_wells'")
  assert.equal(await sweepAlerts(pool, URL, hook.send, new Date("2026-12-04T03:02:00Z")), 0)
  // Enabled again and still failing: that is news again
  await pool.query("UPDATE app.integrations SET enabled = true WHERE id = 'al_wells'")
  assert.equal(await sweepAlerts(pool, URL, hook.send, new Date("2026-12-04T03:03:00Z")), 1)
  assert.equal(hook.sent.length, 2)
})

test("an integration that has never succeeded is overdue only once it has had twice its cadence", { skip: !DB_AVAILABLE }, async () => {
  await installIntegration(pool, definition("al_new", "New source", "PT6H"))
  await pool.query("UPDATE app.integrations SET created_at = '2026-12-05T00:00:00Z' WHERE id = 'al_new'")
  const healthAt = async (iso: string) => (await listIntegrationHealth(pool, new Date(iso))).find(h => h.id === "al_new")
  assert.equal((await healthAt("2026-12-05T11:59:00Z"))?.condition, null)
  const late = await healthAt("2026-12-05T12:01:00Z")
  assert.equal(late?.condition, "overdue")
  assert.equal(late?.detail, "is overdue: it has never run successfully, and a run is expected every PT6H")
})

test("delivery posts the text as JSON and reports an endpoint that refuses it without quoting the address", { skip: !DB_AVAILABLE }, async () => {
  const bodies: string[] = []
  let status = 200
  const server: Server = createServer((req, res) => {
    let body = ""
    req.on("data", chunk => (body += chunk))
    req.on("end", () => {
      bodies.push(`${req.method} ${req.headers["content-type"]} ${body}`)
      res.writeHead(status).end()
    })
  })
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve))
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/services/SECRET`
  try {
    await sendTestAlert(pool, url)
    assert.deepEqual(bodies, [
      'POST application/json {"text":"Cunene Water Data: this is a test of integration alerts. Nothing is wrong."}'
    ])
    status = 404
    await assert.rejects(postAlert(url, "x"), (err: Error) => err.message === "the alert webhook answered 404")
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
  await assert.rejects(postAlert(url, "x"), (err: Error) => err.message === "the alert webhook could not be reached")
})

test("the characters Slack reads as markup are escaped for Slack and for nothing else", () => {
  const text = '"Wells" (al_wells) failed: 502 <html><body>Bad Gateway & more</body></html>'
  const escaped = '"Wells" (al_wells) failed: 502 &lt;html&gt;&lt;body&gt;Bad Gateway &amp; more&lt;/body&gt;&lt;/html&gt;'
  assert.deepEqual(JSON.parse(alertBody("https://hooks.slack.com/services/T0/B0/x", text)), { text: escaped })
  assert.deepEqual(JSON.parse(alertBody("https://hooks.slack-gov.com/services/T0/B0/x", text)), { text: escaped })
  assert.deepEqual(JSON.parse(alertBody("https://chat.example.org/hooks/x", text)), { text })
  assert.deepEqual(JSON.parse(alertBody("https://notslack.com/hooks/x", text)), { text })
})
