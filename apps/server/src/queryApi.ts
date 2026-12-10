// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

import pg from "pg"
import { LocalizedString, ColumnSpec, FilterSpec } from "@data-integrator/definitions"
import { jsonNumberTypes } from "./db.js"
import { buildWhere, tableColumns } from "./materialize.js"

/** Hard cap on rows per request; page with limit/offset beyond it. */
const MAX_LIMIT = 10_000

/** Default rows per request. */
const DEFAULT_LIMIT = 1000

/**
 * Fields a rows query adds to each row when asked for its origin: the
 * integration that wrote the row, the run that loaded it, and when that run
 * finished. Column ids start with a letter, so none can collide.
 */
export const ORIGIN_COLUMNS = ["_integration_id", "_run_id", "_loaded_at"] as const

/** One table of the harmonized dataset as the API describes it. */
export interface TableInfo {
  /** Table id (the name under /api/tables) */
  tableId: string
  /** Integration that writes it */
  integrationId: string
  /** Display name from the destination spec */
  name?: LocalizedString
  /** Catalog description from the destination spec */
  description?: LocalizedString
  /** Declared column specs (names, types, units, enums) */
  columns: ColumnSpec[]
}

/** A rows query parsed from the request. */
export interface RowsQuery {
  /** Columns to return; absent = all data columns */
  columns?: string[]
  /** Row filter (FilterSpec, same vocabulary as definition inputs) */
  where?: FilterSpec
  /** Sort: column name, optionally suffixed .desc */
  order?: string
  /** Max rows (capped) */
  limit?: number
  /** Skip rows for paging */
  offset?: number
  /** Adds each row's origin (ORIGIN_COLUMNS) after the selected columns */
  origin?: boolean
}

/** Result of a rows query. */
export interface RowsResult {
  /** Column names in result order; the origin fields come last when asked for */
  columns: string[]
  /**
   * The rows. Geometry cells are GeoJSON objects; integer cells are numbers,
   * except a value beyond what a double holds exactly, which stays text.
   */
  rows: Record<string, unknown>[]
  /** Names of geometry columns (for geojson rendering) */
  geometryColumns: string[]
}

/** Lists the queryable tables with their declared schemas. */
export async function listTables(pool: pg.Pool): Promise<TableInfo[]> {
  const result = await pool.query("SELECT id, integration_id, spec FROM app.data_tables ORDER BY id")
  return result.rows.map(row => ({
    tableId: row.id,
    integrationId: row.integration_id,
    name: row.spec?.name,
    description: row.spec?.description,
    columns: (row.spec?.columns as ColumnSpec[]) ?? []
  }))
}

/**
 * Runs one filtered read over a data table. Read-only, statement-timeout
 * bound, row-capped. Throws Error with a client-safe message on bad input;
 * returns null when the table does not exist.
 */
export async function queryRows(pool: pg.Pool, tableId: string, query: RowsQuery): Promise<RowsResult | null> {
  const columns = await tableColumns(pool, tableId)
  if (columns.length === 0) return null

  const dataColumns = columns.filter(c => c.name !== "_id" && c.name !== "_run_id")
  const selected = query.columns ?? dataColumns.map(c => c.name)
  for (const name of selected) {
    if (!dataColumns.some(c => c.name === name)) throw new Error(`No column ${name} in ${tableId}`)
  }
  const geometryColumns = dataColumns.filter(c => c.isGeometry).map(c => c.name)

  const dateColumns = dataColumns.filter(c => c.isDate).map(c => c.name)
  const selectList = selected
    .map(name => {
      if (geometryColumns.includes(name)) return `ST_AsGeoJSON("${name}")::json AS "${name}"`
      if (dateColumns.includes(name)) return `"${name}"::text AS "${name}"`
      return `"${name}"`
    })
    .join(", ")
  // The run is read through a lateral subquery that exposes only the two
  // origin names, so a data column called status or error stays unambiguous
  const originSelect = query.origin ? `, o."_integration_id", "_run_id", o."_loaded_at"` : ""
  const originJoin = query.origin
    ? ` LEFT JOIN LATERAL (
         SELECT r.integration_id AS "_integration_id", r.finished_at AS "_loaded_at"
         FROM app.runs r WHERE r.id = t."_run_id"
       ) o ON true`
    : ""
  const { whereSql, params } = buildWhere(query.where ?? [], columns)

  let orderSql = `"_id"`
  if (query.order) {
    const desc = query.order.endsWith(".desc")
    const column = desc ? query.order.slice(0, -5) : query.order.replace(/\.asc$/, "")
    if (!dataColumns.some(c => c.name === column)) throw new Error(`No column ${column} to order by`)
    orderSql = `"${column}"${desc ? " DESC" : ""}`
  }
  const limit = Math.min(Math.max(1, query.limit ?? DEFAULT_LIMIT), MAX_LIMIT)
  const offset = Math.max(0, query.offset ?? 0)

  const client = await pool.connect()
  try {
    await client.query("BEGIN TRANSACTION READ ONLY")
    await client.query("SET LOCAL statement_timeout = '30s'")
    const result = await client.query({
      text: `SELECT ${selectList}${originSelect} FROM data."${tableId}" t${originJoin}${whereSql ? ` WHERE ${whereSql}` : ""}
       ORDER BY ${orderSql} LIMIT ${limit} OFFSET ${offset}`,
      values: params,
      types: jsonNumberTypes
    })
    const resultColumns = query.origin ? [...selected, ...ORIGIN_COLUMNS] : selected
    return { columns: resultColumns, rows: result.rows, geometryColumns }
  } finally {
    await client.query("ROLLBACK").catch(() => {})
    client.release()
  }
}

/** One run as the API describes it: what loaded a row, from what, and when. */
export interface RunInfo {
  /** Run id, as rows carry it in _run_id */
  id: string
  /** Integration the run belongs to */
  integrationId: string
  /** What started it: cron, webhook, manual or rebuild */
  trigger: string
  /** queued, running, succeeded, failed or timeout */
  status: string
  /** Start time (ISO 8601); null while queued */
  startedAt: string | null
  /** Finish time (ISO 8601); null until the run ends */
  finishedAt: string | null
  /** Version of the integration's definition that ran; null unless the run succeeded */
  definitionVersion: number | null
  /** What the run read: area of interest, settings, input snapshots and file versions */
  inputs: unknown
  /** Rows and snapshots the run loaded, recorded on success */
  stats: unknown
  /** Error message of a failed run */
  error: string | null
  /** Data-quality findings from the definition's validation rules; null when none */
  flags: unknown
}

/**
 * One run of an installed integration by id, or null. A design session's
 * trial runs load nothing into the dataset and are not served. redact drops
 * the names of the uploaded files the run read, which can carry personal
 * data, as the file listing does.
 */
export async function getRun(pool: pg.Pool, runId: string, options: { redact: boolean }): Promise<RunInfo | null> {
  const result = await pool.query(
    `SELECT id, integration_id, trigger, status, started_at, finished_at, definition_version, inputs, stats, error, flags
     FROM app.runs WHERE id = $1 AND integration_id IS NOT NULL`,
    [runId]
  )
  if (result.rows.length === 0) return null
  const row = result.rows[0]
  return {
    id: row.id,
    integrationId: row.integration_id,
    trigger: row.trigger,
    status: row.status,
    startedAt: row.started_at ? row.started_at.toISOString() : null,
    finishedAt: row.finished_at ? row.finished_at.toISOString() : null,
    definitionVersion: row.definition_version ?? null,
    inputs: options.redact ? withoutFilenames(row.inputs ?? null) : (row.inputs ?? null),
    stats: row.stats ?? null,
    error: row.error ?? null,
    flags: row.flags ?? null
  }
}

/** A run's recorded inputs with the filename of every file version it read set to null. */
function withoutFilenames(inputs: unknown): unknown {
  if (!isRecord(inputs) || !isRecord(inputs.files)) return inputs
  const files = Object.fromEntries(
    Object.entries(inputs.files).map(([slotId, file]) => [slotId, isRecord(file) ? { ...file, filename: null } : file])
  )
  return { ...inputs, files }
}

/** True for a plain JSON object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/** Renders a rows result as CSV text. */
export function rowsToCsv(result: RowsResult): string {
  const cell = (value: unknown): string => {
    if (value === null || value === undefined) return ""
    const text =
      value instanceof Date ? value.toISOString() : typeof value === "object" ? JSON.stringify(value) : String(value)
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  const lines = [result.columns.join(",")]
  for (const row of result.rows) lines.push(result.columns.map(name => cell(row[name])).join(","))
  return lines.join("\n") + "\n"
}

/**
 * Renders a rows result as a GeoJSON FeatureCollection using the first
 * geometry column; remaining columns become feature properties.
 */
export function rowsToGeoJson(result: RowsResult): object {
  const geometryColumn = result.geometryColumns.find(name => result.columns.includes(name))
  if (!geometryColumn) throw new Error("Table has no geometry column selected; use format=json or csv")
  return {
    type: "FeatureCollection",
    features: result.rows.map(row => ({
      type: "Feature",
      geometry: row[geometryColumn] ?? null,
      properties: Object.fromEntries(
        result.columns.filter(name => name !== geometryColumn).map(name => [name, row[name]])
      )
    }))
  }
}

/** Parses a rows query from URL search params. Throws on malformed input. */
export function parseRowsQuery(params: URLSearchParams): RowsQuery {
  const query: RowsQuery = {}
  const columns = params.get("columns")
  if (columns) query.columns = columns.split(",").map(s => s.trim())
  const where = params.get("where")
  if (where) {
    const parsed = JSON.parse(where)
    query.where = Array.isArray(parsed) ? parsed : [parsed]
  }
  const order = params.get("order")
  if (order) query.order = order
  const limit = params.get("limit")
  if (limit) {
    query.limit = Number(limit)
    if (!Number.isInteger(query.limit)) throw new Error("limit must be a whole number")
  }
  const offset = params.get("offset")
  if (offset) {
    query.offset = Number(offset)
    if (!Number.isInteger(query.offset) || query.offset < 0) throw new Error("offset must be a whole number, at least 0")
  }
  const origin = params.get("origin")
  if (origin !== null) {
    if (origin !== "true" && origin !== "false") throw new Error("origin must be true or false")
    query.origin = origin === "true"
  }
  return query
}
