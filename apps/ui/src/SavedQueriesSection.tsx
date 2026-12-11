// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/**
 * The saved queries of the deployment, on the Explore page. Everyone sees
 * the list and the SQL each runs. Editors and admins also get each query's
 * link (the address that returns its current rows with no sign-in), how to
 * use it, when it was last fetched, and can replace the link or delete the
 * query. Shown only once there is one.
 */

import { useEffect, useState } from "react"
import { deleteSavedQuery, listSavedQueries, replaceSavedQueryLink, SavedQuery } from "./api.js"
import { ConfirmDelete } from "./ConfirmDelete.js"
import { formatDateTime } from "./localization.js"
import { LinkRecipes, QueryLink } from "./saveQuery.js"

/** Props for the saved queries section. */
interface SavedQueriesSectionProps {
  /** Whether this user gets the links and may replace them or delete a query (editor or admin) */
  canManage: boolean
}

/** What a row has open beneath its link. */
type Open = { id: string; panel: "recipes" | "sql" } | null

/** Lists the saved queries with their links. */
export function SavedQueriesSection({ canManage }: SavedQueriesSectionProps) {
  const [queries, setQueries] = useState<SavedQuery[]>([])
  const [error, setError] = useState<string | null>(null)
  const [doomed, setDoomed] = useState<SavedQuery | null>(null)
  const [replacing, setReplacing] = useState<SavedQuery | null>(null)
  const [open, setOpen] = useState<Open>(null)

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

  /** Opens a panel under a row, or closes it when it is the one open. */
  function toggle(id: string, panel: "recipes" | "sql") {
    setOpen(current => (current?.id === id && current.panel === panel ? null : { id, panel }))
  }

  if (queries.length === 0) return null
  return (
    <section className="assistant-history">
      <h2>{T`Saved queries`}</h2>
      <p className="dim">
        {canManage
          ? T`Answers saved for other systems. Each has a link that returns its current result as CSV or JSON, with no sign-in: anyone holding a link can read that one result.`
          : T`Answers saved for other systems. An editor or administrator can give you the link to one.`}
      </p>
      {error && <div className="error" role="alert">{error}</div>}
      <table className="sessions users saved-queries">
        <thead>
          <tr><th>{T`Name`}</th><th>{T`Saved`}</th></tr>
        </thead>
        <tbody>
          {queries.map(query => {
            const shown = open?.id === query.id ? open.panel : null
            return (
              <tr key={query.id}>
                <td className="saved-query">
                  {query.name}
                  {query.linkKey && (
                    <>
                      <QueryLink query={query} />
                      <div className="dim saved-query-fetched">
                        {query.lastFetchedAt
                          ? T`Link last used ${formatDateTime(query.lastFetchedAt)}`
                          : T`Link not used yet`}
                      </div>
                    </>
                  )}
                  <div className="row-actions">
                    {query.linkKey ? (
                      <button className="secondary" aria-expanded={shown === "recipes"} onClick={() => toggle(query.id, "recipes")}>
                        {T`How to use it`}
                      </button>
                    ) : (
                      <a href={`/api/queries/${query.id}/rows?format=csv`} download={`${query.id}.csv`}>
                        {T`CSV`}
                      </a>
                    )}
                    <button className="secondary" aria-expanded={shown === "sql"} onClick={() => toggle(query.id, "sql")}>
                      {shown === "sql" ? T`Hide SQL` : T`SQL`}
                    </button>
                    {canManage && (
                      <>
                        <button className="secondary" onClick={() => setReplacing(query)}>
                          {T`Replace link`}
                        </button>
                        <button className="danger" onClick={() => setDoomed(query)}>
                          {T`Delete`}
                        </button>
                      </>
                    )}
                  </div>
                  {shown === "recipes" && <LinkRecipes query={query} />}
                  {shown === "sql" && <pre className="block-sql">{query.sql}</pre>}
                </td>
                <td className="saved-query-when">
                  {formatDateTime(query.createdAt)}
                  {query.createdBy && <div className="dim">{query.createdBy}</div>}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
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
