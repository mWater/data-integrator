// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/**
 * Saved queries: the SQL of an Explore answer kept under a name, so that
 * another system can ask for its current result through the API. The SQL is
 * taken from the stored answer, never from a request, and runs as every
 * Explore and dashboard query does: read-only as sql_engine, under the
 * statement timeout and a row cap. Running one needs no AI model.
 *
 * Each has a link key: a secret that, presented with a request for the
 * query's rows, stands in for signing in, so the link can be pasted into a
 * spreadsheet or another system as it is. The key opens that one query's
 * rows and nothing else, and replacing it cuts off the old link at once.
 */

import { randomBytes, timingSafeEqual } from "node:crypto"
import pg from "pg"
import { executeStoredQueryTable } from "./dashboards/queries.js"

/** Longest name a saved query may have. */
export const SAVED_QUERY_NAME_MAX = 100

/** Longest id made from a name, before a suffix that tells two apart. */
const ID_MAX = 60

/** Most rows one saved query returns; a larger result is refused, not cut short. */
const SAVED_QUERY_MAX_ROWS = 10_000

/** Ids tried for one name before giving up (name, name_2, ...). */
const ID_ATTEMPTS = 50

/** One saved query. */
export interface SavedQuery {
  /** Id in its API path, made from the name when it was saved */
  id: string
  /** Name its author gave it */
  name: string
  /** The single SELECT it runs */
  sql: string
  /** Email of who saved it; null when unknown or the account was removed */
  createdBy: string | null
  /** When it was saved (ISO) */
  createdAt: string
  /** The secret in its link; null in a copy made for someone who may not see the link */
  linkKey: string | null
  /** When its rows were last fetched through the link (ISO); null when never */
  lastFetchedAt: string | null
}

/** The current result of a saved query. */
export interface SavedQueryRows {
  /** Column names in result order */
  columns: string[]
  /** Every row of the result */
  rows: Record<string, unknown>[]
}

/** Why an answer could not be saved. */
export type SaveQueryRefusal = "no-answer" | "bad-name"

/** Maps a saved_queries row, joined to its author, to its API shape. */
function toSavedQuery(row: {
  id: string
  name: string
  sql: string
  created_by: string | null
  created_at: Date
  link_key: string
  last_fetched_at: Date | null
}): SavedQuery {
  return {
    id: row.id,
    name: row.name,
    sql: row.sql,
    createdBy: row.created_by ?? null,
    createdAt: row.created_at.toISOString(),
    linkKey: row.link_key,
    lastFetchedAt: row.last_fetched_at?.toISOString() ?? null
  }
}

const SELECT = `SELECT q.id, q.name, q.sql, u.email AS created_by, q.created_at, q.link_key, q.last_fetched_at
                FROM app.saved_queries q
                LEFT JOIN app.users u ON u.id = q.created_by AND u.removed_at IS NULL`

/** A new link key: 192 random bits, in characters that need no escaping in a URL. */
function newLinkKey(): string {
  return randomBytes(24).toString("base64url")
}

/** The query as someone who may not see its link gets it. */
export function withoutLink(query: SavedQuery): SavedQuery {
  return { ...query, linkKey: null }
}

/** Whether a presented key is this query's link key. */
export function isLinkKey(query: SavedQuery, presented: string): boolean {
  const expected = Buffer.from(query.linkKey ?? "")
  const given = Buffer.from(presented)
  return expected.length > 0 && given.length === expected.length && timingSafeEqual(given, expected)
}

/**
 * The id a name gives: lower-case letters, digits and underscores, starting
 * with a letter, so it reads in a URL as the name does on the page.
 */
export function savedQueryId(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, ID_MAX)
    .replace(/_+$/, "")
  if (slug === "") return "query"
  return /^[a-z]/.test(slug) ? slug : `q_${slug}`
}

/**
 * Saves the SQL of one result of an Explore chat under a name. The chat must
 * be the user's own, or any chat when `anyChat` is set (admins read other
 * people's chats). Returns a refusal when the name is empty or too long, or
 * when there is no such result for this user to save.
 */
export async function saveQueryFromAnswer(
  pool: pg.Pool,
  answer: { sessionId: string; resultId: string },
  name: string,
  user: { id: string; anyChat: boolean }
): Promise<SavedQuery | SaveQueryRefusal> {
  const trimmed = name.trim().replace(/\s+/g, " ")
  if (trimmed === "" || trimmed.length > SAVED_QUERY_NAME_MAX) return "bad-name"
  const found = await pool.query(
    `SELECT client_state->'results'->$2->>'sql' AS sql FROM app.agent_sessions
     WHERE id = $1 AND kind = 'assistant' AND (user_id = $3 OR $4)`,
    [answer.sessionId, answer.resultId, user.id, user.anyChat]
  )
  const sql: string | null = found.rows[0]?.sql ?? null
  if (!sql) return "no-answer"

  const base = savedQueryId(trimmed)
  for (let attempt = 1; attempt <= ID_ATTEMPTS; attempt++) {
    const id = attempt === 1 ? base : `${base}_${attempt}`
    const inserted = await pool.query(
      "INSERT INTO app.saved_queries (id, name, sql, created_by, link_key) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING",
      [id, trimmed, sql, user.id, newLinkKey()]
    )
    if ((inserted.rowCount ?? 0) > 0) return (await getSavedQuery(pool, id))!
  }
  throw new Error(`Too many saved queries are named like "${trimmed}"; choose another name`)
}

/** Every saved query, by name. */
export async function listSavedQueries(pool: pg.Pool): Promise<SavedQuery[]> {
  const result = await pool.query(`${SELECT} ORDER BY lower(q.name), q.id`)
  return result.rows.map(toSavedQuery)
}

/** One saved query, or null when there is none with that id. */
export async function getSavedQuery(pool: pg.Pool, id: string): Promise<SavedQuery | null> {
  const result = await pool.query(`${SELECT} WHERE q.id = $1`, [id])
  return result.rows.length > 0 ? toSavedQuery(result.rows[0]) : null
}

/** Deletes a saved query; false when there was none with that id. */
export async function deleteSavedQuery(pool: pg.Pool, id: string): Promise<boolean> {
  return ((await pool.query("DELETE FROM app.saved_queries WHERE id = $1", [id])).rowCount ?? 0) > 0
}

/**
 * Gives a saved query a new link key, so its old link stops answering at
 * once. Returns the query with the new key, or null when there is none with
 * that id.
 */
export async function replaceSavedQueryLink(pool: pg.Pool, id: string): Promise<SavedQuery | null> {
  const updated = await pool.query("UPDATE app.saved_queries SET link_key = $2, last_fetched_at = NULL WHERE id = $1", [id, newLinkKey()])
  return (updated.rowCount ?? 0) > 0 ? getSavedQuery(pool, id) : null
}

/** Records that a saved query's rows were just fetched through its link. */
export async function noteLinkFetched(pool: pg.Pool, id: string): Promise<void> {
  await pool.query("UPDATE app.saved_queries SET last_fetched_at = now() WHERE id = $1", [id])
}

/**
 * Runs a saved query now and returns its whole result. Throws with a message
 * safe to show the caller when the SQL fails (a table it reads was removed),
 * runs out of time, or returns more rows than the cap.
 */
export async function runSavedQuery(pool: pg.Pool, query: SavedQuery): Promise<SavedQueryRows> {
  return executeStoredQueryTable(pool, { name: query.id, sql: query.sql, params: [], maxRows: SAVED_QUERY_MAX_ROWS }, {})
}
