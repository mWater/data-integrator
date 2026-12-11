// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

import { randomBytes } from "node:crypto"
import pg from "pg"
import { AuthUser, hashPassword, setPasswordById } from "./auth.js"
import type { AgentService } from "./agent/service.js"
import { SessionDeleteRefusedError } from "./agent/types.js"

/** One user as the admin management UI sees it. */
export interface ManagedUser {
  /** User id */
  id: string
  /** Login email */
  email: string
  /** Role: admin, editor, or viewer */
  role: AuthUser["role"]
  /** Whether sign-in is blocked */
  disabled: boolean
  /** Creation time (ISO) */
  createdAt: string
}

/** Outcome of a guarded user mutation. */
export type UserUpdateResult =
  | { ok: true; user: ManagedUser }
  | { ok: false; reason: "not-found" | "last-admin" }

/** What account removal needs of a session service: which kind it runs, and its delete. */
export type SessionRemover = Pick<AgentService, "kind" | "deleteSession">

/** Outcome of removing an account. */
export type AccountRemovalResult =
  | {
      ok: true
      /** AI sessions of the account that were deleted */
      sessionsDeleted: number
      /** AI sessions that stay, no longer linked to the account */
      sessionsKept: number
    }
  | { ok: false; reason: "not-found" | "last-admin" }

/** Random initial password (16 URL-safe chars), matching the CLI. */
export function generatePassword(): string {
  return randomBytes(12).toString("base64url")
}

/** Maps a users row to its API shape. */
function toManagedUser(row: {
  id: string
  email: string
  role: AuthUser["role"]
  disabled: boolean
  created_at: Date
}): ManagedUser {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    disabled: row.disabled,
    createdAt: row.created_at.toISOString()
  }
}

/**
 * Creates a user with a generated password and returns both; the password is
 * shown once and never stored in the clear. Throws on duplicate email.
 */
export async function createManagedUser(
  pool: pg.Pool,
  email: string,
  role: AuthUser["role"]
): Promise<{ user: ManagedUser; password: string }> {
  const password = generatePassword()
  const result = await pool.query(
    `INSERT INTO app.users (email, password_hash, role) VALUES ($1, $2, $3)
     RETURNING id, email, role, disabled, created_at`,
    [email, await hashPassword(password), role]
  )
  return { user: toManagedUser(result.rows[0]), password }
}

/** All users, by email; removed accounts are left out. */
export async function listUsers(pool: pg.Pool): Promise<ManagedUser[]> {
  const result = await pool.query(
    "SELECT id, email, role, disabled, created_at FROM app.users WHERE removed_at IS NULL ORDER BY lower(email)"
  )
  return result.rows.map(toManagedUser)
}

/**
 * Applies a role or disabled change unless it would leave the deployment with
 * no active admin. Locks the active-admin rows so concurrent demotions cannot
 * each see the other admin as still standing. A removed account is not found.
 */
async function guardedUpdate(
  pool: pg.Pool,
  id: string,
  wouldRemoveAdmin: (target: { role: AuthUser["role"]; disabled: boolean }) => boolean,
  update: (client: pg.PoolClient) => Promise<pg.QueryResult>
): Promise<UserUpdateResult> {
  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    const admins = await client.query("SELECT id FROM app.users WHERE role = 'admin' AND NOT disabled FOR UPDATE")
    const target = await client.query(
      "SELECT id, role, disabled FROM app.users WHERE id = $1 AND removed_at IS NULL",
      [id]
    )
    if (target.rows.length === 0) {
      await client.query("ROLLBACK")
      return { ok: false, reason: "not-found" }
    }
    const row = target.rows[0]
    const isActiveAdmin = row.role === "admin" && !row.disabled
    if (isActiveAdmin && wouldRemoveAdmin(row) && !admins.rows.some(a => a.id !== id)) {
      await client.query("ROLLBACK")
      return { ok: false, reason: "last-admin" }
    }
    const updated = await update(client)
    await client.query("COMMIT")
    return { ok: true, user: toManagedUser(updated.rows[0]) }
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {})
    throw err
  } finally {
    client.release()
  }
}

/** Changes a user's role; refuses to demote the last active admin. */
export async function setRole(pool: pg.Pool, id: string, role: AuthUser["role"]): Promise<UserUpdateResult> {
  return guardedUpdate(
    pool,
    id,
    () => role !== "admin",
    client =>
      client.query(
        `UPDATE app.users SET role = $2, updated_at = now()
         WHERE id = $1 RETURNING id, email, role, disabled, created_at`,
        [id, role]
      )
  )
}

/**
 * Disables or enables a user; refuses to disable the last active admin.
 * Disabling also revokes the user's sessions so re-enabling requires a fresh
 * sign-in. Enabling restarts the inactivity clock, so the account policy's
 * sweep does not disable it again before the user can sign in.
 */
export async function setDisabled(pool: pg.Pool, id: string, disabled: boolean): Promise<UserUpdateResult> {
  return guardedUpdate(
    pool,
    id,
    () => disabled,
    async client => {
      if (disabled) await client.query("DELETE FROM app.auth_sessions WHERE user_id = $1", [id])
      return client.query(
        `UPDATE app.users SET disabled = $2, updated_at = now(),
           last_active_at = CASE WHEN $2 THEN last_active_at ELSE now() END
         WHERE id = $1 RETURNING id, email, role, disabled, created_at`,
        [id, disabled]
      )
    }
  )
}

/**
 * Sets a fresh generated password (clearing any lockout) and returns it, or
 * null if no such user. The user's sessions end with the old password;
 * `keepToken` is the session of the admin doing the reset, which survives
 * when they reset their own password.
 */
export async function resetPassword(pool: pg.Pool, id: string, keepToken: string | null = null): Promise<string | null> {
  const password = generatePassword()
  return (await setPasswordById(pool, id, password, keepToken)) ? password : null
}

/**
 * Removes an account: what identifies the person goes, and what the account
 * saved stays. Its sign-in sessions, API tokens and AI sessions are deleted,
 * its email and password are replaced with values nobody can sign in with,
 * and its daily AI usage moves to the count that belongs to no user, so the
 * deployment's totals do not change. The row stays, because versions, uploads
 * and published dashboards refer to it; they then show no author.
 *
 * An AI session its service refuses to delete (a design session that belongs
 * to an installed integration, or one with a run in progress) stays without
 * its link to the account, and so does a session of a kind that has no
 * service here. Refuses to remove the last active admin.
 *
 * The account is closed first, then its sessions are deleted, then it is
 * scrubbed. A failure part-way leaves it disabled and not yet removed, and
 * removing it again finishes the work.
 */
export async function removeAccount(pool: pg.Pool, id: string, services: SessionRemover[]): Promise<AccountRemovalResult> {
  const closed = await guardedUpdate(
    pool,
    id,
    () => true,
    async client => {
      await client.query("DELETE FROM app.auth_sessions WHERE user_id = $1", [id])
      await client.query("DELETE FROM app.api_tokens WHERE user_id = $1", [id])
      return client.query(
        `UPDATE app.users SET disabled = true, updated_at = now()
         WHERE id = $1 RETURNING id, email, role, disabled, created_at`,
        [id]
      )
    }
  )
  if (!closed.ok) return closed

  const sessions = await pool.query("SELECT id, kind FROM app.agent_sessions WHERE user_id = $1", [id])
  let sessionsDeleted = 0
  for (const session of sessions.rows) {
    const service = services.find(candidate => candidate.kind === session.kind)
    if (!service) continue
    try {
      if (await service.deleteSession(session.id)) sessionsDeleted++
    } catch (err) {
      if (!(err instanceof SessionDeleteRefusedError)) throw err
    }
  }

  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    const kept = await client.query("UPDATE app.agent_sessions SET user_id = NULL WHERE user_id = $1", [id])
    await client.query(
      `WITH moved AS (DELETE FROM app.ai_usage WHERE user_id = $1 RETURNING day, tokens)
       INSERT INTO app.ai_usage (day, user_id, tokens) SELECT day, NULL, tokens FROM moved
       ON CONFLICT (day, user_id) DO UPDATE SET tokens = app.ai_usage.tokens + EXCLUDED.tokens`,
      [id]
    )
    // The .invalid domain is reserved, so the placeholder can never be a real address
    await client.query(
      `UPDATE app.users SET email = 'removed-' || id || '@removed.invalid', password_hash = 'removed', role = 'viewer',
         disabled = true, failed_logins = 0, locked_until = NULL, ai_acknowledged_at = NULL,
         removed_at = now(), updated_at = now()
       WHERE id = $1`,
      [id]
    )
    await client.query("COMMIT")
    return { ok: true, sessionsDeleted, sessionsKept: kept.rowCount ?? 0 }
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {})
    throw err
  } finally {
    client.release()
  }
}
