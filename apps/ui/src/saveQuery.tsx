// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/**
 * Saving an Explore answer as an API query: the context that tells result
 * blocks which chat they belong to, and the dialog that names the query and
 * then shows the address other systems call.
 */

import { createContext, useEffect, useRef, useState } from "react"
import { SavedQuery, saveQuery } from "./api.js"

/**
 * The Explore chat whose result blocks can be saved as API queries. Null
 * where saving is not offered: outside a chat, and for viewers.
 */
export const SaveQueryContext = createContext<{ sessionId: string } | null>(null)

/** The address other systems call for a saved query's rows, on this deployment. */
export function savedQueryRowsUrl(id: string): string {
  return `${window.location.origin}/api/queries/${id}/rows`
}

/** A value shown whole, wrapping when long, with a button that copies it. */
export function CopyLine({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  const valueRef = useRef<HTMLElement>(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      // Clipboard API is unavailable off secure origins; fall back to selecting the text
      if (valueRef.current) window.getSelection()?.selectAllChildren(valueRef.current)
    }
  }

  return (
    <div className="copy-line">
      <code ref={valueRef} className="copy-value">{value}</code>
      <button type="button" className="secondary" onClick={copy}>
        {copied ? T`Copied` : T`Copy`}
      </button>
    </div>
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

/** Names an answer's query and saves it, then shows the address that returns its current rows. */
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

  const url = saved ? savedQueryRowsUrl(saved.id) : ""
  return (
    <>
      <div className="modal-backdrop" onClick={onClose} />
      <div className="confirm-dialog save-query-dialog" role="dialog" aria-modal="true" aria-label={T`Save as API query`}>
        <h2>{T`Save as API query`}</h2>
        {saved ? (
          <>
            <p>{T`“${saved.name}” is saved. This address returns its current result each time it is called, as JSON, or as CSV with ?format=csv:`}</p>
            <CopyLine value={url} />
            <p>{T`Another system calls it with a personal access token:`}</p>
            <pre className="block-sql">{`curl -H "Authorization: Bearer $TOKEN" "${url}"`}</pre>
            <p>
              {T`It is listed on the Explore page, where it can be deleted:`} <a href="#/explore">{T`Saved queries`}</a>
            </p>
            <div className="confirm-actions">
              <button type="button" onClick={onClose}>{T`Done`}</button>
            </div>
          </>
        ) : (
          <>
            <p>{T`Keeps this answer's query under a name, so that other systems can fetch its current result through the API. The query runs again each time it is called.`}</p>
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
