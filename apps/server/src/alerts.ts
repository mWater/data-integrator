// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/**
 * Tells operators when an integration starts failing or its data stops
 * arriving, and when it recovers, by posting a message to ALERT_WEBHOOK_URL.
 * Without it someone has to look at the home page or run the health script.
 *
 * A message goes out when an integration's condition changes, not on every
 * sweep: what operators were last told is kept in the settings table, so a
 * source that fails every night is reported once, and again only after it has
 * recovered. Delivery comes before the record is updated, so a message the
 * endpoint did not accept is sent again on the next sweep.
 *
 * The body is {"text": "..."} and nothing else, which the incoming webhooks
 * of Slack, Mattermost, Rocket.Chat and Google Chat accept as it is. Slack
 * reads &, < and > in the text as markup, so they are escaped for a Slack
 * address and left alone for the others, which would show the escapes.
 */

import pg from "pg"
import { LocalizedString } from "@data-integrator/definitions"
import { DEFAULT_SITE_TITLE, getSetting, getSiteTitle, setSetting } from "./settings.js"
import { durationMs } from "./validation.js"

/** Settings key for the condition last reported per integration id. */
const ALERT_STATE_KEY = "alert_state"

/** How long the alert endpoint has to answer. */
const DELIVERY_TIMEOUT_MS = 10_000

/** Longest error text quoted in a message. */
const MAX_ERROR_LENGTH = 300

/**
 * What can be wrong with an integration. failing: its latest finished run
 * failed or timed out. overdue: it declares validation.expectedCadence and
 * has not succeeded within twice that, the rule the home page applies.
 */
export type AlertCondition = "failing" | "overdue"

/** One enabled, installed integration and what, if anything, is wrong with it. */
export interface IntegrationHealth {
  /** Integration id */
  id: string
  /** Name in the definition's authored language */
  name: string
  /** Current condition; null when it is healthy */
  condition: AlertCondition | null
  /** The rest of the sentence that reports the condition, e.g. "failed: 503 from the source" */
  detail: string
}

/** Sends one alert message; the default posts it to the webhook. */
export type AlertSender = (webhookUrl: string, text: string) => Promise<void>

/** The authored-language text of a localized name, or the fallback. */
function baseText(name: LocalizedString | null, fallback: string): string {
  if (!name) return fallback
  const text = (name as unknown as Record<string, unknown>)[name._base]
  return typeof text === "string" && text.trim() !== "" ? text : fallback
}

/**
 * Health of every enabled, installed integration. A run still queued or
 * running decides nothing: an integration that failed stays failing until a
 * run succeeds. One that has never succeeded is overdue once it has been
 * installed for twice its cadence, so a new integration is not reported
 * before its first run could finish.
 */
export async function listIntegrationHealth(pool: pg.Pool, now: Date = new Date()): Promise<IntegrationHealth[]> {
  const result = await pool.query(
    `SELECT i.id, i.definition->'name' AS name, i.definition->'validation'->>'expectedCadence' AS cadence,
            i.created_at, last.status, last.error, ok.finished_at AS last_success_at
     FROM app.integrations i
     LEFT JOIN LATERAL (
       SELECT status, error FROM app.runs
       WHERE integration_id = i.id AND status IN ('succeeded', 'failed', 'timeout')
       ORDER BY scheduled_at DESC LIMIT 1
     ) last ON true
     LEFT JOIN LATERAL (
       SELECT finished_at FROM app.runs
       WHERE integration_id = i.id AND status = 'succeeded'
       ORDER BY finished_at DESC LIMIT 1
     ) ok ON true
     WHERE i.enabled AND i.status = 'ready'
     ORDER BY i.id`
  )
  return result.rows.map(row => {
    const health: IntegrationHealth = { id: row.id, name: baseText(row.name, row.id), condition: null, detail: "" }
    if (row.status === "failed" || row.status === "timeout") {
      const error = String(row.error ?? "").replace(/\s+/g, " ").trim()
      const quoted = error.length > MAX_ERROR_LENGTH ? `${error.slice(0, MAX_ERROR_LENGTH)}…` : error
      health.condition = "failing"
      health.detail = row.status === "timeout" ? "timed out" : quoted ? `failed: ${quoted}` : "failed"
      return health
    }
    const cadence = row.cadence ? durationMs(row.cadence) : null
    if (cadence === null) return health
    const lastSuccess = row.last_success_at as Date | null
    const since = lastSuccess ?? (row.created_at as Date)
    if (now.getTime() - since.getTime() > 2 * cadence) {
      health.condition = "overdue"
      health.detail = lastSuccess
        ? `is overdue: its last successful run was ${lastSuccess.toISOString().slice(0, 16)}Z, and one is expected every ${row.cadence}`
        : `is overdue: it has never run successfully, and a run is expected every ${row.cadence}`
    }
    return health
  })
}

/** True for an incoming-webhook address of Slack (hooks.slack.com, hooks.slack-gov.com). */
function isSlack(webhookUrl: string): boolean {
  try {
    return /(^|\.)slack(-gov)?\.com$/.test(new URL(webhookUrl).hostname)
  } catch {
    return false
  }
}

/**
 * The JSON body posted for a message. For Slack the three characters it
 * treats as markup are escaped the way its API asks, so an error text that
 * quotes HTML or a URL in angle brackets is shown as it is.
 */
export function alertBody(webhookUrl: string, text: string): string {
  const shown = isSlack(webhookUrl) ? text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") : text
  return JSON.stringify({ text: shown })
}

/** Posts an alert message to the webhook. Throws when it is not accepted; the error never quotes the URL, which is a credential. */
export const postAlert: AlertSender = async (webhookUrl, text) => {
  let response: Response
  try {
    response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: alertBody(webhookUrl, text),
      signal: AbortSignal.timeout(DELIVERY_TIMEOUT_MS)
    })
  } catch (err) {
    const name = err instanceof Error ? err.name : ""
    throw new Error(name === "TimeoutError" ? "the alert webhook did not answer in time" : "the alert webhook could not be reached")
  }
  if (!response.ok) throw new Error(`the alert webhook answered ${response.status}`)
}

/**
 * Compares each integration's condition with what was last reported and
 * sends one message covering every change: newly failing, newly overdue,
 * recovered. Returns the number of changes reported. An integration that was
 * disabled or removed while it had a condition is forgotten without a
 * message.
 */
export async function sweepAlerts(
  pool: pg.Pool,
  webhookUrl: string,
  send: AlertSender = postAlert,
  now: Date = new Date()
): Promise<number> {
  const reported = (await getSetting<Record<string, AlertCondition>>(pool, ALERT_STATE_KEY)) ?? {}
  const health = await listIntegrationHealth(pool, now)

  const next: Record<string, AlertCondition> = {}
  const lines: string[] = []
  for (const integration of health) {
    const label = `"${integration.name}" (${integration.id})`
    if (integration.condition) {
      next[integration.id] = integration.condition
      if (reported[integration.id] !== integration.condition) lines.push(`${label} ${integration.detail}`)
    } else if (reported[integration.id]) {
      lines.push(`${label} has recovered`)
    }
  }

  if (lines.length > 0) {
    const title = (await getSiteTitle(pool)) ?? DEFAULT_SITE_TITLE
    await send(webhookUrl, [`${title}:`, ...lines.map(line => `- ${line}`)].join("\n"))
  }
  const changed =
    Object.keys(next).length !== Object.keys(reported).length || Object.keys(next).some(id => next[id] !== reported[id])
  if (changed) await setSetting(pool, ALERT_STATE_KEY, Object.keys(next).length > 0 ? next : null)
  return lines.length
}

/** Sends a message that says the alert webhook works, for an operator setting it up. */
export async function sendTestAlert(pool: pg.Pool, webhookUrl: string, send: AlertSender = postAlert): Promise<void> {
  const title = (await getSiteTitle(pool)) ?? DEFAULT_SITE_TITLE
  await send(webhookUrl, `${title}: this is a test of integration alerts. Nothing is wrong.`)
}
