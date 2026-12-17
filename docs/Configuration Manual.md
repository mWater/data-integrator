# Configuration Manual

This is the reference for every setting of a deployment: where it is, its
default, and what it changes. It is for the team that runs the deployment. The
[Administrator Guide](Administrator%20Guide.md) explains the tasks that use
these settings.

Settings are kept in four places:

| Where | What it holds | Who can change it | When a change applies |
|---|---|---|---|
| [The Settings page](#the-settings-page) | Name, area, languages, account rules, AI features | Administrators | At once |
| [Each integration's Definition tab](#each-integration) | Schedule, area, credentials, options | Editors. Credentials need an administrator | From the next run |
| [The settings file on the server](#the-settings-file-on-the-server) | Storage, capacity limits, alerts, the encryption key | Whoever has root access to the server | After a restart |
| [The installation scripts](#the-installation-scripts) | The host name, firewall and release | Whoever has root access to the server | When the script runs |

Personal preferences, which are the language, theme and password, belong to
each user.

## The Settings page

Click the gear at the top of the page.

| Setting | Default | Effect |
|---|---|---|
| **Deployment name** | mWater Data Integrator | The name on the home page |
| **Default area of interest** | None | The area that integrations load, unless they have their own. Choose a country, or enter a bounding box in degrees. Without one, integrations load the whole world. A change applies to later runs; data already loaded stays as it is until you rebuild |
| **Languages** | All six | The languages that users can choose. Adding one also translates the names and descriptions of the data, which needs the AI features |
| **Account policy**, new password after (days) | Off | Users must choose a new password at sign-in once theirs is older than this. From 1 to 3650 |
| **Account policy**, disable accounts inactive for (days) | Off | Accounts that are not used for this long are disabled. Signing in and using the API count as use. From 1 to 3650 |
| **AI features**, provider | Off | Where AI requests go: OpenRouter, Anthropic, or a custom endpoint |
| **AI features**, base URL | None | The address of your own model server. Only for a custom endpoint |
| **AI features**, API key | None | The key from the provider. Stored encrypted, and needs `INTEGRATOR_SECRET_KEY`. Optional for a custom endpoint |
| **AI features**, model | The provider's default | Which model to use. Required for a custom endpoint. See [Choosing a model](Quickstart.md#choosing-a-model) |
| **Daily limits**, per user | 5 million tokens | The most one user can use in a day, which starts at midnight UTC. Blank means no limit |
| **Daily limits**, whole deployment | 25 million tokens | The most everyone together can use in a day. Blank means no limit |

### Fixed limits

These cannot be changed:

| Limit | Value |
|---|---|
| Length of a sign-in session | 30 days |
| Failed sign-ins before an account is locked | 10, for 15 minutes |
| Shortest password | 8 characters |
| Rows in one Explore answer | 1,000 |
| Rows from a saved query | 10,000 |
| Rows from one API request | 10,000 |
| Time for one query | 15 seconds in Explore and saved queries, 30 seconds for API table requests |
| Scheduled runs at the same time | 2 for each server |
| How long run logs are kept | 90 days. The record of the run itself is kept |
| How long processed webhook events are kept | 30 days |

## Each integration

Open the integration, then the **Definition** tab.

| Setting | Effect |
|---|---|
| **Schedule** | **Manual only**, **Hourly**, **Daily**, **Weekly**, **Monthly**, or **Custom (cron)**. Times are in UTC. Days after the 28th are skipped in shorter months |
| **Accept webhook events** | Lets another system send data to the integration's own address |
| **Batch window in seconds** | How long to collect incoming events before a run. 0 runs at once |
| **Webhook URL** | The address for the sender. It contains a token, so treat it as a password. **Regenerate** gives a new one and stops the old one. Only an administrator can do this |
| **Credentials** | Values that the integration needs to reach its source. Only an administrator can set them |
| **Area of interest** | **Deployment default**, **Country**, **Custom bounding box**, or **Full source extent** |
| **Settings** | The options that this integration offers. The Library's are listed below |

If the server is off at a scheduled time, that run is skipped. The integration
runs again at its next scheduled time.

Other parts of a definition, such as memory and time limits, the rules that
flag values, and the expected interval between deliveries, are changed with
**Design with Agent**. They are described in the
[Integration Library Specification](spec/Integration%20Library%20Specification.md).

### The Library's integrations

The default schedules are in UTC. Change them if several start together on a
small server. The time limit is the longest that one run can take.

| Integration | Default schedule | Option and default | Memory and time limit |
|---|---|---|---|
| `clms_fpar_10daily` | Daily, 06:00 | None. Needs `cdse_s3_credentials` | 4 GB, 15 min |
| `copernicus_dem_glo30` | Manual | None | 4 GB, 2 h |
| `copernicus_spi3` | Monthly, day 10, 06:00 | History to load: 24 months (1 to 120) | 2 GB, 15 min |
| `gdo_drought_risk_agri` | Days 3, 13 and 23, 06:00 | History to load: 24 months (1 to 120) | 2 GB, 15 min |
| `gdo_fapar_anomaly` | Days 3, 13 and 23, 06:00 | History to load: 24 months (1 to 120) | 4 GB, 30 min |
| `gdo_soil_moisture_anomaly` | Daily, 06:00 | History to load: 24 months (1 to 120) | 4 GB, 1 h |
| `gdo_spi3_forecast` | Daily, 08:00 | History to load: 12 monthly issues (1 to 120) | 1 GB, 10 min |
| `geoboundaries_admin_boundaries` | Monthly, day 3, 05:00 | Simplified boundaries: no. Finest level: 5 (0 to 5) | 4 GB, 1 h |
| `gfm_observed_flood_extent` | Daily, 06:00 | History to load: 365 days (1 to 3650) | 4 GB, 1 h |
| `ghs_built_surface` | Manual | None | 4 GB, 1 h |
| `ghs_population` | Manual | Years: automatic, which is every published year for a country | 4 GB, 3 h |
| `glofas_river_discharge` | Daily, 06:00 | Days kept current: 90 (1 to 366). Needs `cds_api_token` | 4 GB, 1 h |
| `hydrosheds_hydrography` | Manual | None | 4 GB, 20 min |
| `insitu_sensor_webhook` | When readings arrive | None. Batch window: 900 seconds | 512 MB, 5 min |
| `worldpop_population` | Monthly, day 1, 06:00 | Years: automatic, which is every published year for a country | 4 GB, 3 h |

A longer history takes effect when you click **Rebuild from Source**. Later
runs alone do not fetch it.

## The settings file on the server

`/etc/data-integrator/env` holds one setting on each line, as `NAME=value`. The
installation writes the first seven below and leaves the others at their
defaults. [.env.example](../.env.example) documents every setting, including
those used only for development.

To change one:

```sh
sudo cp -p /etc/data-integrator/env /etc/data-integrator/env.previous
sudo nano /etc/data-integrator/env
sudo systemctl restart data-integrator
sudo bash /opt/data-integrator/deploy/health.sh
```

A restart interrupts the runs in progress, so check first that nothing
important is running. If a value is not valid, the service does not start, and
the log says which one:

```sh
sudo journalctl -u data-integrator -n 20
```

The file holds passwords and the encryption key. Keep its permissions as they
are, and do not copy it into an email or a ticket. Delete the copy you made when
you no longer need it.

### Written by the installation

| Name | Value | Purpose |
|---|---|---|
| `DATABASE_URL` | Generated | Address of the database, with its password |
| `PORT` | 8080 | The port of the service behind the web proxy |
| `RASTER_STORE_PATH` | `/var/lib/data-integrator/raster-store` | Map layer files. The database must be able to read this path |
| `FILE_STORE_PATH` | `/var/lib/data-integrator/file-store` | Uploaded files |
| `WORK_ROOT` | `/var/lib/data-integrator/work` | Working space for runs. Can be rebuilt |
| `TILE_CACHE_PATH` | `/var/lib/data-integrator/tile-cache` | Map images. Rebuilt when needed |
| `INTEGRATOR_SECRET_KEY` | Generated | Encrypts the credentials and the AI key. **Never change it** on a deployment that has credentials, because they can no longer be read. Keep a copy in your backups |

### Capacity

Amounts of disk and memory are in megabytes.

| Name | Default | Effect |
|---|---|---|
| `SANDBOX_MEMORY_MB` | The server's memory less 2,048 | Memory that all runs together can use. Others wait. Lower it if the website becomes slow during runs |
| `JOB_MAX_MEMORY_MB` | Same as `SANDBOX_MEMORY_MB` | The most memory for one run |
| `JOB_MAX_CPUS` | All processor cores | The most cores for one run |
| `JOB_MAX_TIMEOUT_MIN` | 360 | The most minutes for one run |
| `WORK_QUOTA_MB` | 20480 | Disk that one integration can keep between runs |
| `TMP_QUOTA_MB` | 20480 | Temporary disk for one run |
| `MIN_FREE_DISK_MB` | 2048 | Runs do not start, and those in progress stop, when less disk than this is free |
| `TILE_CACHE_MB` | 1024 | Disk for map images. The oldest are deleted first |
| `TILE_RENDER_CONCURRENCY` | 3 | Map images drawn at the same time. Lower it on a server that is short of memory |
| `FILE_UPLOAD_MAX_MB` | 100 | The largest uploaded file. After you change it, run `setup.sh` again so that the web proxy accepts the same size |

For the disk, temporary disk, free space, memory, processor and time limits, 0
turns the limit off. Do not do this on a server in use: one faulty integration
could then stop the whole server.

### Network, alerts and AI

| Name | Default | Effect |
|---|---|---|
| `JOB_BLOCKED_ADDRESSES` | None | Internet addresses that integrations may not contact, separated by commas. Private networks are always blocked. Add the server's own public address |
| `ALERT_WEBHOOK_URL` | None, so no alerts | Where [alerts](Deployment.md#alerts) are sent. Treat it as a password |
| `LIBRARY_PATH` | The Library that comes with the release | A folder that holds [another library](Deployment.md#using-another-integration-library) |
| `BASEMAP_UPSTREAM` | `https://tiles.openfreemap.org` | Where the background map comes from. `off` removes the background map |
| `BASEMAP_STYLE_LIGHT`, `BASEMAP_STYLE_DARK` | `styles/positron`, `styles/dark` | The style of the background map in each theme |
| `AGENT_RESPONSE_TIMEOUT_MIN` | 5 | Minutes to wait for each answer from the AI model. Raise it for a slow model of your own |
| `AGENT_EFFORT` | `medium` for the default model | How much an OpenRouter model reasons before it answers: `none`, `minimal`, `low`, `medium`, `high` or `xhigh`. Higher costs more |

## The installation scripts

Give these on the command line, before the name of the script. All three
scripts can be run again safely.

### setup.sh

Installs a server. See [Install](Deployment.md#install).

| Name | Default | Effect |
|---|---|---|
| `ADMIN_EMAIL` | Required | The first administrator |
| `PUBLIC_HOSTNAME` | None | The name of the site. With it, the script sets up HTTPS and opens ports 80 and 443 |
| `SETUP_FIREWALL` | 1 | 0 leaves the server's firewall alone |
| `OPENROUTER_API_KEY`, `ANTHROPIC_API_KEY` | None | Sets the AI provider at the first start. You can also do this later in Settings |
| `REPO_URL`, `REPO_REF` | The project's repository | Where to get the software, if it is not on the server yet |

`setup.sh` writes the web proxy's configuration again each time. If you edited
`/etc/caddy/Caddyfile`, keep a copy.

### configure.sh

Applies the main settings from the command line, which helps when you set up
several deployments alike. See [Configure](Deployment.md#configure).

| Name | Default | Effect |
|---|---|---|
| `AOI` | Unchanged | The default area, as a three-letter country code such as `MDG`. `global` clears it |
| `SITE_TITLE` | Unchanged | The deployment name |
| `USERS_FILE` | None | A file with one user on each line: email, password and role. **Always write the role.** A line without one creates an administrator. Delete the file afterwards |
| `INSTALL_LIBRARY` | 1 | 0 installs nothing from the Library |
| `SKIP_LIBRARY` | None | Library integrations to leave out, separated by spaces |
| `RUN` | 1 | 0 installs without starting the first runs |

### update.sh

Installs a release. See [Upgrade](Operating%20Procedures.md#upgrade).

| Name | Default | Effect |
|---|---|---|
| `REF` | What is already on the server | The release to install, such as `v1.2.3` |
| `IMAGES` | 0 | 1 also rebuilds the sandbox images. The release notes say when this is needed |
