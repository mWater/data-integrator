// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/**
 * Saving an Explore answer as an API query: the context that tells result
 * blocks which chat they belong to, the dialog that names the query, and the
 * pieces that show its link and how to use it, shared with the list of saved
 * queries.
 */

import { createContext, useEffect, useState } from "react"
import { SavedQuery, saveQuery } from "./api.js"

/**
 * The Explore chat whose result blocks can be saved as API queries. Null
 * where saving is not offered: outside a chat, and for viewers.
 */
export const SaveQueryContext = createContext<{ sessionId: string } | null>(null)

/** Formats a saved query's link can return. */
export type LinkFormat = "csv" | "json"

/**
 * A saved query's link on this deployment: the address that returns its
 * current rows with no sign-in, because it carries the query's key. Empty
 * for a query whose key this user does not get.
 */
export function savedQueryLink(query: SavedQuery, format: LinkFormat): string {
  if (!query.linkKey) return ""
  return `${window.location.origin}/api/queries/${query.id}/rows?format=${format}&key=${query.linkKey}`
}

/**
 * Puts text on the clipboard. The Clipboard API exists only on secure
 * origins, so a deployment reached over plain HTTP falls back to copying
 * from a field made for the purpose. Returns whether the text was copied.
 */
async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    const field = document.createElement("textarea")
    field.value = value
    field.setAttribute("readonly", "")
    field.style.position = "fixed"
    field.style.opacity = "0"
    document.body.appendChild(field)
    field.select()
    try {
      return document.execCommand("copy")
    } catch {
      return false
    } finally {
      field.remove()
    }
  }
}

/** Props for a copy button. */
interface CopyButtonProps {
  /** What it copies */
  value: string
  /** What it says until pressed */
  label: string
}

/** A button that copies a value and says so for a moment. */
export function CopyButton({ value, label }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  return (
    <button
      type="button"
      className="secondary copy-button"
      onClick={() => void copyText(value).then(setCopied)}
    >
      {copied ? T`Copied` : label}
    </button>
  )
}

/** A saved query's link on one line, as CSV or JSON by choice, with a button that copies it. */
export function QueryLink({ query }: { query: SavedQuery }) {
  const [format, setFormat] = useState<LinkFormat>("csv")
  const link = savedQueryLink(query, format)
  return (
    <div className="query-link">
      <div className="query-link-format" role="group" aria-label={T`Format`}>
        <button type="button" className={format === "csv" ? "" : "secondary"} aria-pressed={format === "csv"} onClick={() => setFormat("csv")}>
          CSV
        </button>
        <button type="button" className={format === "json" ? "" : "secondary"} aria-pressed={format === "json"} onClick={() => setFormat("json")}>
          JSON
        </button>
      </div>
      <code className="query-link-value" title={link}>{link}</code>
      <CopyButton value={link} label={T`Copy link`} />
    </div>
  )
}

/**
 * Where a saved query's link goes: the few steps for a spreadsheet, a
 * reporting tool and a script. The formula and the command hold the whole
 * link, so each is offered to copy and not spelled out.
 */
export function LinkRecipes({ query }: { query: SavedQuery }) {
  const csv = savedQueryLink(query, "csv")
  return (
    <div className="link-recipes">
      <h3>{T`Use it in`}</h3>
      <dl>
        <dt>Excel</dt>
        <dd>{T`Data → From Web, then paste the CSV link.`}</dd>
        <dt>Google Sheets</dt>
        <dd>
          <span>
            {T`Put this formula in a cell:`} <code>=IMPORTDATA("…")</code>.{" "}
            {T`It works when this site can be reached from the internet.`}
          </span>
          <CopyButton value={`=IMPORTDATA("${csv}")`} label={T`Copy formula`} />
        </dd>
        <dt>Power BI</dt>
        <dd>{T`Get data → Web, then paste the CSV link.`}</dd>
        <dt>{T`A script`}</dt>
        <dd>
          <span><code>curl "…"</code></span>
          <CopyButton value={`curl "${csv}"`} label={T`Copy command`} />
        </dd>
      </dl>
    </div>
  )
}

/** A saved query's link, who can read through it, and how to use it: the body shared by the save dialog and the list. */
export function QueryLinkDetails({ query }: { query: SavedQuery }) {
  return (
    <>
      <QueryLink query={query} />
      <p className="dim">{T`Anyone with this link can read this result, and nothing else. No sign-in is needed.`}</p>
      <LinkRecipes query={query} />
    </>
  )
}

/** Props for the save dialog. */
interface SaveQueryDialogProps {
  /** The Explore chat holding the result */
  sessionId: string
  /** The result whose SQL is saved */
  resultId: string
  /** Name offered to start with, from the block's title */
  suggestedName: string
  /** Closes the dialog */
  onClose: () => void
}

/** Names an answer's query and saves it, then shows the link that returns its current rows and how to use it. */
export function SaveQueryDialog({ sessionId, resultId, suggestedName, onClose }: SaveQueryDialogProps) {
  const [name, setName] = useState(suggestedName)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<SavedQuery | null>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [onClose])

  async function submit() {
    if (busy || !name.trim()) return
    setError(null)
    setBusy(true)
    try {
      setSaved((await saveQuery(sessionId, resultId, name)).query)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="modal-backdrop" onClick={onClose} />
      <div className="confirm-dialog save-query-dialog" role="dialog" aria-modal="true" aria-label={T`Save as API query`}>
        <h2>{T`Save as API query`}</h2>
        {saved ? (
          <>
            <p>{T`“${saved.name}” is saved. This link returns its current result every time it is opened:`}</p>
            <QueryLinkDetails query={saved} />
            <p>
              {T`It is listed on the Explore page, where its link can be replaced and it can be deleted:`}{" "}
              <a href="#/explore">{T`Saved queries`}</a>
            </p>
            <div className="confirm-actions">
              <button type="button" onClick={onClose}>{T`Done`}</button>
            </div>
          </>
        ) : (
          <>
            <p>{T`Keeps this answer's query under a name and gives it a link. The link returns the query's current result to a spreadsheet or another system; the query runs again each time.`}</p>
            {error && <div className="error" role="alert">{error}</div>}
            <label>
              <span>{T`Name`}</span>
              <input
                autoFocus
                value={name}
                maxLength={100}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter") void submit()
                }}
              />
            </label>
            <div className="confirm-actions">
              <button type="button" className="secondary" onClick={onClose}>
                {T`Cancel`}
              </button>
              <button type="button" disabled={busy || !name.trim()} onClick={() => void submit()}>
                {T`Save`}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
