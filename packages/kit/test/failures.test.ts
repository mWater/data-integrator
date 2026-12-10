// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/** Unit tests for the shell's failure reporting: the failed-query list and the text of a thrown value. */

import assert from "node:assert/strict"
import { test } from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { queryFailures, setQueryFailure, subscribeQueryFailures } from "../src/failures.js"
import { FrameContext } from "../src/hooks.js"
import { QueryFailureNotice, thrownText } from "../src/mount.js"
import { lightTheme } from "../src/theme.js"

/** The notice's text as the shell renders it for the current failures. */
function noticeText(): string {
  const init = { locale: "en", theme: lightTheme, meta: { tables: {} }, layers: [] }
  const html = renderToStaticMarkup(
    createElement(FrameContext.Provider, { value: init }, createElement(QueryFailureNotice))
  )
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
}

test("a failed query is listed until its call fetches again or unmounts", () => {
  let changes = 0
  const unsubscribe = subscribeQueryFailures(() => changes++)
  assert.deepEqual(queryFailures(), [])
  assert.equal(noticeText(), "")

  setQueryFailure("call-1", { name: "monthly", message: "column r.rain_mm does not exist" })
  assert.deepEqual(queryFailures(), [{ name: "monthly", message: "column r.rain_mm does not exist" }])
  assert.equal(changes, 1)
  assert.equal(
    noticeText(),
    "This dashboard could not load some of its data. Query monthly: column r.rain_mm does not exist"
  )

  // Clearing a call that has no failure changes nothing, so nothing re-renders
  const before = queryFailures()
  setQueryFailure("call-2", null)
  assert.equal(queryFailures(), before)
  assert.equal(changes, 1)

  setQueryFailure("call-1", null)
  assert.deepEqual(queryFailures(), [])
  assert.equal(changes, 2)
  assert.equal(noticeText(), "")
  unsubscribe()
})

test("two calls of one failed query are one line; different failures are each listed", () => {
  const failure = { name: "monthly", message: "canceling statement due to statement timeout" }
  setQueryFailure("chart", failure)
  setQueryFailure("table", { ...failure })
  setQueryFailure("map", { name: "sites", message: "relation \"sites\" does not exist" })
  assert.deepEqual(queryFailures(), [failure, { name: "sites", message: "relation \"sites\" does not exist" }])

  // The line stays while either call still has the failure
  setQueryFailure("chart", null)
  assert.deepEqual(queryFailures().map((f) => f.name), ["monthly", "sites"])
  setQueryFailure("table", null)
  setQueryFailure("map", null)
  assert.deepEqual(queryFailures(), [])
})

test("whatever a dashboard throws has text to show", () => {
  assert.equal(thrownText(new TypeError("Cannot read properties of null (reading 'map')")), "Cannot read properties of null (reading 'map')")
  // useQuery's error is a string, and `throw error` is valid JavaScript
  assert.equal(thrownText("column r.rain_mm does not exist"), "column r.rain_mm does not exist")
  assert.equal(thrownText(new Error("")), "no error message was given")
  assert.equal(thrownText(undefined), "no error message was given")
  assert.equal(thrownText(null), "no error message was given")
  assert.equal(thrownText(404), "404")
})
