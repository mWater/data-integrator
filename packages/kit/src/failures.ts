// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/**
 * Failed stored queries of the mounted dashboard, kept outside React so the
 * shell can name them whatever the dashboard's own code does with an error.
 * Dashboard source is written per dashboard, and one that returns nothing
 * when its data is missing would otherwise leave an empty page.
 */

/** One stored query whose latest fetch failed. */
export interface QueryFailure {
  /** Stored query name. */
  name: string
  /** Error message of the failed fetch. */
  message: string
}

/** Latest failure per useQuery call, keyed by the call's id. */
const failures = new Map<string, QueryFailure>()

const listeners = new Set<() => void>()

/** The failures as last published; a new array only when they change. */
let snapshot: QueryFailure[] = []

/**
 * Records how one useQuery call's latest fetch stands: its failure, or null
 * once it starts again, succeeds, or the component using it unmounts.
 */
export function setQueryFailure(owner: string, failure: QueryFailure | null): void {
  if (failure) failures.set(owner, failure)
  else if (!failures.delete(owner)) return
  // Two charts reading one failed query are one line of the notice
  const seen = new Set<string>()
  snapshot = [...failures.values()].filter((f) => {
    const key = `${f.name}\n${f.message}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
  for (const listener of listeners) listener()
}

/** Subscribes to changes of the failure list; returns the unsubscribe. */
export function subscribeQueryFailures(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The current failures, one per distinct query name and message. */
export function queryFailures(): QueryFailure[] {
  return snapshot
}
