# mWater Data Integrator

Open-source, self-hosted platform that ingests water and climate data
(satellite rasters, gridded forecasts, sensor feeds, national databases,
uploaded spreadsheets), harmonizes it, and stores it in PostgreSQL/PostGIS
plus a file-backed raster store. Data is reached through a documented REST
API, a STAC catalog, SQL, dashboards, and Explore, an optional AI assistant
for plain-language questions. An AI designer builds and tests the ingestion
pipelines; pipeline code runs in sandboxed containers (podman + gVisor).

Developed by [mWater](https://www.mwater.co) for the UNICEF WASH Innovation
Hub, with initial deployments in Angola and Madagascar. It is the reference
implementation of the vendor-neutral architecture in
[docs/spec/](docs/spec/).

All of the documentation, for users, administrators and developers, is listed
under [Documentation](#documentation).

## What it does

- **Integrations.** Each data source is one integration: a definition
  (source, schedule, area of interest, destinations, limits, validation
  rules) plus one code file run in a sandbox. Runs are triggered by cron,
  webhook, upload, or hand. Install them from the bundled library (WorldPop,
  GHSL, Copernicus DEM, HydroSHEDS, GloFAS, drought and vegetation indices,
  flood extent, in-situ sensors and more), import them from another
  deployment, or design new ones with the agent.
- **AI designer.** Describe a source in a conversation; the agent reads
  documentation, probes the source in the sandbox, writes the definition and
  code, and must pass a cold run before anything is installed. Credentials
  are requested through a form in the session and never reach the model.
- **Sandbox.** Integration code runs in rootless podman with gVisor, memory,
  CPU, time and disk limits capped by the deployment, read-only inputs, and
  egress to public addresses only.
- **Data stores.** Tables land in Postgres with declared types and units.
  Rasters become immutable Cloud Optimized GeoTIFF snapshots, served as map
  tiles, downloadable, listed over STAC, and registered as out-db PostGIS
  rasters so SQL can join pixel values with vector rows.
- **Quality.** Range and vocabulary rules flag runs without rejecting data;
  integrations that stop delivering are flagged against their expected
  cadence; every run records its inputs, file versions and definition
  version.
- **Access.** Local accounts with admin, editor and viewer roles; personal
  access tokens for the API; tables as JSON, CSV or GeoJSON; agent-designed
  dashboards over frozen, parameterized SQL, optionally public; Explore for
  questions answered with tables, charts and maps that show their SQL; an
  answer's query can be saved, which gives a link that returns its current
  result to a spreadsheet or another system.
- **Operations.** Daily AI token caps, snapshot retention, housekeeping of
  logs and scratch data, disk guards, and a web UI in English, French,
  Portuguese, Spanish, Malagasy and Kiswahili.

Everything except the designer, Explore and dashboard building works with no
AI model configured. The model provider is swappable: OpenRouter,
Anthropic, or any OpenAI-compatible endpoint, including self-hosted open
weights.

## Sustainable Development Goals

The platform gives the institutions responsible for water services, and for
preparing for drought and flood, one place that holds the data they decide
with. Its primary goal is SDG 6.

**SDG 6, Clean Water and Sanitation**

- *Target 6.1, safe and affordable drinking water for all.* Planning water
  services means knowing where people live, where the water points are and
  which of them work. An integration can load water point inventories and
  service data from a national database or a spreadsheet; the library adds
  population grids (WorldPop, GHSL), administrative boundaries, and readings
  pushed by sensors in the field.
- *Target 6.4, water scarcity and efficient use.* The library loads the
  Copernicus drought indicators (rainfall deficit as SPI-3, soil moisture and
  vegetation anomalies, agricultural drought risk) on their publishing
  schedule, and groundwater levels and rainfall as gauges send them.
- *Target 6.5, integrated water resources management.* River basins and
  reaches (HydroSHEDS), river discharge (GloFAS), rainfall, groundwater and
  terrain sit in one database beside the administrative boundaries, so a
  question can be asked by basin or by district in one query.

**SDG 13, Climate Action**

- *Target 13.1, resilience to climate-related hazards, and target 13.3,
  capacity for early warning.* Observed flood extent, river discharge, and
  the seasonal forecast of unusually dry and wet conditions are refreshed
  without anyone starting them and are served through a documented API and a
  STAC catalog, so an early warning system can read them. An integration
  that stops delivering is flagged, and the server can send an alert.

**SDG 11, Sustainable Cities and Communities**

- *Target 11.5, fewer deaths and losses from disasters, including
  water-related disasters.* Flood extent, population and built-up surface are
  stored as rasters that SQL can measure over boundaries, so the flooded
  share of a district can be set beside the people and built-up land in it.

**SDG 17, Partnerships for the Goals**

- *Target 17.18, timely, reliable and disaggregated data.* The platform is
  made to be owned and run by a national institution: it is self-hosted,
  open source under Apache 2.0, needs no vendor account, and works in six
  languages. Every table can be exported in open formats, and every row
  records which run loaded it and from what.

## Documentation

Every document for the platform is listed here. The User Guide and the
Training are also in French and Portuguese; the other documents are in
English.

### Installing

- [Quickstart](docs/Quickstart.md): a development install on one machine
- [Deployment](docs/Deployment.md): a production install on a dedicated
  Ubuntu host, with TLS, updates and backups

### Using and running a deployment

- [User Guide](docs/User%20Guide.md): finding data, Explore, dashboards and
  exporting, for analysts. Also in [French](docs/fr/User%20Guide.md) and
  [Portuguese](docs/pt/User%20Guide.md)
- [Administrator Guide](docs/Administrator%20Guide.md): setup, users,
  integrations, monitoring and failed runs, for national IT teams
- [Configuration Manual](docs/Configuration%20Manual.md): every setting, its
  default and its effect
- [Operating Procedures](docs/Operating%20Procedures.md): checklists for daily
  checks, failures, backup, restore and upgrade
- [Training](docs/Training.md): three sessions with exercises, and the
  [sample files](docs/training/) they use. Also in [French](docs/fr/Training.md)
  and [Portuguese](docs/pt/Training.md)
- [Running Costs and Sizing](docs/Running%20Costs%20and%20Sizing.md): AI cost
  per task and model, and three deployment sizes with monthly costs

### Technical reference

- [Architecture](docs/Architecture.md): how the implementation is put together
- [Database](docs/Database.md): schema, migrations, raster store layout
- [API](docs/API.md): tokens, tables, rasters, STAC, webhooks, files
- [Dashboards](docs/Dashboards.md): agent-designed dashboards over frozen SQL
- [Integration Files](docs/Integration%20Files.md): uploaded files integrations read
- [Exceptions Register](docs/Exceptions%20Register.md): proprietary dependencies (only optional hosted AI models) and their justification
- [Integration library](library/README.md): the bundled integrations, agent
  skills and design prompts, and how library entries are installed
- [Integration runner](packages/runner/README.md) and
  [definition types](packages/definitions/README.md): the published sandbox
  runner package and the TypeScript types for integration definitions
- [Privacy](PRIVACY.md): the personal data the platform holds, where data can leave a deployment, and personal data in integrated sources
- [System Architecture](docs/spec/System%20Architecture.md),
  [Integration Library Specification](docs/spec/Integration%20Library%20Specification.md),
  [Interoperability and Standards Mapping](docs/spec/Interoperability%20and%20Standards%20Mapping.md):
  the vendor-neutral specifications, also as PDFs in [docs/pdf/](docs/pdf/)

### The project

- [Changelog](CHANGELOG.md): what each release changed, and whether it
  changes the database or the runtime images
- [Contributing](CONTRIBUTING.md), [Security](SECURITY.md) and the
  [code of conduct](CODE_OF_CONDUCT.md)
- [License](LICENSE) and [NOTICE](NOTICE)

## Repository layout

| Path | Contents |
|---|---|
| `apps/server` | Node/TypeScript server: API, scheduler, run executor, agents, CLI |
| `apps/ui` | React operator UI, served by the server |
| `packages/runner` | podman + gVisor job runner, published as [`@mwater/integration-runner`](https://www.npmjs.com/package/@mwater/integration-runner) |
| `packages/definitions` | Integration definition types |
| `packages/kit` | Component kit that agent-designed dashboards are built from |
| `runtimes/` | Python and Node sandbox images and their job harnesses |
| `library/` | Integration library entries, agent skills, standardized design prompts |
| `deploy/` | Host provisioning and update scripts |
| `docs/` | Implementation docs and the architecture specifications |

## Releasing the runner

The runner package and the two runtime images share one version, because the
harness inside the images is the contract the runner depends on. Never publish
one without the others.

```sh
gh auth refresh -h github.com -s write:packages,read:packages
gh auth token | podman login ghcr.io -u <github-user> --password-stdin
pnpm login                                 # an account in the @mwater npm org; pnpm keeps its own login, apart from npm's
pnpm whoami                                # prints the account when the login is good
scripts/release-runner.sh X.Y.Z --dry-run  # stamps, builds, tests; pushes nothing
scripts/release-runner.sh X.Y.Z            # pushes images, publishes, commits, tags
git push && git push origin runner-vX.Y.Z
```

The first push of a new image name creates it private on GitHub; make it
public in the organization's package settings, then check that an anonymous
`podman pull` works. Consumers pin the package version and take the image
tags from its `RUNTIME_IMAGES` export.

## Contributing and security

[CONTRIBUTING.md](CONTRIBUTING.md) covers setup, code conventions, and how pull
requests are handled. Report vulnerabilities privately per
[SECURITY.md](SECURITY.md), never through an issue. [PRIVACY.md](PRIVACY.md)
covers personal data. Everyone taking part in the project is expected to
follow the [code of conduct](CODE_OF_CONDUCT.md).

## License and ownership

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

Copyright is held by the United Nations Children's Fund (UNICEF). mWater
developed the software for the UNICEF WASH Innovation Hub under contract.

Everything in this repository was written for this project. Development
started from an empty repository on 4 August 2026, and the commit history
shows it from the first commit. No code was taken from mWater's private
codebase (its existing platform or its earlier data integrator), so there is
no pre-existing (background) code to list or license separately. Like any
project it has public npm dependencies; [NOTICE](NOTICE) names the one that
mWater publishes (`ez-localize`, Apache 2.0) and the third-party data and
text the repository includes.
