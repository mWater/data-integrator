# User Guide

This guide is for people who use the data: analysts, planners and monitoring
staff. It covers how to find data, look at it on a map, judge whether it fits
your question, ask questions in plain language, use dashboards, and take data
out into a spreadsheet or a report.

You need a web browser and an account. Your administrator creates the account.
Setting up and running the platform is covered in the
[Administrator Guide](Administrator%20Guide.md). This guide is also in
[French](fr/User%20Guide.md) and [Portuguese](pt/User%20Guide.md).

- [Words used in this guide](#words-used-in-this-guide)
- [Sign in](#sign-in)
- [The home page](#the-home-page)
- [Find data](#find-data)
- [Look at a table](#look-at-a-table)
- [Look at a map layer](#look-at-a-map-layer)
- [Judge whether data fits your question](#judge-whether-data-fits-your-question)
- [Ask a question in Explore](#ask-a-question-in-explore)
- [Use a dashboard](#use-a-dashboard)
- [Get data out](#get-data-out)
- [What your role lets you do](#what-your-role-lets-you-do)
- [When something does not work](#when-something-does-not-work)

## Words used in this guide

| Word | Meaning |
|---|---|
| Integration | A small program that fetches data from one source and keeps it up to date |
| Run | One time that an integration fetched data, or tried to |
| Table | Data in rows and columns, such as a list of water points |
| Raster layer | A map made of small squares, each with a value, such as rainfall |
| Snapshot | One date of a raster layer. A monthly layer has one snapshot for each month |
| Area of interest | The area that data is loaded for, usually your country |
| Dashboard | A saved page of charts, tables and maps |

The same words are explained in the platform: on the home page, click **How it
works**.

## Sign in

1. Open the address that your administrator gave you.
2. Enter your email and password, then click **Sign In**.
3. The first time, change the password you were given. Open the menu under
   your email address at the top right, click **Settings**, and go to
   **Password**. Use at least 8 characters.

You stay signed in for 30 days on that browser. On a shared computer, use
**Sign Out** in the same menu when you finish.

After ten wrong passwords in a row, the account is locked for 15 minutes. If
you forgot your password, ask an administrator to reset it.

To change the language, click the globe at the top of the page. English,
French, Portuguese, Spanish, Malagasy and Kiswahili are available, unless your
administrator offers fewer. To switch between light and dark colors, go to
**Settings**, then **Appearance**.

## The home page

![The home page, with three cards, two warnings and two lists](images/home.png)

The home page shows three things:

- **Cards** that take you to Explore, dashboards and the data.
- **Warnings** about integrations that need attention. Read these before you
  use the data they name. *Failed* means the last run did not work, so the data
  may be old. *Flagged* means the data was loaded, but some values look wrong.
  *Overdue* means that no update has worked for longer than expected.
- **Your data**, with the time each source was last updated.

Warnings are for the people who manage the integrations. You do not have to
fix them.

## Find data

Click **Data** at the top of the page.

![The Data page, with a search box and a list of sources](images/data.png)

Type in the search box, or click **Tables** or **Raster Layers** to show one
kind. Each entry says what the data is, how much of it there is, and when it
was last loaded. Click **Open Table** or **View Map** to open it.

## Look at a table

A table page shows the newest rows. If the table holds locations, click
**Map** to see them on a map, and **Data** to return to the rows.

![Water points from a table shown on a map](images/table-map.png)

The page is a preview, not the whole table. It has no download button. To get
the rows you need, see [Get data out](#get-data-out).

## Look at a map layer

![A drought index layer, with its controls on the left](images/layer.png)

The controls are on the left:

- **Time**: move the slider to choose a date. The line under it says which
  snapshot you are looking at and how many there are.
- **Legend**: what the colors mean, from the lowest value to the highest.
- **Opacity**: move the slider left to see more of the map underneath.
- **Clip to area of interest**: clear this to show everything that was loaded,
  including values outside the border.
- **Band**: shown when a layer holds more than one value for each place.

Click the map to read the value at that point.

Lower on the left are the source, its license, its known limitations and
links to its documentation.

## Judge whether data fits your question

Before you use a figure in a decision or a report, check five things. Most of
them are on the map layer's page, or on the integration's page. To open the
integration's page, click the **from …** link beside the name of the data.

1. **Who made it, and how?** Read the description and the source. A modeled
   estimate and a field survey answer different questions.
2. **How recent is it?** Check the date of the latest snapshot or run, not only
   the date you opened the page.
3. **How fine is it?** Global climate layers often have cells tens of
   kilometers wide. They show the pattern across a country, but cannot tell you
   about one village.
4. **What are its limitations?** Where a source has known problems, the map
   layer's page lists them under the source. For a table, open **Library**,
   find the integration and click **View details**.
5. **Was anything flagged?** On the integration's page, open the **Runs** tab.
   A run marked *flagged* lists the values that looked wrong. Flagged data is
   loaded as it arrived: nothing is removed or corrected.

When you publish a figure, name the source and the date, and follow the
source's license.

## Ask a question in Explore

Explore answers questions in plain language. It writes a database query, runs
it on your deployment's data, and shows the result as a table, a chart or a
map. It can read data but cannot change it.

Explore uses an artificial intelligence (AI) model, so it works only when your
administrator has turned on the AI features.

1. Click **Explore** at the top of the page.
2. Type your question, then press Enter. Use Shift and Enter together for a
   new line.
3. The first time, you may see a notice about what is sent to the AI provider.
   Read it, then click **I Understand**.
4. Wait for the answer. It can take a minute or more.

![An answer in Explore, with a table, a chart and a short explanation](images/explore-answer.png)

To go further, type a follow-up question under the answer. Your past questions
are listed on the Explore page, where you can open or delete them. Other users
do not see them in their list, but administrators can open them.

### Ask good questions

Say what you want to measure, where, and for which period.

| Instead of | Ask |
|---|---|
| Is there a drought? | What was the average SPI-3 drought index in each region in October 2026? |
| Show me population | How many people live in each district, using the newest population layer? |
| Which areas are at risk? | List the 10 districts with the lowest average SPI-3 in the last 3 months, with their population |

If you do not know what is available, ask "What data is available?".

### Check the answer

AI models make mistakes, and a wrong answer can look convincing. Before you
rely on one:

- Read the title and the column names. Does the table measure what you asked?
- Check the dates and the area that were used.
- Compare one or two values with the table page or the map layer.
- Click **SQL** to see the exact query. If you do not read SQL, ask a
  colleague who does before you publish an important figure.
- Ask Explore to explain: "Which layer did you use, and for which dates?"

An answer holds at most 1,000 rows, and a query can take at most 15 seconds.
If a question is too large, ask about a smaller area or a shorter period.

Do not type personal or confidential information into a question. The
question, and samples of the results, are sent to the AI model. To see where
they go, open **Settings**, then **AI features**.

## Use a dashboard

Click **Dashboards**, then the name of a dashboard.

![A dashboard with three figures, a chart and a map](images/dashboard.png)

- Use the lists at the top of the dashboard, where it has them, to filter it.
- Click **Sources** to see which data the dashboard uses and when that data was
  last updated.
- Click **Print** to print the dashboard or save it as a PDF.

A dashboard reads the current data each time you open it. Its figures can
change after new data arrives. If you quote a figure, note the date.

A dashboard marked **public** can be opened by anyone who has its link, with no
account. The others need an account.

### Build a dashboard

This needs the editor or administrator role, and the AI features.

1. Click **Dashboards**, then **New Dashboard**.
2. Describe what you want: who will read it, which figures, which charts, and
   which filters. For example: "A dashboard of the water points: how many
   work, by type and commune, with a map. Let people choose a commune."
3. The dashboard appears on the right. Ask for changes until it is right.
4. Check the figures against the source, as for an Explore answer.
5. Click **Save Dashboard**, enter a name and an address, and save.

After you save it, everyone who can sign in sees it in the Dashboards list.
Before that, it is listed under **Drafts**. Other people who are signed in can
see the drafts list and open a draft, so do not put anything private in one.

To change a dashboard, open it and click **Edit with Agent**. Other people
keep seeing the saved version until you save again.

To return to an earlier version, click **History**, then **Restore** beside
that version. This saves a copy of it as the newest version, so nothing is
lost.

![The list of saved versions of a dashboard](images/dashboard-history.png)

**Rename** is in the menu at the end of the dashboard's row in the list. If you
change the dashboard's address there, links that people saved stop working. Only an
administrator can make a dashboard public.

## Get data out

Table pages and map pages have no download button. Use one of these instead.

### One table from Explore

Ask for the data you need, then click **CSV** above the table in the answer. A
CSV file opens in Excel and other spreadsheet programs. The file holds the rows
of that answer, 1,000 at most.

### A saved query

A saved query runs again each time it is opened, so it always returns current
data. It can return up to 10,000 rows.

On the Explore page, under **Saved queries**, click a name, then **Download
CSV**.

Editors and administrators can save a new query:

1. Ask a question in Explore and check the answer.
2. Click **API** above the table, enter a name, and save.
3. Copy the link.

![The window that gives the link of a saved query](images/save-query.png)

The same window says how to use the link:

- **Excel**: open **Data**, then **From Web**, and paste the CSV link. Refresh
  the sheet to fetch current data.
- **Google Sheets**: paste the formula into a cell. This works only if your
  platform can be reached from the internet.
- **A script**: use the command shown.

**Anyone who has the link can read the result without signing in.** Share it
as you would share the data itself. If it reaches the wrong person, open the
saved query and click **Replace link**. The old link stops working at once, and
you must give the new link to everyone who should have it.

### A dashboard

Click **Print**, then choose to save as PDF.

### Larger amounts, map layers and other systems

Whole tables, raster files and automatic connections use the application
programming interface (API). Ask an administrator or a technical colleague to
read the [API guide](API.md).

## What your role lets you do

| | Viewer | Editor | Administrator |
|---|---|---|---|
| See data, maps, integrations and dashboards | Yes | Yes | Yes |
| Ask questions in Explore and download CSV files | Yes | Yes | Yes |
| Open saved queries and download their results | Yes | Yes | Yes |
| Save a query and get a link to it | No | Yes | Yes |
| Build and change dashboards | No | Yes | Yes |
| Add, change and run integrations, and upload files | No | Yes | Yes |
| Make a dashboard public | No | No | Yes |
| Manage users, credentials and settings | No | No | Yes |

## When something does not work

| What you see | What to do |
|---|---|
| You cannot sign in | Check the email and password. After ten wrong attempts, wait 15 minutes. If it still fails, ask an administrator to reset your password |
| You are asked for a new password | Your organization makes passwords expire. Choose a new one |
| Explore says the AI features are off | Ask your administrator whether they can be turned on. You can still open your past questions, and the rest of the platform works without AI |
| Explore says a daily limit was reached | Your administrator sets a daily limit on AI use. It resets at midnight UTC |
| Explore cannot answer, or takes too long | Ask about a smaller area or a shorter period, or name the data to use |
| A map layer says **No data yet** | The integration has not loaded anything yet. Ask an editor |
| Data looks old | Look at the home page for a warning about it, then tell an editor or administrator |
| A figure looks wrong | Note the page, the date and the figure, and tell an editor. Do not use the figure until they have checked it |
