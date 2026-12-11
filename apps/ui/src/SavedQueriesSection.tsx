// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/**
 * The saved queries of the deployment, on the Explore page: each with the
 * address other systems call for its current rows and, on demand, the SQL it
 * runs. Everyone sees the list; editors and admins can delete from it. Shown
 * only once there is one.
 */

import { useEffect, useState } from "react"
import { deleteSavedQuery, listSavedQueries, SavedQuery } from "./api.js"
import { ConfirmDelete } from "./ConfirmDelete.js"
import { formatDateTime } from "./localization.js"
import { CopyLine, savedQueryRowsUrl } from "./saveQuery.js"

/** Props for the saved queries section. */
interface SavedQueriesSectionProps {
  /** Whether this user may delete a saved query (editor or admin) */
  canManage: boolean
}

/** Lists the saved queries with their API addresses. */
export function SavedQueriesSection({ canManage }: SavedQueriesSectionProps) {
  const [queries, setQueries] = useState<SavedQuery[]>([])
  const [error, setError] = useState<string | null>(null)
  const [doomed, setDoomed] = useState<SavedQuery | null>(null)
  const [sqlShown, setSqlShown] = useState<string | null>(null)

  useEffect(() => {
    // The list is secondary on this page: when it cannot be read, the page stands without it
    listSavedQueries().then(r => setQueries(r.queries), () => {})
  }, [])

  async function confirmDelete(query: SavedQuery) {
    setDoomed(null)
    setError(null)
    try {
      await deleteSavedQuery(query.id)
      setQueries(current => current.filter(q => q.id !== query.id))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  if (queries.length === 0) return null
  return (
    <section className="assistant-history">
      <h2>{T`Saved queries`}</h2>
      <p className="dim">
        {T`Answers saved for other systems. Each address returns the query's current result as JSON, or as CSV with ?format=csv, to a caller with a personal access token.`}
      </p>
      {error && <div className="error" role="alert">{error}</div>}
      <table className="sessions users saved-queries">
        <thead>
          <tr><th>{T`Name`}</th><th>{T`Saved`}</th><th /></tr>
        </thead>
        <tbody>
          {queries.map(query => (
            <tr key={query.id}>
              <td className="saved-query">
                {query.name}
                <CopyLine value={savedQueryRowsUrl(query.id)} />
                {sqlShown === query.id && <pre className="block-sql">{query.sql}</pre>}
              </td>
              <td className="saved-query-when">
                {formatDateTime(query.createdAt)}
                {query.createdBy && <div className="dim">{query.createdBy}</div>}
              </td>
              <td className="row-delete-cell">
                <div className="row-actions">
                  <a href={`/api/queries/${query.id}/rows?format=csv`} download={`${query.id}.csv`}>
                    {T`CSV`}
                  </a>
                  <button className="secondary" onClick={() => setSqlShown(shown => (shown === query.id ? null : query.id))}>
                    {sqlShown === query.id ? T`Hide SQL` : T`SQL`}
                  </button>
                  {canManage && (
                    <button className="danger" onClick={() => setDoomed(query)}>
                      {T`Delete`}
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {doomed && (
        <ConfirmDelete
          title={T`Delete this saved query?`}
          confirmLabel={T`Delete`}
          onCancel={() => setDoomed(null)}
          onConfirm={() => void confirmDelete(doomed)}
        >
          <p>
            {T`“${doomed.name}” stops answering: any system that calls its address gets an error.`}{" "}
            <b>{T`This cannot be undone.`}</b>
          </p>
        </ConfirmDelete>
      )}
    </section>
  )
}
