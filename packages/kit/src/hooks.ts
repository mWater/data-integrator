// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/** Data hooks for dashboard code: stored queries and freshness metadata. */

import { createContext, useContext, useEffect, useId, useRef, useState } from "react"
import { bridgeQuery, type DashboardMeta, type FrameInit, type LayerInfo, type Row } from "./bridge.js"
import { setQueryFailure } from "./failures.js"

/** Frame init context, provided by mountDashboard once the host handshake completes. */
export const FrameContext = createContext<FrameInit | null>(null)

/** Result of a stored-query fetch. */
export interface QueryResult {
  /** Rows of the latest completed fetch; previous rows are kept while a refetch is in flight. */
  data: Row[] | null
  /** True while a fetch for the current name/params is in flight. */
  loading: boolean
  /** Error message of the latest failed fetch, if any. */
  error: string | null
}

/**
 * Executes the named stored query with typed parameter values. Refetches when
 * name or params change; stale responses are dropped, and the last good rows
 * are kept during refetch so filters do not blank the page. A failed fetch is
 * also named by the kit shell above the dashboard (failures.ts).
 */
export function useQuery(name: string, params: Record<string, unknown> = {}): QueryResult {
  const [data, setData] = useState<Row[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const seq = useRef(0)
  const owner = useId()
  const key = name + "\0" + JSON.stringify(params)

  useEffect(() => {
    const mySeq = ++seq.current
    setLoading(true)
    setError(null)
    setQueryFailure(owner, null)
    bridgeQuery(name, params).then(
      (rows) => {
        if (seq.current !== mySeq) return
        setData(rows)
        setLoading(false)
      },
      (err: Error) => {
        if (seq.current !== mySeq) return
        setError(err.message)
        setLoading(false)
        setQueryFailure(owner, { name, message: err.message })
      }
    )
    return () => setQueryFailure(owner, null)
    // params participates via the serialized key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return { data, loading, error }
}

/** Freshness metadata for "data as of" displays. */
export function useMeta(): DashboardMeta {
  const init = useContext(FrameContext)
  return init?.meta ?? { tables: {} }
}

/**
 * Raster catalog layers with their snapshot timelines. Drive a date control
 * from a layer's snapshots and pass the chosen snapshot id to MapLayer, and
 * the map draws that observation instead of the layer's current one.
 */
export function useLayers(): LayerInfo[] {
  const init = useContext(FrameContext)
  return init?.layers ?? []
}

/** Resolved theme tokens for the active color mode. */
export function useTheme() {
  const init = useContext(FrameContext)
  if (!init) throw new Error("useTheme must be used inside a mounted dashboard")
  return init.theme
}

/** BCP 47 locale supplied by the host. */
export function useLocale(): string {
  const init = useContext(FrameContext)
  return init?.locale ?? "en"
}
