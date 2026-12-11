// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/**
 * The saved queries of the deployment, on the Explore page: one line each,
 * which opens the query's dialog. For editors and admins the dialog holds
 * the query's link (the address that returns its current rows with no
 * sign-in), how to use it, the SQL, replacing the link and deleting the
 * query. Viewers get the SQL and a CSV download. Shown only once there is a
 * saved query.
 */

import { useEffect, useState } from "react"
import { deleteSavedQuery, listSavedQueries, replaceSavedQueryLink, SavedQuery } from "./api.js"
import { ConfirmDelete } from "./ConfirmDelete.js"
import { formatDateTime } from "./localization.js"
import { QueryLinkDetails } from "./saveQuery.js"

/** Props for the saved queries section. */
interface SavedQueriesSectionProps {
  /** Whether this user gets the links and may replace them or delete a query (editor or admin) */
  canManage: boolean
}

/** Lists the saved queries; each opens its dialog. */
export function SavedQueriesSection({ canManage }: SavedQueriesSectionProps) {
  const [queries, setQueries] = useState<SavedQuery[]>([])
  const [error, setError] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [doomed, setDoomed] = useState<SavedQuery | null>(null)
  const [replacing, setReplacing] = useState<SavedQuery | null>(null)

  useEffect(() => {
    // The list is secondary on this page: when it cannot be read, the page stands without it
    listSavedQueries().then(r => setQueries(r.queries), () => {})
  }, [])

  async function confirmDelete(query: SavedQuery) {
    setDoomed(null)
    setError(null)
    try {
      await deleteSavedQuery(query.id)
      setOpenId(null)
      setQueries(current => current.filter(q => q.id !== query.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  async function confirmReplace(query: SavedQuery) {
    setReplacing(null)
    setError(null)
    try {
      const replaced = (await replaceSavedQueryLink(query.id)).query
      setQueries(current => current.map(q => (q.id === replaced.id ? replaced : q)))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  if (queries.length === 0) return null
  const opened = queries.find(q => q.id === openId) ?? null
  return (
    <section className="assistant-history">
      <h2>{T`Saved queries`}</h2>
      <table className="sessions saved-queries">
        <thead>
          <tr><th>{T`Name`}</th><th>{T`Link last used`}</th><th>{T`Saved`}</th></tr>
        </thead>
        <tbody>
          {queries.map(query => (
            <tr key={query.id} onClick={() => setOpenId(query.id)}>
              <td className="saved-query-name">
                <button type="button" className="link-button" onClick={() => setOpenId(query.id)}>{query.name}</button>
              </td>
              <td className="saved-query-when">{query.lastFetchedAt ? formatDateTime(query.lastFetchedAt) : T`never`}</td>
              <td className="saved-query-when">{formatDateTime(query.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* A confirmation takes the dialog's place, and gives it back when dismissed */}
      {opened && !replacing && !doomed && (
        <>
          <div className="modal-backdrop" onClick={() => setOpenId(null)} />
          <div className="confirm-dialog save-query-dialog" role="dialog" aria-modal="true" aria-label={opened.name}>
            <h2>{opened.name}</h2>
            {error && <div className="error" role="alert">{error}</div>}
            {opened.linkKey && <QueryLinkDetails query={opened} />}
            <details open={!opened.linkKey}>
              <summary>{T`SQL`}</summary>
              <pre className="block-sql">{opened.sql}</pre>
            </details>
            <p className="dim">
              {opened.createdBy
                ? T`Saved ${formatDateTime(opened.createdAt)} by ${opened.createdBy}`
                : T`Saved ${formatDateTime(opened.createdAt)}`}
            </p>
            <div className="confirm-actions">
              {canManage ? (
                <>
                  <button type="button" className="secondary" onClick={() => setReplacing(opened)}>
                    {T`Replace link`}
                  </button>
                  <button type="button" className="danger" onClick={() => setDoomed(opened)}>
                    {T`Delete`}
                  </button>
                </>
              ) : (
                <a href={`/api/queries/${opened.id}/rows?format=csv`} download={`${opened.id}.csv`}>
                  {T`Download CSV`}
                </a>
              )}
              <span className="spacer" />
              <button type="button" onClick={() => setOpenId(null)}>{T`Done`}</button>
            </div>
          </div>
        </>
      )}
      {replacing && (
        <ConfirmDelete
          title={T`Replace this link?`}
          confirmLabel={T`Replace link`}
          onCancel={() => setReplacing(null)}
          onConfirm={() => void confirmReplace(replacing)}
        >
          <p>
            {T`“${replacing.name}” gets a new link, and the current one stops working at once. Every spreadsheet or system that uses it must be given the new link.`}
          </p>
        </ConfirmDelete>
      )}
      {doomed && (
        <ConfirmDelete
          title={T`Delete this saved query?`}
          confirmLabel={T`Delete`}
          onCancel={() => setDoomed(null)}
          onConfirm={() => void confirmDelete(doomed)}
        >
          <p>
            {T`“${doomed.name}” and its link stop answering: every spreadsheet or system that uses the link gets an error.`}{" "}
            <b>{T`This cannot be undone.`}</b>
          </p>
        </ConfirmDelete>
      )}
    </section>
  )
}
