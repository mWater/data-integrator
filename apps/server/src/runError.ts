// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/**
 * One-line summary of a failed run's error, for the places that have room
 * for one line: an alert message, the home page's failure banner. A job that
 * crashes leaves "exit code 1" and then a stack trace, where the line that
 * says what went wrong is the exception, near the end; the start of the text
 * is the least useful part to quote.
 */

/** A line that names an exception: "RuntimeError: …", "requests.exceptions.HTTPError: …", "TypeError: …". */
const EXCEPTION_LINE = /^[\w.]*(Error|Exception)\b[^:]*:\s*\S/

/**
 * The error as one line of at most maxLength characters. A single-line error
 * is returned as it is. Of a multi-line one, the first line (how the job
 * ended) and the last line that names an exception are kept, or the last
 * line when none does.
 */
export function summarizeRunError(error: string | null | undefined, maxLength: number): string {
  const lines = (error ?? "").split("\n").map(line => line.replace(/\s+/g, " ").trim()).filter(line => line !== "")
  if (lines.length === 0) return ""
  let summary = lines[0]
  if (lines.length > 1) {
    const cause = [...lines].reverse().find(line => EXCEPTION_LINE.test(line)) ?? lines[lines.length - 1]
    if (cause !== lines[0]) summary = `${lines[0]}: ${cause}`
  }
  return summary.length > maxLength ? `${summary.slice(0, maxLength)}…` : summary
}
