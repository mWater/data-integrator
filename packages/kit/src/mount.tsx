// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/**
 * Frame-side bootstrap. The compiled dashboard bundle ends with
 * `mountDashboard(Dashboard)`: this connects the bridge, waits for the host
 * handshake, renders the root component, and reports uncaught errors.
 *
 * The shell around the dashboard guarantees that a failure is visible:
 * a query that fails is named above the dashboard, and a dashboard that
 * throws while rendering is replaced by what it threw and the queries that
 * had failed by then. Neither depends on the dashboard's own code handling
 * the error.
 */

import { Component, StrictMode, useSyncExternalStore, type ComponentType, type ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { bridgeError, bridgeState, connectBridge, frameInit, type FrameInit } from "./bridge.js"
import { queryFailures, subscribeQueryFailures, type QueryFailure } from "./failures.js"
import { FrameContext, useTheme } from "./hooks.js"
import type { ThemeTokens } from "./theme.js"

/** Props supplied by the kit shell when mounting the dashboard. */
export interface DashboardProps {
  /** BCP 47 locale for number/date formatting and kit strings. */
  locale: string
  /** Resolved theme tokens (deployment branding). */
  theme: ThemeTokens
  /** Filter/UI state restored from the host URL, if any; shape is dashboard-defined. */
  initialState?: unknown
  /** Reports state changes so the host can persist them for deep links. */
  onStateChange?: (state: unknown) => void
}

interface ShellProps {
  /** The dashboard root component (the source file's default export). */
  Dashboard: ComponentType<DashboardProps>
  /** Completed host handshake. */
  init: FrameInit
}

function Shell({ Dashboard, init }: ShellProps) {
  return (
    <FrameContext.Provider value={init}>
      <QueryFailureNotice />
      <ErrorBoundary>
        <Dashboard
          locale={init.locale}
          theme={init.theme}
          initialState={init.initialState}
          onStateChange={bridgeState}
        />
      </ErrorBoundary>
    </FrameContext.Provider>
  )
}

/**
 * Names each stored query whose latest fetch failed. Rendered above the
 * dashboard and outside its error boundary, so it shows whether the
 * dashboard handles the failure, renders nothing, or throws.
 */
export function QueryFailureNotice() {
  const failures = useSyncExternalStore(subscribeQueryFailures, queryFailures, queryFailures)
  return <FailureList failures={failures} />
}

interface FailureListProps {
  /** Failed queries to name; nothing is rendered for none. */
  failures: QueryFailure[]
}

function FailureList({ failures }: FailureListProps) {
  const theme = useTheme()
  if (failures.length === 0) return null
  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 text-sm" role="alert">
      <div className="rounded-lg p-4" style={{ background: theme.surface, border: `1px solid ${theme.status.critical}` }}>
        <p className="font-medium">This dashboard could not load some of its data.</p>
        <ul className="mt-1">
          {failures.map((failure) => (
            <li key={`${failure.name}\n${failure.message}`}>
              Query {failure.name}: {failure.message}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/**
 * Text for whatever a dashboard threw. JavaScript can throw any value, and an
 * Error can carry an empty message; neither may leave the message blank.
 */
export function thrownText(thrown: unknown): string {
  const text = thrown instanceof Error ? thrown.message : String(thrown ?? "")
  return text.trim() === "" ? "no error message was given" : text
}

interface BoundaryProps {
  /** Subtree to guard. */
  children: ReactNode
}

interface BoundaryState {
  /** Text of what a descendant threw while rendering; null while it renders. */
  crashed: string | null
  /**
   * Queries that had failed when it threw, the usual reason a dashboard
   * throws. Kept here because unmounting the dashboard clears the live list.
   */
  failures: QueryFailure[]
}

class ErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { crashed: null, failures: [] }

  static getDerivedStateFromError(thrown: unknown): BoundaryState {
    return { crashed: thrownText(thrown), failures: queryFailures() }
  }

  componentDidCatch(thrown: unknown) {
    bridgeError(thrownText(thrown), thrown instanceof Error ? thrown.stack : undefined)
  }

  render() {
    if (this.state.crashed === null) return this.props.children
    return (
      <>
        <FailureList failures={this.state.failures} />
        <div className="p-6 text-sm" role="alert">
          Dashboard failed to render: {this.state.crashed}
        </div>
      </>
    )
  }
}

/** Mounts the dashboard root component; the compiled bundle calls this once. */
export function mountDashboard(Dashboard: ComponentType<DashboardProps>): void {
  window.addEventListener("error", (e) => {
    // Browsers emit this when layout settles over more than one frame, which
    // charts do on every resize; it is not an error in the dashboard
    if (e.message.startsWith("ResizeObserver loop")) return
    bridgeError(e.message, e.error?.stack)
  })
  window.addEventListener("unhandledrejection", (e) =>
    bridgeError(e.reason instanceof Error ? e.reason.message : String(e.reason), e.reason?.stack)
  )
  connectBridge()
  void frameInit.then((init) => {
    document.documentElement.style.colorScheme = init.theme.mode
    document.body.style.background = init.theme.page
    document.body.style.fontFamily = init.theme.fontFamily
    document.body.style.color = init.theme.inkPrimary
    const el = document.getElementById("root")
    if (!el) throw new Error("frame document missing #root")
    createRoot(el).render(
      <StrictMode>
        <Shell Dashboard={Dashboard} init={init} />
      </StrictMode>
    )
  })
}
