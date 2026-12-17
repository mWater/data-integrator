# Administrator Guide

This guide is for the team that runs a deployment of the Data Integrator: the
people who set it up, manage its users, connect data sources and respond when
something fails. Everything here is done in the web interface unless it says
otherwise.

Related documents:

- [Deployment](Deployment.md): install, update and secure the server
- [Configuration Manual](Configuration%20Manual.md): every setting, its default
  and its effect
- [Operating Procedures](Operating%20Procedures.md): short checklists for
  routine work
- [User Guide](User%20Guide.md): for the people who use the data
- [Training](Training.md): exercises for new administrators
- [Running Costs and Sizing](Running%20Costs%20and%20Sizing.md): AI costs and
  server sizes

Contents:

- [How the platform works](#how-the-platform-works)
- [Set up a new deployment](#set-up-a-new-deployment)
- [Manage users](#manage-users)
- [Turn on the AI features](#turn-on-the-ai-features)
- [Add an integration](#add-an-integration)
- [Manage an integration](#manage-an-integration)
- [Set credentials](#set-credentials)
- [Work with uploaded files](#work-with-uploaded-files)
- [Monitor the deployment](#monitor-the-deployment)
- [Investigate a failed run](#investigate-a-failed-run)
- [Control what is shared outside](#control-what-is-shared-outside)
- [Run commands on the server](#run-commands-on-the-server)

## How the platform works

Each data source is connected by one **integration**. An integration has a
**definition** (its source, schedule, area, outputs and checks) and a short
program that fetches the data. Each time it fetches data is a **run**.

A run happens on a schedule, when a file is uploaded, when another system
sends data, or when someone clicks **Run Now**. The program runs in an isolated
sandbox with limits on memory, time and disk. When it succeeds, its output is
saved as tables or as map layers. When it fails, the data from the last
successful run stays in place.

The server needs three things to work: the application, the PostgreSQL
database, and the folders that hold raster files and uploaded files. A backup
must cover all three, and the settings file.

## Set up a new deployment

Install the server first, as described in [Deployment](Deployment.md#install).
The installation prints a password for the first administrator. Then:

1. **Sign in and change the password.** Open the menu under your email address,
   click **Settings**, and go to **Password**.
2. **Name the deployment.** In **Settings**, enter a name under **Deployment
   name**. It appears on the home page.
3. **Set the default area of interest.** Choose your country and save. Do this
   before you install any integration. Without it, integrations load data for
   the whole world, which can take many gigabytes of disk.
4. **Choose the languages** to offer.
5. **Add a second administrator**, so that one person's absence does not lock
   the team out. See [Manage users](#manage-users).
6. **Turn on the AI features**, if your organization allows them.
7. **Install two or three integrations** from the Library, and check that they
   run.
8. **Set up alerts and backups.** See
   [Monitor the deployment](#monitor-the-deployment) and
   [Operating Procedures](Operating%20Procedures.md#back-up).
9. **Add the other users.**

![The Settings page](images/settings.png)

## Manage users

Click the gear at the top of the page, then **Manage Users**.

![The Users page, with a list of accounts and their roles](images/users.png)

### Roles

| Role | Give it to | They can |
|---|---|---|
| Viewer | Analysts, decision makers, external systems | Read all data, ask questions in Explore, open dashboards and saved queries |
| Editor | Data managers | Also add, change, run and pause integrations, upload files, build dashboards and save queries |
| Admin | The operations team | Also set credentials, manage users and settings, and make dashboards public |

Every user can read all the data in the deployment. Access cannot be limited
to some tables. If a data set must be kept from some users, put it in a separate
deployment.

Integration code can send data to the internet, so give the editor role only to
people you trust with the data.

### Add a user

1. Enter the email address, choose the role, and click **Add User**.
2. Copy the password. It is shown once.
3. Give it to the person through a safe channel, and ask them to change it.

The platform sends no email. You pass on the address of the site and the
password yourself.

### Other changes

| To | Do this | Effect |
|---|---|---|
| Change a role | Choose the new role in the list | Applies at once |
| Help someone who forgot their password | **Reset Password** | Shows a new password once, ends their sessions, and unlocks the account if it was locked |
| Block someone | **Disable** | Ends their sessions and stops their API tokens at once. You can reverse it with **Enable** |
| Delete someone | **Remove** | Deletes their email address, password, API tokens and AI chats. What they saved stays, with no author. This cannot be undone |

You cannot disable, demote or remove the last active administrator, and you
cannot remove your own account.

### Password and inactivity rules

Under **Settings**, **Account policy** can require a new password after a
number of days, and can disable accounts that have not been used for a number
of days. Both are off until you enter a number.

The platform has no multi-factor sign-in of its own. To require it, place the
platform behind your organization's sign-in service, as described in
[Single sign-on and multi-factor authentication](Deployment.md#single-sign-on-and-multi-factor-authentication).

### Give another system access

An external system uses an API token, which acts with the role of the account
that owns it.

1. Add a user for that system alone, with the viewer role.
2. Create a token [on the server](#run-commands-on-the-server):

   ```sh
   user token dashboard-system@example.org "Ministry dashboard"
   ```

3. Give the token to the system's owner through a safe channel. It is shown
   once.

To stop the access, disable the account. The [API guide](API.md) says what a
system can read.

## Turn on the AI features

Three features use an AI model: the designer that builds integrations, Explore,
and the dashboard builder. Everything else works without one, including
scheduled runs and existing dashboards.

Before you choose a provider, decide whether your organization's rules allow
questions and samples of data to be sent to it. [Privacy](../PRIVACY.md) lists
what each request can contain. To keep all AI traffic on your own servers, use
a custom endpoint with a model that you host.

1. In **Settings**, go to **AI features**.
2. Choose a provider:
   - **OpenRouter** or **Anthropic**: paste the API key from your account with
     that provider.
   - **Custom endpoint**: enter the address of your own model server and the
     name of the model.
3. Leave **Model** blank to use the default. See
   [Choosing a model](Quickstart.md#choosing-a-model).
4. Click **Save and Test**. The server sends a short test request, and saves
   the settings only if the provider answers.

With OpenRouter or Anthropic, each person is asked to accept a notice before
their first request. They are asked again if you change the provider.

**Control the cost.** Under **Daily limits**, set how many tokens each user and
the whole deployment may use in a day. Providers charge by the token. The
defaults are 5 million for each user and 25 million for the deployment. Set a
spending limit in your account with the provider too.
[Running Costs and Sizing](Running%20Costs%20and%20Sizing.md) gives the cost
of each task with each recommended model.

To turn the features off, choose **Off** and click **Turn Off AI**. This also
deletes the saved key.

## Add an integration

There are three ways. Use the first that fits.

### Install from the Library

The Library holds integrations that are already written, for sources such as
population, administrative boundaries, drought, floods and river flow.

1. Click **Library**, find the integration, and click **View details** to read
   about its source and license.
2. Click **Install**.

   ![The confirmation before an integration is installed](images/install-confirm.png)

3. Check the schedule and the area of interest.
4. Clear **Run ingestion now** if the integration needs a credential.
   Otherwise its first run fails, because the credential is not saved yet.
5. Click **Install**.
6. Open the integration and watch its first run. Some take an hour or more.

These entries need something from you first:

| Entry | What it needs |
|---|---|
| River discharge (`glofas_river_discharge`) | A free account with the Copernicus Climate Data Store, and its token as the credential `cds_api_token` |
| CLMS 10-daily FPAR (`clms_fpar_10daily`) | A free account with the Copernicus Data Space Ecosystem, and its S3 keys as the credential `cdse_s3_credentials` |
| In-situ Sensor Webhook (`insitu_sensor_webhook`) | Sensors, or a system that collects from them, that send readings to its webhook address |

Copernicus DEM, GHSL Population, GHSL Built-up Surface and HydroSHEDS have no
schedule, because their sources rarely change. Run them once, and again when
the source publishes a new edition.

When the Library has a newer version of an installed integration, it shows
**Update**. An update keeps your area, schedule, limits and settings.

### Import from another deployment

1. In the other deployment, open the integration, open the menu beside **Run
   Now**, and click **Export**.
2. In yours, click **Integrations**, then **Import**, and choose the file.
3. It arrives paused. Open the **Code** tab, and read what it does and which
   addresses it contacts. Import only from people you trust.
4. Set its credentials if it needs any. Credentials are never in the exported
   file.
5. Click **Run Now** and check the result.
6. Open the menu and click **Resume**, so that its schedule starts.

![A new integration after import, marked as paused](images/imported.png)

### Design a new one

This needs the AI features. Click **Integrations**, then **New Integration**,
and describe the source. A good description says:

- where the data is, with a link to its documentation
- what each row or map layer should hold, and in which units
- how often it changes, and how far back you need it
- what a wrong value would look like, so that it can be flagged

The agent reads the documentation, writes the program, and tests it. If it
needs a credential, it shows a form. Enter the value there, never in the
conversation, so that it does not reach the AI model.

Before you finish the session, check that:

- values match the source for a few places and dates that you know
- units and dates are right
- the description, source, license and limitations are filled in
- it uses the deployment's area of interest
- the schedule is no more frequent than the source needs

## Manage an integration

Click **Integrations**, then the integration's name. Tabs show its data, runs,
definition and code.

The menu beside **Run Now** holds:

| Action | Effect |
|---|---|
| **Design with Agent** | Opens a conversation to change the integration |
| **Rename** | Changes the name. The identifier and address stay the same |
| **Rebuild from Source** | Runs as if for the first time, and fetches everything again. Use it after you enlarge the area or the history |
| **Pause** and **Resume** | Stops and restarts the schedule. A paused integration does not appear in the warnings or alerts |
| **Export** | Downloads the definition as a file, without data or credentials |
| **Delete** | Deletes the integration **and all the data it loaded**. This cannot be undone |

To stop an integration but keep its data, use **Pause**, not **Delete**.

On the **Definition** tab you can change the schedule, the area, and the
settings that the integration offers. Times are in Coordinated Universal Time
(UTC). Each change is kept under **Version History**, with who made it and
when.

![The Definition tab, with the schedule and the area](images/definition-tab.png)

A new area or setting applies to later runs. Data already loaded does not
change until you rebuild.

Keep at least an hour between heavy integrations. Two scheduled runs can work
at the same time, and the others wait.

## Set credentials

A credential is a password, key or token that an integration uses to reach its
source. Only an administrator can set one.

1. Open the integration, then the **Definition** tab, and find
   **Credentials**.

   ![The Credentials section, with one value missing](images/credentials.png)

2. Click **Set**, paste the value, and click **Save**. If another integration
   already has the same credential, use **Copy from…**.
3. Click **Run Now**, and check that the run succeeds.

Values are stored encrypted. Nobody can read them back in the interface, so
keep the original in your organization's password manager. Use an account that
belongs to the organization, not to one person.

They are encrypted with the key `INTEGRATOR_SECRET_KEY` in the server's
settings file. If you lose that key, every credential must be entered again.
Keep it in your backups.

## Work with uploaded files

Some integrations read a file that someone uploads, such as a spreadsheet of
water points. They have a **Files** section on their page.

1. Click **Upload…**, or **Replace…** when there is already a file.
2. Choose the file. The integration runs at once.
3. Open the **Runs** tab and check the result.

If the run succeeds, the new file becomes the current version. If it fails, the
old file stays current and the data does not change.

Every version is kept under **History**. To go back, click **Run with this
version** beside the one you want.

The largest file is 100 MB, unless your server sets another limit.

If someone uploads a file with personal data by mistake, upload a correct file
first, then delete the wrong version
[on the server](#run-commands-on-the-server). The first command lists the
versions and their identifiers:

```sh
files list <integration-id>
files purge <version-id> --by <your-admin-email>
```

## Monitor the deployment

### Warnings on the home page

| Warning | Meaning | What to do |
|---|---|---|
| **failed** | The latest run failed or ran out of time | [Investigate it](#investigate-a-failed-run) |
| **credentials** | A credential is missing | [Set it](#set-credentials) |
| **flagged** | Data was loaded, but some values broke a rule or were left out | Open the run and read the messages. Check the values with the source |
| **overdue** | No successful run for twice the expected interval | [Find out why](Operating%20Procedures.md#an-integration-is-overdue). Often a sensor stopped sending |

A run that succeeds but finds nothing new raises no warning. To see how recent
a map layer is, look at **Latest observation** on the Data page.

Integrations that are paused do not appear here. Look at the **Paused** filter
on the Integrations page now and then.

### Alerts

The server can post a message to a chat channel when an integration fails,
becomes overdue or recovers. It sends one message for each change, so a source
that fails every night is reported once. See [Alerts](Deployment.md#alerts) for
how to set it up.

An integration can be overdue only if its definition says how often data
should arrive. Most scheduled Library integrations do. Those for administrative
boundaries and sensors do not, because the right interval depends on your
country or your sensors. To have one watched, ask for it in **Design with
Agent**: "Set the expected cadence to one day."

### The server

Run the health check on the server once a day, or let it run by itself:

```sh
sudo bash /opt/data-integrator/deploy/health.sh
```

It reports on the service, database, scheduler, memory, disk and recent runs. It
ends with an error status when something needs attention. See
[Operating Procedures](Operating%20Procedures.md#check-the-deployment-each-day).

Sign-ins and changes are recorded in the
[security event log](Deployment.md#security-event-log).

## Investigate a failed run

Open the integration, then the **Runs** tab. The **Result** column says why the
run ended. Hold the pointer over it to read the whole message.

![The Runs tab, with one failed run and one flagged run](images/run-failed.png)

The data from the last successful run is still in place, so you have time to
find the cause.

| The message mentions | Likely cause | What to do |
|---|---|---|
| A secret that is not set | The credential is missing | [Set it](#set-credentials) |
| 401, 403, unauthorized or forbidden | The credential expired or was withdrawn, or the source's terms must be accepted again | Sign in at the source, renew the credential, and replace it |
| 404 or not found | The source moved or renamed its files | Check the source's website. Update the integration from the Library, or use **Design with Agent** |
| 429 or too many requests | The source limits how often you can ask | Wait, then run less often |
| 500, 502, 503, connection or name resolution | The source or the network has a problem | Wait an hour and click **Run Now**. If several integrations fail together, check the server's own connection |
| Missing columns, or a value that cannot be read | The uploaded file or the source changed its format | Correct the file, or use **Design with Agent** |
| A memory limit, or a timeout | The area or history is too large for the limits | Reduce the area or history, or ask in **Design with Agent** for higher limits |
| Disk or free space | The server is short of disk | See [The disk is filling up](Operating%20Procedures.md#the-disk-is-filling-up) |
| **worker lease expired** | The server was restarted or stopped during the run | Nothing. It runs again at the next scheduled time, or click **Run Now** |

A run can show **running** for some time before it starts to work, because it
waits for memory that other runs are using.

If you cannot find the cause, click **Design with Agent** and write "The last
run failed. Find out why and fix it." Check its result before you rely on the
data.

To ask for help, open an issue in the
[project's repository](https://github.com/mWater/data-integrator/issues).
Include the version, the integration's identifier and the message. The issue
is public, so leave out credentials, personal data and server addresses. Report
a security problem privately, as described in [Security](../SECURITY.md).

## Control what is shared outside

Data can leave the deployment, or be read with no account, in these ways.
Review them every few months.

| Way | Who can read it | Where to check | How to stop it |
|---|---|---|---|
| Public dashboard | Anyone with the link | Dashboards marked **public** | **Make Private** in the menu on the dashboard's row |
| Saved query link | Anyone with the link | Explore, **Saved queries**, which shows when each link was last used | **Replace link** or **Delete** |
| API token | Whoever holds it, with the account's role | Users that belong to systems | Disable the account |
| AI requests | The AI provider | Settings, **AI features** | Choose **Off**, or use your own model server |

Before you make a dashboard public, check that it shows no personal data, and
no exact locations that should stay private. It becomes public as soon as you
click **Make Public**.

[Privacy](../PRIVACY.md) lists the personal data that the platform holds and
how long it keeps it.

## Run commands on the server

Some tasks need the command line. Sign in to the server, then type this before
the command:

```sh
sudo -H -u integrator bash -c 'set -a; . /etc/data-integrator/env; set +a; cd /opt/data-integrator && node apps/server/dist/cli.js <command>'
```

For example, to list the users:

```sh
sudo -H -u integrator bash -c 'set -a; . /etc/data-integrator/env; set +a; cd /opt/data-integrator && node apps/server/dist/cli.js user list'
```

| Command | What it does |
|---|---|
| `user list` | Lists the accounts |
| `user passwd <email>` | Asks for a new password and sets it. Use it when every administrator is locked out |
| `user token <email> [name]` | Creates an API token and shows it once |
| `secret list` | Lists the credentials that are set, without their values |
| `files list <integration>` and `files purge <version> --by <email>` | Lists and deletes uploaded files |
| `alert-test` | Sends a test alert |
| `register-rasters --all` | Registers the raster files with the database again, after the raster store moved |
