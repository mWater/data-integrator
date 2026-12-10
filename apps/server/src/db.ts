// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

import pg from "pg"

/** Creates a connection pool from a Postgres URL. */
export function createPool(databaseUrl: string): pg.Pool {
  return new pg.Pool({ connectionString: databaseUrl, max: 10 })
}

/** Postgres type OID of bigint, the type behind integer columns and count(). */
const INT8_OID = 20

/** Postgres type OID of numeric, the type of sum() over bigint, avg() and round(). */
const NUMERIC_OID = 1700

/** A bigint as a JSON number when a double holds it exactly; otherwise its text. */
function parseInt8(value: string): number | string {
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) ? parsed : value
}

/**
 * A numeric as a JSON number. A whole number too large for a double to hold
 * exactly keeps its text, as do NaN and the infinities, which JSON cannot
 * carry; a fraction is rounded to the nearest double.
 */
function parseNumeric(value: string): number | string {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return value
  if (/^-?\d+$/.test(value) && !Number.isSafeInteger(parsed)) return value
  return parsed
}

/**
 * Type parsers for a query whose rows leave the server as JSON: the tables
 * API and stored queries. The driver hands bigint and numeric values over as
 * text, which is safe for any value but makes every client convert whole
 * numbers itself. Pass as the `types` of a query; queries that do not are
 * unaffected.
 */
export const jsonNumberTypes: pg.CustomTypesConfig = {
  getTypeParser: ((oid: number, format?: "text" | "binary") => {
    if (format !== "binary" && oid === INT8_OID) return parseInt8
    if (format !== "binary" && oid === NUMERIC_OID) return parseNumeric
    return pg.types.getTypeParser(oid, format as "text")
  }) as typeof pg.types.getTypeParser
}
