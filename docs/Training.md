# Training

Three sessions that teach a national team to use and run the Data Integrator.
Someone can lead them, in a room or online, or a person can work through them
alone. They are also in [French](fr/Training.md) and
[Portuguese](pt/Training.md).

| Session | For | Time | Needs the role |
|---|---|---|---|
| [1. Use the data](#session-1-use-the-data) | Analysts, planners, monitoring staff | 2 hours | Viewer. Editor for the last exercise |
| [2. Run a deployment](#session-2-run-a-deployment) | The operations team | 3 hours | Administrator |
| [3. Add and maintain integrations](#session-3-add-and-maintain-integrations) | Data managers and the operations team | 3 hours | Editor. Administrator for credentials |

Each session has a goal, an outline with times, and exercises. Each exercise
ends with a check, so that people know whether it worked.

## Prepare

**Use a training deployment, not the one in daily use.** People will make
mistakes on purpose, and one exercise deletes data. A second small server works
well, or a [development install](Quickstart.md) on one computer.

A day or two before, an administrator of the training deployment does this:

1. Set the default area of interest to your country.
2. From the Library, install `copernicus_spi3` and
   `geoboundaries_admin_boundaries`, and wait until both have succeeded. For a
   large country, allow a few hours.
3. Turn on the AI features, and check that Explore answers a question. Without
   them, leave out the exercises marked *needs AI*.
4. Import the training integration and load its first file, as in
   [exercise 3.1](#exercise-31-import-an-integration-and-load-a-file), so that
   session 1 has water points to look at. Delete it before session 3.
5. Create an account for each person. Give out the passwords in person.
6. Open one account on the network that the group will use.

Session 3 uses four files. Download them from
[the training folder](training/):

| File | What it is |
|---|---|
| [training_water_points.integration.json](training/training_water_points.integration.json) | A small integration that loads water points from a CSV file |
| [water-points-1-good.csv](training/water-points-1-good.csv) | 30 water points, all correct |
| [water-points-2-errors.csv](training/water-points-2-errors.csv) | The same points with two mistakes |
| [water-points-3-wrong-columns.csv](training/water-points-3-wrong-columns.csv) | The same points with a column renamed |

The water points are invented. The places are in Madagascar, but the exercises
work in any country.

## Session 1: Use the data

**Goal.** Each person can find data, judge whether it fits a question, get an
answer from Explore and check it, and take the result into a spreadsheet.

| Minutes | Topic | Guide |
|---|---|---|
| 10 | What the platform does, and the words it uses | [Words](User%20Guide.md#words-used-in-this-guide) |
| 10 | Sign in, change the password, choose a language | [Sign in](User%20Guide.md#sign-in) |
| 25 | Find data and read a map. Exercise 1.1 | [Find data](User%20Guide.md#find-data) |
| 20 | Judge a source. Exercise 1.2 | [Judge data](User%20Guide.md#judge-whether-data-fits-your-question) |
| 10 | Break | |
| 25 | Ask and check. Exercise 1.3 | [Explore](User%20Guide.md#ask-a-question-in-explore) |
| 15 | Dashboards and exporting. Exercises 1.4 and 1.5 | [Get data out](User%20Guide.md#get-data-out) |
| 5 | Questions, and whom to contact for help | |

### Exercise 1.1: Find data and read a map

1. Open **Data** and find the SPI-3 drought index.
2. Open its map, and find the capital of your country.
3. Click the capital, and write down the value.
4. Move the time slider to the same month one year earlier. Click again.

**Check:** you have two values and two dates. Negative values are drier than
normal for the season, and positive values are wetter. Compare with a neighbor:
small differences mean that you clicked different cells.

### Exercise 1.2: Judge a source

On the same page, find the answers:

1. Who produces this data?
2. What is the date of the newest snapshot?
3. How large is one cell? Zoom in until you see the squares.
4. May you publish a map made from it? What must you write beside it?
5. Could you use it to decide which of two neighboring villages needs a
   borehole? Why?

**Check:** the producer is the European Commission's Joint Research Centre,
through the Copernicus Global Drought Observatory. The license allows you to
publish the map if you name the source. The cells are about 28 km wide, so the
answer to the last question is no: two neighboring villages are usually in the
same cell.

### Exercise 1.3: Ask and check

*Needs AI.*

1. In Explore, ask: "What was the average SPI-3 drought index in my country for
   each month of the last year? Show a chart."
2. Write down the driest month and its value.
3. Click **SQL**. Which layer did it read? You do not need to understand the
   rest.
4. Open the drought layer's map at that month. Does most of the country look
   dry?
5. Ask a follow-up question: "Which region was the driest in that month?"

**Check:** the map agrees with the chart. If it does not, ask Explore which
dates and which area it used.

**Discuss:** what could go wrong if you copied the first answer into a report
without step 4?

### Exercise 1.4: Read a dashboard and export data

1. Open a dashboard, if there is one. Click **Sources**. How old is the data?
2. In the answer from exercise 1.3, click **CSV**, and open the file in your
   spreadsheet program.

**Check:** the spreadsheet has 12 rows, or close to it, and the values match the
chart.

### Exercise 1.5: Build a dashboard

*Needs AI and the editor role. The leader can show it on a screen.*

1. Click **Dashboards**, then **New Dashboard**.
2. Write: "A dashboard of the training water points: how many work, by type and
   commune, with a map. Let people choose a commune."
3. Check the total against the **Training water points** table.
4. Save it. Ask for one change with **Edit with Agent**, and save again.
5. Open **History** and restore the first version.

**Check:** the dashboard shows 30 water points, 22 of which work. History lists
three versions, and the newest says that it was restored from the first.

## Session 2: Run a deployment

**Goal.** Each person can manage users, read the state of a deployment, find
out why a run failed, and restore a backup.

| Minutes | Topic | Guide |
|---|---|---|
| 15 | The parts of a deployment, and what a backup must hold | [How it works](Administrator%20Guide.md#how-the-platform-works) |
| 15 | Settings and the settings file | [Configuration Manual](Configuration%20Manual.md) |
| 25 | Users and roles. Exercise 2.1 | [Manage users](Administrator%20Guide.md#manage-users) |
| 35 | Monitoring and failures. Exercises 2.2 and 2.3 | [Monitor](Administrator%20Guide.md#monitor-the-deployment) |
| 10 | Break | |
| 55 | Back up and restore. Exercise 2.4 | [Restore](Operating%20Procedures.md#restore) |
| 15 | Upgrade, on the training server. Exercise 2.5 | [Upgrade](Operating%20Procedures.md#upgrade) |
| 10 | Who does what each day, and who is called when it fails | [Procedures](Operating%20Procedures.md) |

### Exercise 2.1: Someone joins, forgets a password, and leaves

1. Add a user `trainee@example.org` with the viewer role. Copy the password.
2. In a private browser window, sign in as that user. Is there a gear at the top
   of the page? Can you find **Run Now** on an integration?
3. As the administrator, change the role to editor. Reload the other window.
   What changed?
4. Click **Reset Password**. What happens in the other window?
5. Sign in with the new password, then click **Disable** in the first window.
6. Click **Remove**. Read the message before you confirm.

**Check:** the viewer has no gear and no **Run Now**. The editor has **Run
Now**. Resetting and disabling both end the session: the next click asks the
person to sign in.

### Exercise 2.2: Check the deployment

1. Do [the daily check](Operating%20Procedures.md#check-the-deployment-each-day),
   with the list in front of you.
2. Write down the disk use, the free memory, and how many runs succeeded in the
   last 24 hours.

**Check:** you know whether the deployment needs attention, and why.

### Exercise 2.3: Find out why a run failed

1. From the Library, install **River discharge**, and leave **Run ingestion
   now** checked. Do not set the credential.
2. Wait a minute, then open the home page.
3. Find the message that explains the failure.
4. What would you do to correct it? Where would you get the value?
5. Open the integration's menu and click **Pause**. Look at the home page again.

**Check:** the home page shows two warnings, *failed* and *credentials*. The
message says "Secret cds_api_token is not set for this integration". After you
pause it, both warnings disappear, although nothing was corrected.

**Discuss:** why is it risky to pause an integration and forget it?

### Exercise 2.4: Back up and restore

This needs a spare Ubuntu 24.04 server for the group. Installing it takes a
while, so start step 2 before the break.

1. Create the backup script from [Back up](Operating%20Procedures.md#back-up)
   and run it. What are its four parts?
2. On the spare server, follow
   [Restore on a new server](Operating%20Procedures.md#on-a-new-server).
3. Do the checks at the end of that procedure.

With no spare server, use the training server. Make a backup, delete a small
integration, and follow
[Restore on the same server](Operating%20Procedures.md#on-the-same-server).

**Check:** the integration and its data are there, and you can sign in with
the same password as before.

**Discuss:** what would you lose if the backup had no settings file? Where
should your organization keep its copy?

### Exercise 2.5: Upgrade

1. Open the release notes of the newest release. Does it change the database?
   Does it need `IMAGES=1`?
2. Follow [Upgrade](Operating%20Procedures.md#upgrade) on the training server.
   If it already has the newest release, install the same one again.

**Check:** the health check prints the new build, and reports no problem.

## Session 3: Add and maintain integrations

**Goal.** Each person can add an integration in each of the three ways, load a
file, recognize flagged and failed data, and go back to an earlier version.

| Minutes | Topic | Guide |
|---|---|---|
| 15 | What an integration is made of: definition, code, outputs, checks | [How it works](Administrator%20Guide.md#how-the-platform-works) |
| 40 | Files. Exercises 3.1 and 3.2 | [Uploaded files](Administrator%20Guide.md#work-with-uploaded-files) |
| 25 | The Library. Exercise 3.3 | [Add an integration](Administrator%20Guide.md#add-an-integration) |
| 10 | Break | |
| 60 | Design a new one. Exercise 3.4 | [Design](Administrator%20Guide.md#design-a-new-one) |
| 15 | Change and delete. Exercise 3.5 | [Manage](Administrator%20Guide.md#manage-an-integration) |
| 15 | Choose the first three sources to connect after the training | |

### Exercise 3.1: Import an integration and load a file

If several people share one deployment, do exercises 3.1, 3.2 and 3.5 together
or one after another: the integration can be installed only once.

1. Click **Integrations**, then **Import**, and choose
   `training_water_points.integration.json`.
2. Open the **Code** tab. Can you find the names of the columns that it expects?
3. Click **Run Now**. What does it say?
4. Under **Files**, click **Upload…** and choose `water-points-1-good.csv`.
5. When the run has finished, open the **Data** tab, then the table's page, and
   click **Map**.

**Check:** step 3 says that it is waiting for a file. After step 4, the run
succeeded and loaded 30 rows.

### Exercise 3.2: Flagged data, failed data, and going back

1. Click **Replace…** and choose `water-points-2-errors.csv`.
2. Open the **Runs** tab. What is the status? Which two values are wrong? Were
   the rows loaded?
3. Click **Replace…** and choose `water-points-3-wrong-columns.csv`. What is the
   status now? How many rows does the table hold?
4. Open **History**. Which version is current?
5. Click **Run with this version** beside version 1.

**Check:**

| File | Status | Message | Table afterwards |
|---|---|---|---|
| 2, with errors | flagged | `users: 1 value outside 0 to 5000` and `type: 1 value not in the column's codes` | 30 rows, with the wrong values in them |
| 3, wrong columns | failed | `The file is missing these columns: users` | Still the 30 rows of file 2 |
| Back to 1 | succeeded | | 30 correct rows, and version 1 is current |

**Discuss:** who in your organization should correct a flagged value: the person
who uploaded the file, or the person who sees the warning?

### Exercise 3.3: Install from the Library

1. Find an entry in the Library that would help your work, and click **View
   details**. Read its source, license and limitations.
2. Does it need a credential? What is its schedule?
3. Install it. Choose a small one, such as the SPI-3 forecast, if you want to
   see it finish today.
4. Open the **Definition** tab and change the schedule so that it starts 30
   minutes later. Open **Version History**.

**Check:** the history shows two versions, and your account beside the newest.

### Exercise 3.4: Design an integration

*Needs AI.* Use a public source that your country needs, or this one: monthly
rainfall for three towns from the Open-Meteo historical weather service, which
needs no account.

1. Before you start, write down: the address of the source's documentation,
   what each row should hold, the units, how often the data changes, and which
   values would be impossible.
2. Click **Integrations**, then **New Integration**. Describe the source with
   your notes.
3. Answer the agent's questions, and wait while it tests.
4. Compare three values with the source's own website.
5. Use the [checklist](Administrator%20Guide.md#design-a-new-one) before you
   finish.

**Check:** the integration ran, three values match, and someone who was not in
the session can understand the data from its description alone.

### Exercise 3.5: Change and delete

1. Open the training integration's menu and click **Export**. Open the file in a
   text editor. Does it hold the data?
2. Click **Pause**, then **Resume**. What changes on the page?
3. Click **Delete**. Read the message. What will be deleted?
4. Type the identifier and confirm.
5. Import the file that you exported. What is missing?

**Check:** the export holds the definition and the code, but no rows and no
uploaded files. After you import it, the integration is back but empty, and
paused.

## After the training

Agree on these before people leave:

- who does the daily check, and who does it when that person is away
- who may approve a new integration, a public dashboard, and a new
  administrator
- where the backups are, and the date of the next practice restore
- the first three sources to connect, and who will do each

A month later, meet for half an hour. Look at the home page together, and talk
through one run that failed.
