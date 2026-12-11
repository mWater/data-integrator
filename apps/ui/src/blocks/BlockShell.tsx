// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/** Shared chrome for assistant result blocks: title, meta, actions, SQL on expand. */

import { ReactNode, useContext, useState } from "react"
import { SaveQueryContext, SaveQueryDialog } from "../saveQuery.js"

/** Props for the block shell. */
interface BlockShellProps {
  /** Title row text; absent for plain table blocks */
  title?: string
  /** Small meta text beside the title (e.g. row count) */
  meta?: string
  /** SQL shown on expand ("every block carries its SQL") */
  sql?: string
  /** When set, renders a CSV action invoking it */
  onDownloadCsv?: () => void
  /** The one stored result behind the block; where saving is offered, renders an API action that saves its query */
  resultId?: string
  /** Block content */
  children: ReactNode
}

/** One result block: content card with title, actions, and expandable SQL. */
export function BlockShell({ title, meta, sql, onDownloadCsv, resultId, children }: BlockShellProps) {
  const [showSql, setShowSql] = useState(false)
  const [saving, setSaving] = useState(false)
  const chat = useContext(SaveQueryContext)
  return (
    <div className="block">
      <div className="block-head">
        {title && <span className="block-title">{title}</span>}
        {meta && <span className="block-meta">{meta}</span>}
        <span className="spacer" />
        {onDownloadCsv && (
          <button type="button" className="block-action" onClick={onDownloadCsv}>
            {T`CSV`}
          </button>
        )}
        {chat && resultId && (
          <button
            type="button"
            className="block-action"
            title={T`Save this query so other systems can fetch its result through the API`}
            onClick={() => setSaving(true)}
          >
            {T`API`}
          </button>
        )}
        {sql && (
          <button type="button" className="block-action" onClick={() => setShowSql(v => !v)}>
            {showSql ? T`Hide SQL` : T`SQL`}
          </button>
        )}
      </div>
      {saving && chat && resultId && (
        <SaveQueryDialog
          sessionId={chat.sessionId}
          resultId={resultId}
          suggestedName={title ?? ""}
          onClose={() => setSaving(false)}
        />
      )}
      {showSql && sql && <pre className="block-sql">{sql}</pre>}
      {children}
    </div>
  )
}
