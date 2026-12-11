// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

import { test, before, after } from "node:test"
import assert from "node:assert/strict"
import { AddressInfo } from "node:net"
import { Server } from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"
import pg from "pg"
import { migrate } from "../src/migrations.js"
import { createApiToken, createAuthSession, createUser, getSessionUser, setPassword } from "../src/auth.js"
import { removeAccount, setDisabled } from "../src/users.js"
import { SessionDeleteRefusedError } from "../src/agent/types.js"
import { installIntegration } from "../src/install.js"
import { listIntegrationVersions } from "../src/integrations.js"
import { createApiServer } from "../src/server.js"
import { TileRenderer } from "../src/tiles.js"
import { RasterStore } from "../src/rasterStore.js"
import { DB_AVAILABLE, startTestDb, TestDb } from "./helpers/pg.js"

const MIGRATIONS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "migrations")

/** A uuid that matches the route pattern but no row. */
const NO_SUCH_ID = "00000000-0000-0000-0000-000000000000"

let db: TestDb
let pool: pg.Pool
let server: Server
let base: string
let rootCookie: string
let editorCookie: string

/** Signs in and returns the cookie header for subsequent requests. */
async function loginCookie(email: string, password: string): Promise<string> {
  const res = await fetch(`${base}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password })
  })
  assert.equal(res.status, 200)
  return (res.headers.get("set-cookie") ?? "").split(";")[0]
}

/** Whether a session cookie still authenticates. */
async function signedIn(cookie: string): Promise<boolean> {
  return (await fetch(`${base}/api/me`, { headers: { cookie } })).status === 200
}

/** Fetches the admin user list and returns the row for an email. */
async function findUser(email: string): Promise<{ id: string; role: string; disabled: boolean }> {
  const res = await fetch(`${base}/api/users`, { headers: { cookie: rootCookie } })
  assert.equal(res.status, 200)
  const row = (await res.json()).users.find((u: { email: string }) => u.email === email)
  assert.ok(row, `no listed user ${email}`)
  return row
}

before(async () => {
  if (!DB_AVAILABLE) return
  db = await startTestDb()
  pool = new pg.Pool({ connectionString: db.url })
  await migrate(pool, MIGRATIONS_DIR)
  await createUser(pool, "root@example.org", "rootpw-123456", "admin")
  await createUser(pool, "ed@example.org", "editorpw-123456", "editor")
  server = createApiServer(pool, new TileRenderer(new RasterStore("/nonexistent"), "/nonexistent"))
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  rootCookie = await loginCookie("root@example.org", "rootpw-123456")
  editorCookie = await loginCookie("ed@example.org", "editorpw-123456")
})

after(async () => {
  if (!DB_AVAILABLE) return
  server?.close()
  await pool?.end()
  await db?.stop()
})

test("admin routes gate: 403 for non-admins, 401 unauthenticated", { skip: !DB_AVAILABLE }, async () => {
  const asEditor = { headers: { cookie: editorCookie, "content-type": "application/json" } }
  const calls = [
    fetch(`${base}/api/users`, { headers: { cookie: editorCookie } }),
    fetch(`${base}/api/users`, { ...asEditor, method: "POST", body: JSON.stringify({ email: "x@example.org", role: "viewer" }) }),
    fetch(`${base}/api/users/${NO_SUCH_ID}/password`, { ...asEditor, method: "POST" }),
    fetch(`${base}/api/users/${NO_SUCH_ID}/role`, { ...asEditor, method: "PUT", body: JSON.stringify({ role: "viewer" }) }),
    fetch(`${base}/api/users/${NO_SUCH_ID}/disabled`, { ...asEditor, method: "PUT", body: JSON.stringify({ disabled: true }) })
  ]
  for (const res of await Promise.all(calls)) assert.equal(res.status, 403)

  const noAuth = await fetch(`${base}/api/users`)
  assert.equal(noAuth.status, 401)
})

test("list users: full rows, sorted by email", { skip: !DB_AVAILABLE }, async () => {
  const res = await fetch(`${base}/api/users`, { headers: { cookie: rootCookie } })
  assert.equal(res.status, 200)
  const { users } = await res.json()
  assert.deepEqual(
    users.map((u: { email: string }) => u.email),
    ["ed@example.org", "root@example.org"]
  )
  for (const u of users) {
    assert.match(u.id, /^[0-9a-f-]{36}$/)
    assert.ok(["admin", "editor", "viewer"].includes(u.role))
    assert.equal(u.disabled, false)
    assert.ok(!Number.isNaN(Date.parse(u.createdAt)))
  }
})

test("create user: generated password works; duplicates and bad input rejected", { skip: !DB_AVAILABLE }, async () => {
  const asAdmin = { headers: { cookie: rootCookie, "content-type": "application/json" } }
  const created = await fetch(`${base}/api/users`, {
    ...asAdmin,
    method: "POST",
    body: JSON.stringify({ email: "vi@example.org", role: "viewer" })
  })
  assert.equal(created.status, 201)
  const body = await created.json()
  assert.equal(body.user.email, "vi@example.org")
  assert.equal(body.user.role, "viewer")
  assert.match(body.password, /^[A-Za-z0-9_-]{16}$/)
  await loginCookie("vi@example.org", body.password)

  // citext catches case-variant duplicates too
  const dup = await fetch(`${base}/api/users`, {
    ...asAdmin,
    method: "POST",
    body: JSON.stringify({ email: "ROOT@Example.org", role: "viewer" })
  })
  assert.equal(dup.status, 409)

  const badRole = await fetch(`${base}/api/users`, {
    ...asAdmin,
    method: "POST",
    body: JSON.stringify({ email: "y@example.org", role: "owner" })
  })
  assert.equal(badRole.status, 400)

  const badEmail = await fetch(`${base}/api/users`, {
    ...asAdmin,
    method: "POST",
    body: JSON.stringify({ email: "  ", role: "viewer" })
  })
  assert.equal(badEmail.status, 400)
})

test("reset password: old dies, new works, lockout cleared; unknown id 404", { skip: !DB_AVAILABLE }, async () => {
  const vi = await findUser("vi@example.org")
  await pool.query(
    "UPDATE app.users SET failed_logins = 9, locked_until = now() + interval '10 minutes' WHERE id = $1",
    [vi.id]
  )

  const res = await fetch(`${base}/api/users/${vi.id}/password`, { method: "POST", headers: { cookie: rootCookie } })
  assert.equal(res.status, 200)
  const { password } = await res.json()
  assert.match(password, /^[A-Za-z0-9_-]{16}$/)

  const cleared = await pool.query("SELECT failed_logins, locked_until FROM app.users WHERE id = $1", [vi.id])
  assert.equal(cleared.rows[0].failed_logins, 0)
  assert.equal(cleared.rows[0].locked_until, null)
  await loginCookie("vi@example.org", password)

  const unknown = await fetch(`${base}/api/users/${NO_SUCH_ID}/password`, {
    method: "POST",
    headers: { cookie: rootCookie }
  })
  assert.equal(unknown.status, 404)
})

test("role change reaches live sessions without re-login", { skip: !DB_AVAILABLE }, async () => {
  const ed = await findUser("ed@example.org")
  const promote = await fetch(`${base}/api/users/${ed.id}/role`, {
    method: "PUT",
    headers: { cookie: rootCookie, "content-type": "application/json" },
    body: JSON.stringify({ role: "admin" })
  })
  assert.equal(promote.status, 200)

  const me = await fetch(`${base}/api/me`, { headers: { cookie: editorCookie } })
  assert.equal((await me.json()).user.role, "admin")

  const demote = await fetch(`${base}/api/users/${ed.id}/role`, {
    method: "PUT",
    headers: { cookie: rootCookie, "content-type": "application/json" },
    body: JSON.stringify({ role: "editor" })
  })
  assert.equal(demote.status, 200)
  const meAfter = await fetch(`${base}/api/me`, { headers: { cookie: editorCookie } })
  assert.equal((await meAfter.json()).user.role, "editor")
})

test("last active admin cannot be demoted; allowed once another admin exists", { skip: !DB_AVAILABLE }, async () => {
  const root = await findUser("root@example.org")
  const selfDemote = await fetch(`${base}/api/users/${root.id}/role`, {
    method: "PUT",
    headers: { cookie: rootCookie, "content-type": "application/json" },
    body: JSON.stringify({ role: "editor" })
  })
  assert.equal(selfDemote.status, 409)

  // With a second active admin the same demotion goes through (and is reverted)
  const ed = await findUser("ed@example.org")
  for (const [cookie, id, role] of [
    [rootCookie, ed.id, "admin"],
    [rootCookie, root.id, "editor"],
    [editorCookie, root.id, "admin"],
    [rootCookie, ed.id, "editor"]
  ]) {
    const res = await fetch(`${base}/api/users/${id}/role`, {
      method: "PUT",
      headers: { cookie, "content-type": "application/json" },
      body: JSON.stringify({ role })
    })
    assert.equal(res.status, 200)
  }
})

test("disabling the last active admin is refused at the module level", { skip: !DB_AVAILABLE }, async () => {
  // Unreachable over HTTP (the acting admin is always active, so the last-admin
  // case is always the self-disable 400) but the guard protects other callers
  const root = await findUser("root@example.org")
  assert.deepEqual(await setDisabled(pool, root.id, true), { ok: false, reason: "last-admin" })
})

test("admins cannot disable their own account", { skip: !DB_AVAILABLE }, async () => {
  const root = await findUser("root@example.org")
  const res = await fetch(`${base}/api/users/${root.id}/disabled`, {
    method: "PUT",
    headers: { cookie: rootCookie, "content-type": "application/json" },
    body: JSON.stringify({ disabled: true })
  })
  assert.equal(res.status, 400)
})

test("disable revokes sessions and blocks login; enable requires fresh login", { skip: !DB_AVAILABLE }, async () => {
  const vi = await findUser("vi@example.org")
  const viPassword = (
    await (await fetch(`${base}/api/users/${vi.id}/password`, { method: "POST", headers: { cookie: rootCookie } })).json()
  ).password
  const viCookie = await loginCookie("vi@example.org", viPassword)

  const disable = await fetch(`${base}/api/users/${vi.id}/disabled`, {
    method: "PUT",
    headers: { cookie: rootCookie, "content-type": "application/json" },
    body: JSON.stringify({ disabled: true })
  })
  assert.equal(disable.status, 200)
  assert.equal((await disable.json()).user.disabled, true)

  const asDisabled = await fetch(`${base}/api/integrations`, { headers: { cookie: viCookie } })
  assert.equal(asDisabled.status, 401)
  const sessions = await pool.query("SELECT count(*)::int AS n FROM app.auth_sessions WHERE user_id = $1", [vi.id])
  assert.equal(sessions.rows[0].n, 0)
  const login = await fetch(`${base}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "vi@example.org", password: viPassword })
  })
  assert.equal(login.status, 401)

  const enable = await fetch(`${base}/api/users/${vi.id}/disabled`, {
    method: "PUT",
    headers: { cookie: rootCookie, "content-type": "application/json" },
    body: JSON.stringify({ disabled: false })
  })
  assert.equal(enable.status, 200)
  await loginCookie("vi@example.org", viPassword)
})

test("change own password: wrong current rejected without lockout, short rejected, success", { skip: !DB_AVAILABLE }, async () => {
  const asEditor = { headers: { cookie: editorCookie, "content-type": "application/json" } }
  const wrong = await fetch(`${base}/api/me/password`, {
    ...asEditor,
    method: "POST",
    body: JSON.stringify({ currentPassword: "not-it", newPassword: "long-enough-1" })
  })
  assert.equal(wrong.status, 400)
  const counter = await pool.query("SELECT failed_logins FROM app.users WHERE email = 'ed@example.org'")
  assert.equal(counter.rows[0].failed_logins, 0)

  const short = await fetch(`${base}/api/me/password`, {
    ...asEditor,
    method: "POST",
    body: JSON.stringify({ currentPassword: "editorpw-123456", newPassword: "short" })
  })
  assert.equal(short.status, 400)

  const ok = await fetch(`${base}/api/me/password`, {
    ...asEditor,
    method: "POST",
    body: JSON.stringify({ currentPassword: "editorpw-123456", newPassword: "editorpw-654321" })
  })
  assert.equal(ok.status, 200)
  const oldLogin = await fetch(`${base}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "ed@example.org", password: "editorpw-123456" })
  })
  assert.equal(oldLogin.status, 401)
  await loginCookie("ed@example.org", "editorpw-654321")

  const noAuth = await fetch(`${base}/api/me/password`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ currentPassword: "x", newPassword: "long-enough-1" })
  })
  assert.equal(noAuth.status, 401)
})

test("changing your own password ends your other sessions, keeps this one and API tokens", { skip: !DB_AVAILABLE }, async () => {
  const user = await createUser(pool, "multi@example.org", "multi-pass-1", "editor")
  const here = await loginCookie("multi@example.org", "multi-pass-1")
  const elsewhere = await loginCookie("multi@example.org", "multi-pass-1")
  const apiToken = await createApiToken(pool, user.id, "script")

  // A wrong current password changes nothing, sessions included
  const wrong = await fetch(`${base}/api/me/password`, {
    method: "POST",
    headers: { cookie: here, "content-type": "application/json" },
    body: JSON.stringify({ currentPassword: "not-it", newPassword: "multi-pass-2" })
  })
  assert.equal(wrong.status, 400)
  assert.equal(await signedIn(elsewhere), true)

  const ok = await fetch(`${base}/api/me/password`, {
    method: "POST",
    headers: { cookie: here, "content-type": "application/json" },
    body: JSON.stringify({ currentPassword: "multi-pass-1", newPassword: "multi-pass-2" })
  })
  assert.equal(ok.status, 200)
  assert.equal(await signedIn(here), true)
  assert.equal(await signedIn(elsewhere), false)
  // Other users are untouched
  assert.equal(await signedIn(rootCookie), true)
  const viaToken = await fetch(`${base}/api/me`, { headers: { authorization: `Bearer ${apiToken}` } })
  assert.equal(viaToken.status, 200)
})

test("a password change made with an API token ends every session of that user", { skip: !DB_AVAILABLE }, async () => {
  const user = await createUser(pool, "script@example.org", "script-pass-1", "editor")
  const browser = await loginCookie("script@example.org", "script-pass-1")
  const apiToken = await createApiToken(pool, user.id, "script")

  const ok = await fetch(`${base}/api/me/password`, {
    method: "POST",
    headers: { authorization: `Bearer ${apiToken}`, "content-type": "application/json" },
    body: JSON.stringify({ currentPassword: "script-pass-1", newPassword: "script-pass-2" })
  })
  assert.equal(ok.status, 200)
  assert.equal(await signedIn(browser), false)
})

test("an admin reset ends that user's sessions; resetting your own keeps the session doing it", { skip: !DB_AVAILABLE }, async () => {
  await createUser(pool, "target@example.org", "target-pass-1", "viewer")
  const first = await loginCookie("target@example.org", "target-pass-1")
  const second = await loginCookie("target@example.org", "target-pass-1")
  const target = await findUser("target@example.org")

  const reset = await fetch(`${base}/api/users/${target.id}/password`, { method: "POST", headers: { cookie: rootCookie } })
  assert.equal(reset.status, 200)
  assert.equal(await signedIn(first), false)
  assert.equal(await signedIn(second), false)
  assert.equal(await signedIn(rootCookie), true)

  await createUser(pool, "admin2@example.org", "admin2-pass-1", "admin")
  const acting = await loginCookie("admin2@example.org", "admin2-pass-1")
  const other = await loginCookie("admin2@example.org", "admin2-pass-1")
  const self = await findUser("admin2@example.org")
  const own = await fetch(`${base}/api/users/${self.id}/password`, { method: "POST", headers: { cookie: acting } })
  assert.equal(own.status, 200)
  assert.equal(await signedIn(acting), true)
  assert.equal(await signedIn(other), false)
})

test("setPassword with no session to keep ends them all, as the CLI does", { skip: !DB_AVAILABLE }, async () => {
  const user = await createUser(pool, "cli@example.org", "cli-pass-1", "viewer")
  const one = await createAuthSession(pool, user.id)
  const two = await createAuthSession(pool, user.id)

  assert.equal(await setPassword(pool, "nobody@example.org", "whatever-1"), false)
  assert.ok(await getSessionUser(pool, one))

  assert.equal(await setPassword(pool, "cli@example.org", "cli-pass-2"), true)
  assert.equal(await getSessionUser(pool, one), null)
  assert.equal(await getSessionUser(pool, two), null)
})

test("removing an account scrubs the person and keeps what the account saved", { skip: !DB_AVAILABLE }, async () => {
  const asAdmin = { headers: { cookie: rootCookie, "content-type": "application/json" } }
  const created = await (
    await fetch(`${base}/api/users`, { ...asAdmin, method: "POST", body: JSON.stringify({ email: "gone@example.org", role: "editor" }) })
  ).json()
  const id = created.user.id as string
  const cookie = await loginCookie("gone@example.org", created.password)
  const bearer = await createApiToken(pool, id, "laptop")
  await installIntegration(
    pool,
    {
      id: "rm_wells",
      name: { _base: "en", en: "Wells" },
      trigger: {},
      runtime: "python",
      destinations: [{ kind: "table", tableId: "rm_wells_rows", action: "append", columns: [{ id: "site", type: "text" }] }],
      code: "def run(ctx): ...",
      contract: 2
    },
    "ready",
    id
  )
  await pool.query("INSERT INTO app.agent_sessions (kind, user_id, status) VALUES ('assistant', $1, 'finished')", [id])
  await pool.query("INSERT INTO app.ai_usage (day, user_id, tokens) VALUES ('2026-12-01', $1, 700), ('2026-12-02', $1, 50)", [id])
  await pool.query("INSERT INTO app.ai_usage (day, user_id, tokens) VALUES ('2026-12-01', NULL, 300)")
  assert.equal((await listIntegrationVersions(pool, "rm_wells"))[0].createdBy, "gone@example.org")

  // Only an admin may, and not on their own account
  const asEditor = await fetch(`${base}/api/users/${id}`, { method: "DELETE", headers: { cookie: editorCookie } })
  assert.equal(asEditor.status, 403)
  const root = await findUser("root@example.org")
  const own = await fetch(`${base}/api/users/${root.id}`, { method: "DELETE", headers: { cookie: rootCookie } })
  assert.equal(own.status, 400)

  const removed = await fetch(`${base}/api/users/${id}`, { method: "DELETE", headers: { cookie: rootCookie } })
  assert.equal(removed.status, 200)
  // This server runs no session service, so the chat stays, without its owner
  assert.deepEqual(await removed.json(), { sessionsDeleted: 0, sessionsKept: 1 })

  const row = (await pool.query("SELECT * FROM app.users WHERE id = $1", [id])).rows[0]
  assert.equal(row.email, `removed-${id}@removed.invalid`)
  assert.equal(row.password_hash, "removed")
  assert.equal(row.disabled, true)
  assert.equal(row.role, "viewer")
  assert.ok(row.removed_at)
  const left = await pool.query(
    `SELECT (SELECT count(*)::int FROM app.auth_sessions WHERE user_id = $1) AS sessions,
            (SELECT count(*)::int FROM app.api_tokens WHERE user_id = $1) AS tokens,
            (SELECT count(*)::int FROM app.agent_sessions WHERE user_id = $1) AS chats,
            (SELECT count(*)::int FROM app.ai_usage WHERE user_id = $1) AS usage`,
    [id]
  )
  assert.deepEqual(left.rows[0], { sessions: 0, tokens: 0, chats: 0, usage: 0 })
  // The usage moved to the count that belongs to no user, so each day's total is unchanged
  const usage = await pool.query("SELECT day::text, tokens::int FROM app.ai_usage WHERE user_id IS NULL ORDER BY day")
  assert.deepEqual(usage.rows, [
    { day: "2026-12-01", tokens: 1000 },
    { day: "2026-12-02", tokens: 50 }
  ])

  assert.equal(await signedIn(cookie), false)
  const withToken = await fetch(`${base}/api/me`, { headers: { authorization: `Bearer ${bearer}` } })
  assert.equal(withToken.status, 401)
  const login = await fetch(`${base}/api/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "gone@example.org", password: created.password })
  })
  assert.equal(login.status, 401)

  // Gone from the list, and what it saved shows no author
  const listed = (await (await fetch(`${base}/api/users`, { headers: { cookie: rootCookie } })).json()).users
  assert.equal(listed.some((u: { id: string }) => u.id === id), false)
  assert.equal((await listIntegrationVersions(pool, "rm_wells"))[0].createdBy, null)

  // A removed account cannot be brought back, and removing it twice finds nothing
  for (const [method, action, body] of [
    ["PUT", "disabled", { disabled: false }],
    ["PUT", "role", { role: "admin" }],
    ["POST", "password", {}]
  ] as const) {
    const res = await fetch(`${base}/api/users/${id}/${action}`, { ...asAdmin, method, body: JSON.stringify(body) })
    assert.equal(res.status, 404, `${action} on a removed account`)
  }
  const again = await fetch(`${base}/api/users/${id}`, { method: "DELETE", headers: { cookie: rootCookie } })
  assert.equal(again.status, 404)

  // The address is free for a new account
  const recreated = await fetch(`${base}/api/users`, {
    ...asAdmin,
    method: "POST",
    body: JSON.stringify({ email: "gone@example.org", role: "viewer" })
  })
  assert.equal(recreated.status, 201)
  assert.notEqual((await recreated.json()).user.id, id)
})

test("removal deletes the account's AI sessions, and keeps without an owner those that refuse", { skip: !DB_AVAILABLE }, async () => {
  const user = await createUser(pool, "chatty@example.org", "chatty-pass-1", "editor")
  const insert = async (kind: string): Promise<string> =>
    (await pool.query("INSERT INTO app.agent_sessions (kind, user_id, status) VALUES ($1, $2, 'finished') RETURNING id", [kind, user.id]))
      .rows[0].id
  const chat = await insert("assistant")
  const design = await insert("designer")
  const board = await insert("dashboard")
  const services = [
    {
      kind: "assistant",
      deleteSession: async (sessionId: string) =>
        ((await pool.query("DELETE FROM app.agent_sessions WHERE id = $1", [sessionId])).rowCount ?? 0) > 0
    },
    {
      kind: "designer",
      deleteSession: async (): Promise<boolean> => {
        throw new SessionDeleteRefusedError("This session designs integration rm_wells; delete the integration to remove it")
      }
    }
  ]

  assert.deepEqual(await removeAccount(pool, user.id, services), { ok: true, sessionsDeleted: 1, sessionsKept: 2 })
  const rows = await pool.query("SELECT id, user_id FROM app.agent_sessions WHERE id = ANY($1) ORDER BY kind", [[chat, design, board]])
  assert.deepEqual(
    rows.rows.map(r => [r.id, r.user_id]),
    [
      [board, null],
      [design, null]
    ]
  )
})

test("removing the last active admin is refused", { skip: !DB_AVAILABLE }, async () => {
  const root = await findUser("root@example.org")
  const others = await pool.query(
    "UPDATE app.users SET disabled = true WHERE role = 'admin' AND NOT disabled AND id <> $1 RETURNING id",
    [root.id]
  )
  try {
    assert.deepEqual(await removeAccount(pool, root.id, []), { ok: false, reason: "last-admin" })
    assert.equal(await signedIn(rootCookie), true)
  } finally {
    await pool.query("UPDATE app.users SET disabled = false WHERE id = ANY($1)", [others.rows.map(r => r.id)])
  }
})
