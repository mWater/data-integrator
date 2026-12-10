// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/** One-line summaries of run errors: which line of a stack trace is quoted. */

import { test } from "node:test"
import assert from "node:assert/strict"
import { summarizeRunError } from "../src/runError.js"

test("a one-line error is quoted as it is, and cut when too long", () => {
  assert.equal(summarizeRunError("400 Bad Request from www.gdacs.org", 300), "400 Bad Request from www.gdacs.org")
  assert.equal(summarizeRunError("  Rows for  undeclared table x \n", 300), "Rows for undeclared table x")
  assert.equal(summarizeRunError("abcdefghij", 4), "abcd…")
  assert.equal(summarizeRunError(null, 300), "")
  assert.equal(summarizeRunError(" \n ", 300), "")
})

test("a Python traceback is summarized by how the job ended and its last exception", () => {
  const error = [
    "exit code 1",
    "Traceback (most recent call last):",
    '  File "/tmp/_integration.py", line 9, in run',
    "    value = row['level']",
    "KeyError: 'level'",
    "",
    "During handling of the above exception, another exception occurred:",
    "",
    "Traceback (most recent call last):",
    '  File "/tmp/_integration.py", line 11, in run',
    '    raise ValueError("row 3 has no level column")',
    "ValueError: row 3 has no level column"
  ].join("\n")
  assert.equal(summarizeRunError(error, 300), "exit code 1: ValueError: row 3 has no level column")
  assert.equal(
    summarizeRunError("exit code 1\nTraceback (most recent call last):\nrequests.exceptions.HTTPError: 503 Server Error: Service Unavailable for url: https://example.org/", 300),
    "exit code 1: requests.exceptions.HTTPError: 503 Server Error: Service Unavailable for url: https://example.org/"
  )
})

test("a Node stack is summarized by its error line, not its last frame", () => {
  const error = ["exit code 1", "TypeError: rows.map is not a function", "    at run (file:///tmp/_integration.mjs:4:15)", "    at async file:///harness/harness.mjs:105:18"].join("\n")
  assert.equal(summarizeRunError(error, 300), "exit code 1: TypeError: rows.map is not a function")
})

test("with no exception line the last line is quoted", () => {
  assert.equal(summarizeRunError("exit code 2\nusage: gdalwarp [options]\nno such file: in.tif", 300), "exit code 2: no such file: in.tif")
})
