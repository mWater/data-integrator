# Privacy

The Data Integrator is software that an institution installs and runs on its
own server. mWater and UNICEF operate no service behind it: the software
sends them nothing, has no usage tracking, and they cannot see a deployment's
data or its users. The institution that runs a deployment decides what it
holds and who may use it, and is the data controller for any personal data in
it.

This page says what personal data the software itself holds, where data can
leave a deployment, and what an operator should do about personal data in the
sources it integrates.

## Personal data the platform holds

The platform is built for environmental and infrastructure data. What it
holds about people is what it needs to sign them in and to record who did
what.

| What | Where | Kept |
|---|---|---|
| Account: email address, password hash, role, time of last activity, when the AI notice was accepted | Database | Until an administrator removes the account. Removal erases the email address and password and deletes the account's sessions, tokens and AI sessions; what the account saved stays, with no author shown. Disabling an account blocks sign-in and keeps everything |
| Sign-in sessions: a hash of the session cookie and its expiry | Database | 30 days, or until sign-out or the account being disabled; a password change ends the account's other sessions |
| API tokens: a hash of the token, its label, when it was last used | Database | Until the owner revokes it or it expires |
| Attribution: who installed an integration, saved a version of an integration or dashboard, saved a query, made a dashboard public, or uploaded a file | Database | With the record it describes |
| Uploaded files: the original filename, and the file itself | Database and file store | Until an administrator purges the version or the integration is deleted. Viewers do not see filenames or uploaders, since both can name a person |
| AI sessions: the messages a user typed, the model's replies, and what the model was shown (samples of query results, output of test code) | Database | Until the user or an administrator deletes the session, or the account is removed. The design session of an installed integration stays with the integration, and loses its link to the account when the account is removed |
| AI usage: tokens used per user per day | Database | Until the account is removed, when its counts are added to a total that belongs to no user |
| Security event log: sign-in attempts and every change made through the API, with the email address, the network address and the time | The server's system log | As the operator's log settings say; the application does not remove them |
| Run logs and received webhook events | Database | Run logs 90 days; a webhook event 30 days after it arrived, once a run has read it |

The only cookie is the sign-in session cookie. The browser also keeps the
chosen language and display settings. There is no analytics or advertising
code.

Passwords are stored as salted scrypt hashes. Credentials for data sources
and the AI provider's key are encrypted with a key held on the server.
[Deployment](docs/Deployment.md#security-event-log) lists the fields of the
security event log, and [Database](docs/Database.md) every table.

## Personal data in the sources you integrate

An integration loads whatever its source publishes. The integrations in the
library carry no personal data: they load satellite and model grids,
administrative boundaries, river networks, population counts per grid cell,
and sensor readings. A deployment can also integrate national systems and
uploaded spreadsheets, and those may hold personal data: a household survey,
a list of water point caretakers with phone numbers, customer records from a
utility.

The operator decides what to load and is responsible for it. Where a source
holds personal data:

- load totals for an area or a facility in place of records about people,
  wherever the purpose allows;
- leave out columns that identify people (names, phone numbers, identity
  numbers, exact household locations) in the integration, before the data is
  stored;
- remember who can read it: every account with the viewer role can read every
  table, and a dashboard an administrator makes public can be read by anyone
  with its link;
- remember what the AI features see: the designer's test code can print
  records from the source it is working on, and Explore and the dashboard builder
  read samples of stored rows, and all of it goes to the model. For such a
  source use a model the operator runs itself, or write the integration
  without the designer.

A file uploaded by mistake can be purged by an administrator (see
[Integration Files](docs/Integration%20Files.md#storage-and-retention)).

## Where data goes

Data stays on the deployment's server unless the operator sets up one of
these:

- **An AI model provider.** The integration designer, Explore and the
  dashboard builder send the model the user's messages, table and column
  names, SQL and samples of the rows it returns, and integration code with
  the output of its test runs, which can include records from the source.
  Passwords and stored credentials are never sent. With a hosted provider
  this leaves the deployment, and each user accepts a notice listing what is
  sent before first use. With a model the operator runs itself nothing
  leaves.
  With no model configured the AI features are off and everything else works.
  The "AI and Data Privacy" page in the application says which of these a
  deployment uses.
- **An alert address.** If `ALERT_WEBHOOK_URL` is set, the server posts the
  names of integrations that fail or go overdue, with the error, to that
  address.
- **Public dashboards.** A dashboard is private until an administrator makes
  it public.
- **API tokens.** Whoever holds a token can do what its user can.
- **Saved query links.** An editor or administrator can save the query behind
  an Explore answer, which gives it a link. Whoever holds the link can read
  that query's current result without signing in, until the link is replaced
  or the query deleted. The Explore page lists every saved query and when its
  link was last used.

Two kinds of request leave the server without carrying its data.
Integrations fetch from the publishers of the data they load, with the
credentials the operator entered for that source. The server fetches basemap
tiles for maps from OpenFreeMap on behalf of its users, so the tile service
sees the server's address and not the users'; `BASEMAP_UPSTREAM` points it at
another tile server or turns the basemap off.

## Applicable law

A deployment is subject to the data protection law of the country and
institution that run it. The software does not make a deployment compliant by
itself. It gives the operator what compliance usually requires: accounts with
roles, a log of sign-ins and changes, encryption of stored credentials,
export of every table in open formats (CSV, JSON, GeoJSON), a limit on how
long run logs are kept, and the choice of where an AI model runs, including
not using one.

A request from a person about their data (to see it, correct it or have it
removed) goes to the institution that runs the deployment. An administrator
removes a person's account under Settings, Manage Users. The security event log is
outside the application, so entries that name the account stay in it for as
long as the operator's log settings keep them.

## Content

The platform is not a place where the public posts content. Only people with
an account on a deployment can add to it, and nothing is visible without an
account except a dashboard an administrator has made public. Content
moderation therefore does not apply.

## Security

To report a vulnerability, see [SECURITY.md](SECURITY.md).
