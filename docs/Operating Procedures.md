# Operating Procedures

Short checklists for the routine work of running a deployment, written for
whoever is on duty. The [Administrator Guide](Administrator%20Guide.md)
explains the background, and the
[Configuration Manual](Configuration%20Manual.md) describes each setting.

| When | Procedure |
|---|---|
| Every day | [Check the deployment](#check-the-deployment-each-day), and confirm that the [backup](#back-up) ran |
| When an alert arrives | [An integration failed](#an-integration-failed) or [is overdue](#an-integration-is-overdue) |
| When the site does not open | [The site does not open](#the-site-does-not-open) |
| When space runs low | [The disk is filling up](#the-disk-is-filling-up) |
| Every month | [Monthly check](#monthly-check) |
| When a release is published | [Upgrade](#upgrade) |
| Every six months | Practice a [restore](#restore) on a spare server |
| When staff change | [Someone joins](#someone-joins) or [leaves](#someone-leaves) |
| When a credential expires or leaks | [Replace a credential](#replace-a-credential) |

Fill this in for your deployment, and keep it with your team's own records, not
in a public place:

- Address of the site, and how to reach the server
- Administrators, and who is on duty
- Where the backups are, and who can open them
- Which channel receives the alerts
- The accounts used for Copernicus, the AI provider and other sources, and who
  holds them

Commands on this page are run on the server, as root. Open a root shell first
with `sudo -i`.

## Check the deployment each day

About five minutes.

1. Open the home page and read the warnings.
   - *failed*: go to [An integration failed](#an-integration-failed).
   - *overdue*: go to [An integration is overdue](#an-integration-is-overdue).
   - *credentials*: go to [Replace a credential](#replace-a-credential).
   - *flagged*: open the run and read which values were flagged. Compare them
     with the source. If they are wrong, tell the people who use the data.
2. Run the health check:

   ```sh
   bash /opt/data-integrator/deploy/health.sh && echo OK
   ```

   `OK` on the last line means that nothing needs attention. Otherwise read
   the report:

   | The report shows | Do this |
   |---|---|
   | A service that is not `active`, or `db down` | [The site does not open](#the-site-does-not-open) |
   | `scheduler disabled`, or no runs since start | Restart with `systemctl restart data-integrator`. If it returns, read the log |
   | `FAILING` and a name | [An integration failed](#an-integration-failed) |
   | Disk at 85% or more | [The disk is filling up](#the-disk-is-filling-up) |
   | Less than 1,024 MB of memory free | Check again when the current runs finish. If it returns often, lower `SANDBOX_MEMORY_MB` or add memory |
   | `stale heartbeat` | A run lost contact with the server. Check again in ten minutes. If it is still there, restart the service |

3. Confirm that last night's backup exists and is not empty.
4. Write down anything you did.

To have the server run the check by itself and email the report when something
is wrong, add it to cron. The server must be able to send mail:

```
MAILTO=operations@example.org
0 6 * * * root /usr/bin/bash -c 'out=$(bash /opt/data-integrator/deploy/health.sh) || echo "$out"'
```

Save these lines in the file `/etc/cron.d/data-integrator-health`.

## An integration failed

The data from its last successful run is still in place.

1. Open the integration, then the **Runs** tab. Read the message in the
   **Result** column.
2. Check whether others failed at the same time. If so, the cause is probably
   the server or its internet connection.
3. If the message mentions the network, or an error from the source's server,
   wait an hour and click **Run Now**.
4. Otherwise use the table in
   [Investigate a failed run](Administrator%20Guide.md#investigate-a-failed-run).
5. After a correction, click **Run Now**, and check that the run succeeds.
6. If it cannot be corrected within a day, tell the people who use the data how
   old it is.
7. If the source closed for good, **Pause** the integration. Do not delete it:
   deleting it also deletes its data.

## An integration is overdue

No run has succeeded for twice the expected interval. A run that finds nothing
new still counts as a success, so the cause is usually that runs do not start,
or that a sensor sends nothing.

**Data from a website or service**

1. Open the **Runs** tab. If the latest runs failed, go to
   [An integration failed](#an-integration-failed).
2. If there are no recent runs, open the **Definition** tab and check that it
   has a schedule.
3. If it has one, run the health check, and see whether the scheduler is
   running and whether many runs are queued.
4. Click **Run Now**.

**Sensors**

1. Find out whether all the sensors stopped, or one. Ask Explore "When did
   each sensor last report?", or look at the table.
2. If all stopped, check the system that forwards the readings, and that it
   uses the current webhook address.
3. If one stopped, ask the field team to check its power and its signal.

## The site does not open

1. Check that the server answers. If you cannot sign in to it, contact whoever
   hosts it.
2. Run the health check, and see which service is not active.
3. Restart what is down. `postgresql` is the database and `caddy` is the web
   proxy:

   ```sh
   systemctl restart postgresql
   systemctl restart data-integrator
   systemctl restart caddy
   ```

4. If the service does not stay up, read the last lines of its log. A wrong
   value in the settings file is named there:

   ```sh
   journalctl -u data-integrator -n 50
   ```

5. If the browser warns about the certificate, check that the site's name
   still points to this server and that ports 80 and 443 are open. Then read
   `journalctl -u caddy -n 50`.
6. If nothing helps, copy the log, remove passwords and addresses from it, and
   ask for help.

## The disk is filling up

Runs stop when less than 2 GB is free, so act at 85%.

1. See what uses the space:

   ```sh
   df -h /var/lib/data-integrator
   du -sh /var/lib/data-integrator/*
   du -sh /var/lib/data-integrator/raster-store/* | sort -h | tail
   ```

2. Check that backups are not kept on the same disk.
3. Depending on what is large:
   - `raster-store`: look for an integration with a larger area or longer
     history than you need. Delete integrations that nobody uses. This
     deletes their data, so ask the users first.
   - `work`: this is working space. It is kept between runs to save downloads,
     and has a limit for each integration.
   - `file-store`: old versions of uploaded files. Delete them with
     [`files purge`](Administrator%20Guide.md#work-with-uploaded-files).
4. If everything is needed, add disk.

Never delete files in `raster-store` or `file-store` by hand. The database
refers to them.

## Back up

Back up every night, and before each upgrade. A backup has four parts:

| Part | Why |
|---|---|
| The database | Tables, users, definitions, dashboards and settings |
| `/etc/data-integrator/env` | The encryption key. Without it, the stored credentials cannot be read |
| `/var/lib/data-integrator/raster-store` | Map layer files |
| `/var/lib/data-integrator/file-store` | Uploaded files |

Copy the database first and the files after it, so that every file the database
refers to is in the copy.

1. Create the script `/usr/local/sbin/data-integrator-backup`. Change `DEST` to
   a disk that is not the server's own:

   ```sh
   #!/usr/bin/env bash
   set -euo pipefail
   umask 077
   DEST=/mnt/backup/data-integrator
   DAY=$DEST/$(date +%F)
   mkdir -p "$DAY"
   # Under a temporary name first, so that a broken copy never looks complete
   sudo -u postgres pg_dump -Fc integrator > "$DAY/integrator.dump.partial"
   mv "$DAY/integrator.dump.partial" "$DAY/integrator.dump"
   cp /etc/data-integrator/env "$DAY/env"
   git -c safe.directory='*' -C /opt/data-integrator log -1 --format='%H %D' > "$DAY/version"
   # A file never changes after it is written, so one copy serves every day's
   # database. Do not add --delete: older databases still refer to older files
   rsync -a /var/lib/data-integrator/raster-store /var/lib/data-integrator/file-store "$DEST/"
   ```

2. Run it once, and check the result:

   ```sh
   chmod 700 /usr/local/sbin/data-integrator-backup
   data-integrator-backup && ls -lh /mnt/backup/data-integrator/*/
   ```

3. Schedule it. Save this line in `/etc/cron.d/data-integrator-backup`:

   ```
   0 1 * * * root /usr/local/sbin/data-integrator-backup
   ```

4. Keep at least 14 days of databases, and one copy in another building or
   another cloud region.

The backup holds all the data, the users' email addresses and the encryption
key. Encrypt it, and let only the operations team open it.

An uploaded file that you [purge](Administrator%20Guide.md#work-with-uploaded-files)
because it held personal data stays in the backup. Delete it from there too.

A backup that nobody has restored may not work. Practice the next procedure
every six months.

## Restore

### On a new server

Use this after the server is lost, or to practice. You need an empty Ubuntu
24.04 server and a copy of the backup.

**The order matters.** The settings file goes in before `setup.sh` runs. The
script then keeps your encryption key and gives the file the new server's
database password. If you copy the file in afterwards, the service cannot open
the database.

1. Copy the backup to the new server, for example to `/mnt/backup`. Set the day
   that you want:

   ```sh
   BACKUP=/mnt/backup/data-integrator
   DAY=$BACKUP/2026-12-16
   cat "$DAY/version"
   ```

2. Put the settings file in place:

   ```sh
   mkdir -p /etc/data-integrator
   install -m 600 "$DAY/env" /etc/data-integrator/env
   ```

3. Get the release that the backup came from, and install it. Use the same
   administrator and site name as before. To practice, leave
   `PUBLIC_HOSTNAME` out:

   ```sh
   git clone --branch v1.2.3 https://github.com/mWater/data-integrator /opt/data-integrator
   ADMIN_EMAIL=you@example.org PUBLIC_HOSTNAME=integrator.example.org \
     bash /opt/data-integrator/deploy/setup.sh
   ```

   Ignore the password that it prints. The restored accounts replace it.

4. Stop the service, and restore the database and the files:

   ```sh
   systemctl stop data-integrator
   sudo -u postgres pg_restore --clean --create -d postgres < "$DAY/integrator.dump"
   rsync -a "$BACKUP/raster-store" "$BACKUP/file-store" /var/lib/data-integrator/
   ```

5. Run `setup.sh` again with the same values as in step 3. This gives the files
   their permissions, and starts the service.

6. Check the result:
   - `bash /opt/data-integrator/deploy/health.sh` reports no problem.
   - You can sign in with your old password.
   - A table and a map layer open.
   - An integration that needs a credential runs. This shows that the
     encryption key is right.

7. When you practice, pause the integrations or turn the server off afterwards,
   so that two servers do not collect the same data and send the same alerts.

8. If this server replaces the old one, point the site's name at it.

If the files are in a different folder from before, change `RASTER_STORE_PATH`
and `FILE_STORE_PATH` in the settings file. Then register the raster files
again with
[`register-rasters --all`](Administrator%20Guide.md#run-commands-on-the-server).

### On the same server

Use this to return to an earlier state, such as after a failed upgrade.
Everything that changed after the backup is lost.

1. Make a new backup of the present state.
2. Stop the service, and restore the database and the files:

   ```sh
   BACKUP=/mnt/backup/data-integrator
   DAY=$BACKUP/2026-12-16
   systemctl stop data-integrator
   sudo -u postgres pg_restore --clean --create -d postgres < "$DAY/integrator.dump"
   rsync -a "$BACKUP/raster-store" "$BACKUP/file-store" /var/lib/data-integrator/
   ```

3. Install the release that the backup came from. This also starts the service:

   ```sh
   REF=v1.2.3 bash /opt/data-integrator/deploy/update.sh
   ```

4. Check the result, as in step 6 above.

Leave the settings file alone, unless the encryption key in it was lost or
changed.

## Upgrade

Plan for about half an hour. The site does not answer for a short time while
the service restarts.

1. Read the [release notes](https://github.com/mWater/data-integrator/releases)
   of every release since yours. Note whether one needs `IMAGES=1`, or names
   something else to do.
2. If you can, try the release on another server first.
3. Tell the users when it will happen.
4. Check on the Integrations page, under **Running**, that no long run is in
   progress. A restart interrupts it.
5. [Back up](#back-up), and check that the backup is there.
6. Install the release, with its own number in place of this one:

   ```sh
   REF=v1.2.3 bash /opt/data-integrator/deploy/update.sh
   ```

   Add `IMAGES=1` before `bash` if the notes say so.

7. Run the health check. Sign in, open a table, a map layer and a dashboard,
   and click **Run Now** on a small integration.
8. Open **Library**, then **Updates**, and update the integrations listed there.

If the script stops with an error, read the message, correct the cause and run
it again. If the new release does not work for you, go back with
[Restore on the same server](#on-the-same-server).

## Monthly check

1. Install the operating system's updates, and restart the server if the health
   check says `pending reboot`:

   ```sh
   apt update && apt upgrade
   ```

2. Look at disk use, and compare it with last month.
3. In **Manage Users**, look for people who left and for accounts with more
   access than they need.
4. Review [what is shared outside](Administrator%20Guide.md#control-what-is-shared-outside).
5. On the Integrations page, look at **Paused**. Resume or delete what nobody
   has looked at for months.
6. Check what the AI features cost, in your account with the provider.
7. Check when the credentials expire.
8. Check that a second administrator can still sign in.

## Someone joins

1. Choose the role. Start with viewer, unless the person will manage data.
2. [Add the user](Administrator%20Guide.md#add-a-user), and pass on the address
   and the password through a safe channel.
3. Ask them to change the password, and to read the
   [User Guide](User%20Guide.md).
4. New administrators also need access to the server, the backups and the alert
   channel, and should do the [training exercises](Training.md).

## Someone leaves

Do this on the person's last day.

1. In **Manage Users**, click **Disable**. Their sessions and API tokens stop
   at once.
2. If they were an administrator:
   - remove their access to the server, the backups and the alert channel
   - replace the credentials that they knew, starting with the AI key
   - move accounts with data sources that are in their name to the organization
   - make sure that two administrators remain
3. If they shared links to saved queries, use **Replace link** on those that
   should no longer work for them.
4. After the period that your organization requires, click **Remove**, if their
   personal data must be deleted.

## Replace a credential

Use this when a credential expires, or when someone may have seen it.

**For a data source**

1. Create a new value in the account with the source. Do not withdraw the old
   one yet, unless it leaked.
2. Open the integration, then **Definition**, then **Credentials**, and click
   **Replace**.
3. Click **Run Now**, and check that it succeeds.
4. Do the same for other integrations that use that credential. Each keeps its
   own copy.
5. Withdraw the old value at the source.

**For other secrets**

| Secret | How to replace it |
|---|---|
| AI key | Create a new key with the provider. In **Settings**, **AI features**, paste it and click **Save and Test**. Then withdraw the old one |
| Link to a saved query | Open the saved query and click **Replace link** |
| Webhook address | On the **Definition** tab, click **Regenerate**, and give the new address to the sender |
| API token | Create a new one, give it to the system's owner, then [delete the old one](API.md#authentication) |
| A user's password | **Reset Password** in **Manage Users** |
| Alert address | Create a new one in your chat system, change `ALERT_WEBHOOK_URL`, restart the service, and run [`alert-test`](Administrator%20Guide.md#run-commands-on-the-server) |
| Encryption key | Do not change it alone. If it leaked, replace every credential it protected too, and ask for help first |
