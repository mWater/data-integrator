# Running Costs and Sizing

This note is for the people who budget for and size a deployment of the Data
Integrator. It gives the cost of the AI features for each task and each
recommended model, and three deployment sizes with their servers and monthly
costs.

Every figure is marked **measured** or **estimated**. Measured figures come
from the proof-of-concept deployments and from the provider's own billing
records. Estimated figures apply measured rates to a size or a model that has
not run at that scale. [How the figures were found](#how-the-figures-were-found)
gives the sources.

Prices are in US dollars, exclude tax, and are those of 17 December 2026.
Providers change their prices, so check them before you commit to a budget.

## AI cost per task

Three features use an AI model: Explore, which answers questions about the
data; dashboards, which the AI builds from a request; and the designer, which
builds an integration for a new data source. Each is a session of several
requests to the model, and the provider charges for the tokens each request
reads and writes.

### Tokens per task

Measured: 124 sessions on the proof-of-concept deployments, September and
October 2026.

| Task | Typical (median) | Large (90th percentile) | Average | Sessions |
|---|---|---|---|---|
| Explore question | 61,000 | 297,000 | 112,000 | 24 |
| Dashboard | 143,000 | 870,000 | 446,000 | 45 |
| Design session | 538,000 | 1,190,000 | 586,000 | 55 |

These are input tokens. The model writes 2 to 4 tokens for every 100 it
reads, and the costs below include them. A question that needs several data
sources, or a follow-up, takes more. The largest dashboard session used 6.5
million tokens.

### Cost per task

Estimated: the token counts above, at each model's cost per token as measured
in the provider's billing records, with prompt caching.

| Model | Explore question | Dashboard | Design session |
|---|---|---|---|
| GPT-6.1 Sol, the default | $0.03 to $0.13 | $0.06 to $0.39 | $0.26 to $0.59 |
| GPT-6.1 Terra | $0.01 to $0.06 | $0.03 to $0.19 | $0.12 to $0.26 |
| Claude Opus 5.5 | $0.11 to $0.53 | $0.25 to $1.54 | $0.95 to $2.11 |

Each range runs from a typical session to a large one. The rate for Claude
Opus 5.5 comes from two test sessions only, so treat it as a guide.

Measured, for comparison:

- **Explore with GPT-6.1 Sol.** Three questions on the Madagascar deployment
  on 17 December 2026 cost $0.06 (one exchange, 81,000 tokens), $0.07 (three
  exchanges, 197,000 tokens) and $0.18 (two exchanges and a map, 454,000
  tokens).
- **Design sessions.** Test sessions that built integrations for Madagascar
  had these median costs: GPT-6.1 Sol $0.12 (4 sessions), GPT-6.1 Sol at high
  effort $0.20 (27 sessions), GPT-6.1 Terra $0.08 (10 sessions) and Claude Opus
  5.5 $0.57 (2 sessions). Test sessions are shorter than real ones, which is
  why the estimates above are higher.
- **October 2026.** From 6 to 16 October, the Madagascar and Angola
  deployments ran 48 AI sessions, for $16.27 in total, with the default model
  of the time.

**Prompt caching makes the largest difference.** A session sends much of the
same text with every request, and providers charge far less for text they have
cached. In the sessions above, 80 to 96% of input tokens were read from the
cache. Without caching, the same sessions would cost three to five times as
much. The figures in this note are for models reached through OpenRouter,
where the server asks for caching with every model, so no setting is needed.

**Effort raises the cost.** GPT-6.1 Sol runs at medium effort by default. At
high effort (`AGENT_EFFORT`), the median design session cost $0.20 rather than
$0.12.

## Deployment sizes

| | Small | Medium | Large |
|---|---|---|---|
| **For** | One office, a few integrations, about 5 users | One country with its full library, about 25 users | Several countries, or about 100 users |
| **Servers** | 1 | 1 | 1 |
| **CPU** | 4 vCPUs | 4 vCPUs | 8 vCPUs |
| **Memory** | 8 GB | 16 GB | 32 GB |
| **Disk** | 100 GB | 150 GB | 300 GB |
| **Hosting per month** | $65 | $130 | $259 |
| **AI per month**, GPT-6.1 Sol | $4 | $23 | $98 |
| **AI per month**, GPT-6.1 Terra | $2 | $11 | $49 |
| **AI per month**, Claude Opus 5.5 | $17 | $91 | $401 |
| **Basis for the size** | Measured | Measured | Estimated |
| **Basis for the AI cost** | Estimated | Estimated | Estimated |

**Small** has the CPU and memory of the Angola deployment, which runs 14
integrations and holds 48 GB of data.

**Medium** matches the Madagascar deployment, which runs 42 integrations,
about 1,400 runs a month, and holds 50 GB of data, 33 GB of it raster layers.
Between runs it is almost idle. The extra memory is for several large jobs at
once: library entries ask for up to 4 GB each.

**Large** has not run at this size. It is one larger server: memory for more
large jobs and map views at once, and disk for about five countries' data at
Madagascar's size. A server runs two scheduled runs at a time, and Madagascar's
runs take about 14 hours a month in total, about 1% of that capacity, so more
countries do not need more servers. If one server is ever not enough,
[Deployment](Deployment.md#reference-profile-and-scaling) describes how to
split the work across several.

### Hosting costs

Hosting is priced on UpCloud, where the proof-of-concept deployments run, using
its Premium server plans with daily backups kept for a week. Any provider that
offers Ubuntu 24.04 servers will do; the sizes above carry over.

| | Small | Medium | Large |
|---|---|---|---|
| Server | $54 (4 vCPUs, 8 GB, 100 GB) | $108 (4 vCPUs, 16 GB, 150 GB) | $216 (8 vCPUs, 32 GB, 300 GB) |
| Backups, 7 days | $11 | $22 | $43 |
| **Total** | **$65** | **$130** | **$259** |

UpCloud charges nothing for data transfer and bills a server for at most 28
days a month.

### AI costs

The monthly AI costs above assume this much use, at the average tokens per
task:

| | Small | Medium | Large |
|---|---|---|---|
| Explore questions | 50 | 300 | 1,500 |
| Dashboards built | 4 | 20 | 80 |
| Design sessions | 4 | 15 | 40 |
| Tokens per month | 10 million | 51 million | 227 million |

Viewing a saved dashboard, running a saved query and running an integration on
its schedule use no AI. The cost grows with the questions people ask and the
things they build, not with the data or the number of viewers.

## Keeping AI costs within a budget

The **Daily limits** in Settings cap the tokens that each user and the whole
deployment can use in a day. At the default limit of 25 million tokens for the
deployment, the most it can spend is about $11 a day with GPT-6.1 Sol, $5 with
GPT-6.1 Terra and $44 with Claude Opus 5.5. Lower the limit to match the
budget, and set a spending limit in the account with the AI provider as well.
The [Administrator Guide](Administrator%20Guide.md#turn-on-the-ai-features)
explains both.

This note does not cover running an AI model on your own hardware.

## How the figures were found

- **Tokens per task.** Each AI session records the tokens it used. The counts
  come from every session with AI use on the three proof-of-concept
  deployments in September and October 2026.
- **AI costs.** OpenRouter's activity export lists each request with its
  tokens, the tokens read from the cache, and its cost. Requests were matched to
  sessions by time, and each matched session's token totals agree with the
  export to within a few hundred tokens. Costs therefore include the cache
  discounts actually given. Those sessions used GPT-5.6 Sol, the default
  until 30 October 2026, so their token counts are used here, and their costs
  only for October. The export starts on 6 October.
- **Model rates.** Each model's cost per million input tokens, output included,
  comes from the matched test sessions: GPT-6.1 Sol $0.42 to $0.49 (Explore on
  17 December, and design), GPT-6.1 Terra $0.21 and Claude Opus 5.5 $1.77.
- **Use per month** for each size is an assumption, not a measurement.
- **Hosting prices** are UpCloud's global list prices for Premium server plans
  and backups on 17 December 2026.
- **Server use** comes from the Madagascar and Angola deployments on 17
  December 2026: their servers, the disk in use, the number of integrations,
  and the number and length of runs in the previous 30 days.
