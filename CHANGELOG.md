# Changelog

Releases follow [semantic versioning](https://semver.org). Each entry is also
the release's notes on the repository's Releases page, and says when a release
changes the database (applied by `deploy/update.sh`) or the runtime images
(rebuilt with `IMAGES=1`).

## 1.2.3 (2026-12-17)

Adds a note on running costs and sizing, French and Portuguese versions of
the User Guide and Training, and one list of all the documentation in the
README, and fixes the home page in Portuguese and Spanish. No database
migration, and the runtime images do not change.

- The home page's warning badge for a failed or timed-out run now shows the
  status in the interface language instead of the raw word "failed".
- Fixes the grammar of the home page's summary line and the Explore card in
  Portuguese and Spanish, so they read correctly for any number of
  integrations and data sources.
- The README's Documentation section now lists every document in one place:
  installing, using and running a deployment, the technical reference and
  the project files, with the French and Portuguese guides beside their
  English versions.
- Adds French and Portuguese versions of the User Guide and Training, in
  `docs/fr` and `docs/pt`, with screenshots of the interface in each
  language. Their wording for buttons and pages matches the interface.
- Adds Running Costs and Sizing: the AI cost of an Explore question, a
  dashboard and a design session with each recommended model, measured from
  the provider's billing records with prompt caching, and three deployment
  sizes with their servers and monthly hosting and AI costs.

## 1.2.2 (2026-12-16)

Adds guides for users and administrators, with training exercises, and fixes
four problems. **Database changes:** one migration, applied by
`deploy/update.sh`. The runtime images do not change.

- Turning AI off no longer hides past work. Explore showed an error in place of
  past questions, the Agent activity page did not load, and unsaved dashboards
  and draft integrations were missing from their lists. All of them can now be
  opened and deleted with AI off, and an unsaved dashboard can be saved. Asking
  a new question or continuing a session still needs AI.
- The bar above an unsaved dashboard no longer says "Only you can see this
  dashboard". Anyone signed in can open it from Drafts, and the bar now says
  so. Who can open a draft has not changed.
- The In-situ Sensor Webhook integration no longer flags a run that had no
  readings to load. Its first run after install, or any run started by hand
  with nothing received, was reported as "1 of 1 readings were left out as
  malformed". Update the integration from the Library page to get the fix. The
  designer is now told that a run can have no deliveries.
- An integration saved by an early version can be edited, exported and
  imported again. Its `validation` block could hold rules this platform has
  never applied, such as a minimum row count or required columns. Since 1.0.0
  saving a definition with any field but `expectedCadence` and `ranges` is
  refused, so changing the schedule, area, settings or name of such an
  integration failed, and so did importing its exported file. The migration
  removes those fields from stored definitions; ranges and cadences stay. No
  run behaves differently, because the rules were never applied. A file
  exported before the upgrade is still refused: export it again, or delete the
  fields the message names.
- New guides for users and administrators, a configuration manual, operating
  procedures, and training sessions with exercises, all linked from the
  README.
- The restore steps in the Deployment guide are corrected. The env file goes in
  place before `setup.sh` runs; copied in afterwards, it holds the old host's
  database password and the service cannot connect.

## 1.2.1 (2026-12-15)

Fixes tables whose merge setting changed after they were created. No
database migration, and the runtime images do not change.

- A table can change how it merges after it was created. A merge needs a unique
  index on its key columns, and the index was made only together with the
  table. A table changed to merge later, or given other merge columns, kept the
  index it had, so every later run failed with "there is no unique or exclusion
  constraint matching the ON CONFLICT specification"; one changed from merge to
  append kept refusing repeated keys. A design session's test runs use a
  separate table and so did not show it. Saving an integration now updates the
  index. If rows already stored repeat the new key, saving is refused with a
  message that says so, and no row is changed or removed. A table already in
  this state is repaired by its next run, or that run fails with the same
  message. Saving an integration now waits while one of its runs is writing
  its output.

## 1.2.0 (2026-12-11)

Changes made in response to UNICEF's user acceptance test report of
7 December 2026, with the job runner work done since 1.1.0. **Database
changes:** two migrations, applied by `deploy/update.sh`. **The runtime
images change:** the Python image gains `pypdf`, so update with `IMAGES=1`.
**API clients:** whole numbers are returned as JSON numbers, where they were
text. Two settings are new and both are optional: `ALERT_WEBHOOK_URL` and
`AGENT_RESPONSE_TIMEOUT_MIN`.

- The designer is told how to make columns and bands self-describing. Its
  instructions listed `units` as an optional field and said nothing more, so
  whether a measurement carried its unit was left to chance. They now say to
  name each column and band for what it holds, to declare units on every one
  that holds a measurement, and never to infer a unit from the values: one
  that neither the source's documentation nor the data's metadata states is
  left out, and the table's description or the source's limitations say it
  is not documented. Units stay optional in the definition format, because
  identifiers, codes and ranks have none and some sources do not document
  theirs. Installed integrations are not changed.
- The server tests skip, and no longer fail, where there is no database to
  test against. With neither podman nor `TEST_DATABASE_URL`, 25 of the
  server's test files failed with "spawn podman ENOENT"; their database tests
  are now reported as skipped, as the contributor guide says. CI fails when a
  test was skipped, so it still runs the whole suite. Tests only.
- An Explore answer can be reused by another system. Explore answered a
  question on the page and showed the query it ran, but another system could
  not ask for the same data: it had to repeat the question to the assistant.
  A table or chart in an answer now has an "API" action for editors and
  administrators. It saves the block's query under a name and gives it a
  link. The link returns the query's current result as CSV or JSON and needs
  no sign-in, so it can be pasted into Excel, Google Sheets or a script as
  it is; the dialog and the list give the steps for each. Whoever holds a
  link can read that one result and nothing else. The query runs
  again on every request, read-only and under the limits of every stored
  query (15 seconds, 10,000 rows), and needs no AI model. The saved SQL is
  copied from the answer and a request cannot supply SQL. The Explore page
  lists the saved queries: editors and administrators see each link and when
  it was last used, and can replace a link, which stops the old one at once,
  or delete the query; everyone sees the SQL each runs. A saved query stays
  when its chat is deleted. See "Saved queries" in
  [docs/API.md](docs/API.md), and "Saved query links" in
  [docs/Deployment.md](docs/Deployment.md) for what the link means for proxy
  logs. **Database change:** one migration, applied by `deploy/update.sh`.
- An administrator can remove an account. An account could only be
  disabled, which kept its email address in the database for good. Under
  Settings, Manage Users, "Remove" erases the account's email address and password
  and deletes its sign-in sessions, API tokens and AI chats. What the account
  saved (versions of integrations and dashboards, uploaded files, published
  dashboards) stays and shows no author. The design session of an installed
  integration stays with the integration, no longer linked to the account.
  Removal cannot be undone, the address is free for a new account, and an
  administrator cannot remove their own account or the last active one. Also
  `DELETE /api/users/:id`. **Database change:** one migration, applied by
  `deploy/update.sh`.
- Three documents for the Digital Public Goods Standard. The README states
  which Sustainable Development Goals the platform serves, target by target,
  with what in the platform supports each. The new [PRIVACY.md](PRIVACY.md)
  says what personal data the platform holds and for how long, where data can
  leave a deployment, and what an operator should do about personal data in
  the sources it integrates. The new
  [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) is the Contributor Covenant 2.1,
  with the address for reports. Documentation only.
- The home page no longer hides integrations that need attention. Its lists
  of flagged or overdue integrations, and of integrations waiting for
  credentials, showed two lines and dropped the rest without saying so. Each
  now ends with a count of the ones not shown, as the list of failing
  integrations already did, in all six languages.
- A failed run is described by what went wrong. When a job crashed, the home
  page's failure line showed the start of its error, which is the top of a
  stack trace, and the alert message would have cut the error off before
  the part that matters. Both now give one line: how the job ended and the
  exception it raised, for example `exit code 1: RuntimeError: the source
  answered 503`. An integration's run history shows the same line in place
  of the first 120 characters of the error, with the whole error on hover;
  the API's run list carries it as `errorSummary`. The run itself keeps the
  whole error. No database change.
- The server can tell operators when an integration needs attention. With
  the new `ALERT_WEBHOOK_URL` environment variable set to an incoming
  webhook, it posts a message when an integration starts failing, when one
  with an expected cadence goes overdue (a sensor that stopped sending, a
  source that stopped publishing), and when either recovers. Each change is
  reported once, and a message the endpoint did not accept is sent again a
  minute later. The body is `{"text": "..."}`, which Slack, Mattermost,
  Rocket.Chat and Google Chat accept as it is. `cli.js alert-test` sends a
  test message. Before, a failure was visible only on the home page and to
  the health script. See [Deployment](docs/Deployment.md#alerts). No
  database change.
- A run that leaves input out says so. An integration's code can now return
  `warnings` with its result, one line each, for anything it skipped or could
  not read while still succeeding. Each becomes a flag on the run, next to the
  findings of the validation rules: listed in the run history, on the home
  page and in `flags` from the API. The run history marks a flagged run
  "flagged", not "succeeded". The sensor webhook library entry
  (`insitu_sensor_webhook`) uses it: a batch with malformed readings loaded
  the good ones and reported success, with the rejections only in the run
  log; it now raises a flag saying how many were left out and why. Installed
  copies of that entry show an update in the Library. No database change, and
  no runtime image change.
- Every source file carries a license header: a copyright line and
  `SPDX-License-Identifier: Apache-2.0`, in 230 files (TypeScript, Python,
  shell, SQL, CSS, HTML, the CI workflow and the runtime Dockerfiles). A file
  copied out of the repository keeps its license statement. JSON and Markdown
  files carry none. The header on a library integration's code file is not
  part of the integration's code, so installed integrations do not read as
  out of date. No change in behaviour and no database change.
- The time the server waits for the AI model is configurable. It waited five
  minutes for each response, a limit built into its HTTP client, and then
  asked again twice, so a self-hosted model on slow hardware was cut off
  after doing the same work three times. The new
  `AGENT_RESPONSE_TIMEOUT_MIN` environment variable sets the wait in minutes
  (default 5, at most 1440). A request that runs out of time is no longer
  sent again, and the session stops with a message that names the setting.
  Requests that fail for other reasons are retried as before. No database
  change.
- A dashboard whose query fails is not saved, and one that fails later says
  so. The dashboard designer could store a query it had never run, and the
  platform saved the dashboard without running it either. Each query is now
  run when the designer sets it and again on save, with its filters empty;
  if one fails, the save is refused with the query and its error named.
  A dashboard could also show an empty page when a query failed: its
  generated code returned nothing while its data was missing, or threw a
  value with no message, for which the page showed nothing in place of
  "Dashboard failed to render". Every dashboard now shows a notice naming
  each query that failed, above whatever the dashboard itself renders, and a
  dashboard that fails to render always shows what went wrong. Saved
  dashboards get both without being rebuilt. No database change.
- The API says where each row came from. Every stored row has always carried
  the id of the run that loaded it, but only inside the database. `GET
  /api/tables/:tableId/rows` now takes `origin=true`, which adds three fields
  to each row in the JSON, CSV and GeoJSON formats: `_integration_id`,
  `_run_id` and `_loaded_at`. The new `GET /api/runs/:runId` returns that
  run: how it was started, when, which version of the integration's settings
  it used and what it read. `where` accepts `_run_id`, which selects the rows
  one run loaded. Without `origin=true` responses are unchanged. No database
  change.
- Whole numbers leave the API as JSON numbers. `integer` columns read through
  `GET /api/tables/:tableId/rows` were returned as text (`"level": "1"`), so
  every client had to convert them. They are now numbers in the JSON and
  GeoJSON formats; CSV is unchanged. The same applies to dashboard queries
  and Explore answers, where counts, sums, averages and rounded values were
  text unless the SQL cast them. A whole number beyond ±9,007,199,254,740,991,
  which a JSON number cannot hold exactly, is still returned as text. **API
  clients:** a client that compared these values with text (`== "1"`) must
  compare with numbers. No database change.
- Integration jobs can no longer deliver mail. The sandbox's network rules
  now drop new connections from jobs to TCP port 25, the port mail servers
  use to deliver mail to each other, to every destination. Integrations read
  from sources and have no reason to deliver mail, and mail sent from a job
  would carry the host's address. Ports 465 and 587, which need an account on
  a mail server, stay open, and nothing outside jobs is affected. A
  deployment gets the rule by updating; the runtime images are unchanged.
  Published as integration runner 0.3.1.
- Integrations can read uploaded PDFs. The Python runtime image now carries
  `pypdf`, so an integration can take the text of an uploaded PDF as it
  already reads spreadsheets. This covers unencrypted PDFs that carry text: a
  scanned PDF holds pictures of its pages and has no text to read, and a
  password-protected PDF is not opened. No other library in the image changes
  version. **The runtime images change.**
- The job runner can run a shell command as a job, with bash in place of an
  image's harness. It is for applications that embed the runner and want to
  look around the sandbox during a design session. The sandbox, limits,
  mounts and network rules are those of any job, and the command cannot
  start before its limits are in place. Data Integrator does not use it:
  integrations, test runs and snippets go through the harness as before.
- Job output keeps accented and non-Latin characters intact. A character
  whose bytes arrived in two pieces was replaced by a placeholder, which
  could happen anywhere in a long run log or a large printed result. The
  limit on a job's printed result now counts bytes, as its name says.
- A job that writes a very long log line with no line break can no longer use
  up the server's memory. Such a line now reaches the run log in pieces of
  about 64 KB.
- A run whose time limit runs out while its sandbox is still starting no
  longer runs. The limit found no sandbox to remove yet, and the job then ran
  anyway and was reported as timed out. The runner now waits for the sandbox
  and removes it, for a time limit and for an abort alike.

## 1.1.0 (2026-11-25)

Corrections and additions made in response to UNICEF's review of release
1.0.0. **Database changes:** two migrations and one superuser setting, all
applied by `deploy/update.sh`. The runtime images are unchanged.

- Deployment guide: "Controls for webhook senders" shows how to restrict
  who may send webhooks at the reverse proxy, by source address and by
  client certificate (mutual TLS), with Caddy configuration for both, and
  says where rate limiting belongs. Documentation only.
- Deployment guide: "Deployment profiles" describes three layouts (a single
  host, a separate database host, several application hosts behind a load
  balancer), what moves a deployment from one to the next, and what each
  needs. Only the single host is installed by the scripts and exercised by
  the proof of concept. "Reference profile and scaling" is corrected in two
  places: a host runs one server process, and the database server must be
  able to read the raster store, so a managed PostgreSQL service that cannot
  mount a filesystem does not fit. Documentation only.
- Basic performance tests: `pnpm perf` times tabular and raster loads, the
  query API, vector and raster map tiles, zonal statistics in SQL and sandbox
  job start-up against a fixed synthetic dataset. It runs in CI on every
  change, publishes its timings in the job summary, and fails only on a
  gross regression. See "Performance tests" in `docs/Architecture.md`.
- GDAL opens files as GeoTIFF only. PostGIS was configured with every GDAL
  driver enabled, and the server let GDAL detect the format of raster files
  written by integration code, so a file named `.tif` could be a VRT that
  points at another file or a URL. Now PostGIS has only the GeoTIFF driver
  enabled, and raster and table files from a run are opened in their declared
  format, so anything else is refused. **Database change:** the setting
  `postgis.gdal_enabled_drivers` becomes `GTiff`; it is a superuser setting,
  so `deploy/update.sh` applies it. Dashboard SQL that calls `ST_AsPNG`,
  `ST_AsJPEG` or `ST_AsGDALRaster` for another format stops working; raster
  statistics, clipping, resampling and map algebra are unaffected.
- The server now rejects a definition that lacks `trigger`, `code` or
  `destinations`, which the definition format has always required. Before, a
  definition without `trigger` was accepted and run by hand only. **Database
  change:** a migration gives stored definitions that lack `trigger` an
  empty one (`{}`, which means the same thing), so integrations already
  installed are unaffected.
- The integration definition format is published as a JSON Schema (draft
  2020-12), `docs/spec/integration-definition.schema.json`, so a library
  publisher or another implementation can check a definition with any
  standard validator, without running this platform. The specification lists
  the rules a schema cannot express (section 2.14), and says how a deployment
  uses a library published by another party (section 1.1). The Deployment
  guide has the steps ("Using another integration library"). No change to
  how the platform validates or runs definitions.
- Webhook senders can send the token in a header instead of the URL:
  `POST /hooks/<integration id>` with `Authorization: Bearer <token>` (or
  `X-Webhook-Token`). This keeps the token out of URLs and proxy logs.
  `POST /hooks/<token>` works as before, for senders that can only post to a
  fixed address. The integration page shows both.
- Removed the `mwater_admin_regions` library entry and its skill, which
  downloaded administrative boundaries from data.mwater.co, an mWater-hosted
  service. The library now has no dependency on an mWater service. A
  deployment that already installed the entry keeps its integration and data
  until an admin deletes it.
- New library entry `geoboundaries_admin_boundaries`: administrative
  boundaries from the open release of geoBoundaries, for the countries of the
  area of interest or the whole world. Every boundary carries its own source
  and license. It writes new tables (`admin_boundaries`,
  `admin_boundary_levels`) with geoBoundaries' ids and no parent ids, so it is
  not a drop-in replacement for `mwater_admin_regions`.
- Changing a password ends the user's other sessions. This covers a user's own
  change (the session making it stays signed in), an admin reset, renewal of an
  expired password at sign-in, and `cli.js user passwd`. Personal access tokens
  are separate credentials and are not revoked.
- Copyright is held by UNICEF: `NOTICE` and the README name the United Nations
  Children's Fund as copyright holder and state that all code was written for
  this project, with none taken from mWater's private codebase.
- `ez-localize` updated to 2.16.0, which is licensed Apache 2.0 (earlier
  versions were LGPL-3.0). No production dependency is now under the GPL or
  LGPL.
- `deploy/health.sh` now exits 1 for every problem it prints. Before, only low
  memory and a failing integration reached the exit status: a stopped
  service, an unreachable database, a disabled scheduler, missing swap, a
  disk at 85% or more and a stale run heartbeat were shown in red but the
  script still exited 0, so a cron job watching the exit status missed them.
  A host that has one of these conditions will start to alert. The scheduler
  check no longer reports "unknown" on a long-running service whose
  start-up log line has rotated out of the journal: it then looks for runs
  the scheduler has started since the service started.

## 1.0.0 (2026-10-30)

First public release of the mWater Data Integrator, the reference
implementation of the open-source Data Integrator architecture developed for
the UNICEF WASH Innovation Hub.

**Platform**

- Integrations: a definition plus one sandboxed code file per data source, run
  by cron, webhook, upload or hand; installed from the bundled library,
  imported from another deployment, or designed with the AI designer.
- Integration settings: options a definition declares (history depth, product
  variant, release pin) that operators change on the integration page as
  versioned edits; Rebuild from Source re-runs an integration from nothing.
- Library: WorldPop, GHS population and built surface, Copernicus DEM,
  HydroSHEDS, GloFAS river discharge, SPI-3 and drought indices, fAPAR, flood
  extent, administrative regions and an in-situ sensor webhook.
- Harmonized storage: typed tables in PostgreSQL/PostGIS and immutable Cloud
  Optimized GeoTIFF snapshots registered for SQL; validation flags, freshness
  monitoring, per-run lineage and per-snapshot source metadata.
- Access: REST API with an OpenAPI description, STAC catalog, map tiles,
  agent-designed dashboards (optionally public, with version history and
  restore) and Explore.
- AI: optional and swappable (OpenRouter, Anthropic, or any OpenAI-compatible
  endpoint including a self-hosted model), with a per-user data notice and
  daily token caps.

**Security**

- Local accounts with admin, editor and viewer roles, scrypt hashing and
  sign-in lockout; personal access tokens with optional expiry.
- Optional account policy: password expiry and disabling of inactive accounts,
  both off by default.
- Security event log: JSON lines on the service log for sign-in outcomes,
  every API write with its actor and outcome, accounts disabled for
  inactivity, and run outcomes.
- Sandbox: rootless podman with gVisor, read-only root filesystem, no
  capabilities, resource limits, and public-internet-only egress.
- Integration credentials and the AI key encrypted at rest with AES-256-GCM.

**Operations**

- `deploy/` scripts for install, configuration, updates, hardening and health
  reports on Ubuntu 24.04; backup and restore procedure in
  [docs/Deployment.md](docs/Deployment.md).
- Interface in English, French, Portuguese, Spanish, Malagasy and Kiswahili.
- Integration runner and runtime images 0.3.0.

**Database and images**

The schema is `0001_app_schema.sql`, `0002_account_policy.sql` and
`0003_dashboard_version_authors.sql`, applied by `deploy/setup.sh` on install.
The runtime images are built by `setup.sh` from `runtimes/` at runner version
0.3.0.
