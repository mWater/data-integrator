// Copyright 2026 United Nations Children's Fund (UNICEF)
// SPDX-License-Identifier: Apache-2.0

/** Vite worker-URL import: resolves to the URL of the bundled worker chunk. */
declare module "*?worker&url" {
  const url: string
  export default url
}
