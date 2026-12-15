# GuruDrona user guide

## First run

1. Install GuruDrona (INSTALL.md) and complete the provider setup in
   **Settings → Providers** — an API key, a subscription connection, a local
   endpoint, or an installed agent CLI.
2. Start a session and state the goal in plain words: *"I want to understand
   X well enough to do Y."* Attach files (PDFs, slides, photos) with the
   paperclip if the material matters.
3. Enable the GuruDrona plugins you want under **Settings → Core plugins**
   (all start disabled):
   - **GuruDrona · OpenCode bridge** — local OpenCode tools for the agents.
   - **GuruDrona · Floci labs** — hands-on cloud labs (needs a Floci
     emulator; see INSTALL.md).
   - **GuruDrona · Online coding** — run snippets in an online sandbox.
   - **GuruDrona · Certifications** — seven exam tracks, mock exams (four
     item kinds), smart practice, flashcards, interview practice, study
     plans, labelled simulators, a service reference and learning games.

## The learning loop

Every teaching session follows the same four stages:

1. **Measure.** The prober finds where your understanding ends on each
   prerequisite, using your answers, confidence and thinking.
2. **Plan.** A dependency map from that starting point to your goal. You can
   see the plan; it adapts when your understanding turns out different.
3. **Teach.** Each step builds on something you already understand. You
   predict, get an explanation, and check your understanding; confusions are
   repaired before anything is built on them.
4. **Practice.** Separate sessions pose varied problems that require the
   right knowledge without naming it first, with hints adapted to your
   reasoning.

**Think out loud.** The thinking fields are the point: explain your
reasoning, uncertainties and reactions in your own words (typing or
dictation). That is how the agent builds a detailed picture instead of a
right/wrong tally.

## Knowledge graph

What you learn accumulates as propositions and reasoning chains — individual
claims and the premises that lead to them — viewable as a graph with links
back to source sessions. Future teaching and practice sessions read the
graph instead of starting from scratch. Notes can be imported. The graph
stores ideas and connections, not ability ratings.

## Providers and costs

- Bring your own keys/models: No GuruDrona subscription or markup. A live
  cost meter estimates known API costs; subscription/CLI/custom-endpoint
  use is billed by that provider.
- Web research can use Tavily/Brave/Exa/Firecrawl/Ollama keys configured in
  Settings → Providers → Search; dictation has cloud, custom-server and
  on-device options. See the upstream-derived guides in the GuruDrona
  repository (`docs/getting-started.md`) for the long form.

## GuruDrona additions

### OpenCode bridge

With a local [OpenCode](https://opencode.ai) installed, the teaching agents
gain: web search and fetch, workspace file read/write (credential files
always refused), an opt-in command runner (off by default), and
*ask-OpenCode* delegated to your own OpenCode CLI or server. Open the
**GuruDrona · OpenCode** sidebar view for live status and to ask directly.
Setup details: the GuruDrona repository's `docs/gurudrona.md`.

### Floci cloud labs

**GuruDrona · Floci labs** contains nine guided labs — AWS S3, SQS and
DynamoDB; Azure Blob, Queue and Resource Groups; GCP Storage, Pub/Sub and
Secret Manager — each step with commands and an explanation. **Check step**
verifies your work against the local emulator (endpoint probe or the real
`aws`/`az`/`gcloud` CLI) instead of trusting it; verified steps are marked
`checked ✓`, self-attested ones `practised (manual)`. Without an emulator,
predict prompts keep the lesson going honestly. Emulators run through
Docker/Podman Compose, the AWS native binary, or any endpoint you configure
in the plugin settings — never a real cloud account, never a bill. Always
finish a lab's cleanup step.

### Online coding

**GuruDrona · Online coding** runs snippets in the OnlineCompiler.io
sandbox (46 languages) from an editor view, and the agents can run snippets
for you with `gurudrona_run_code_online`. Guest mode needs no setup
(20 runs/hour); paste your own free API key into the plugin's
`credentials.json` data file for 100,000 runs/month. The sandbox has no
network and cannot reach your machine — code that must touch localhost
(Floci SDK work) or your files belongs in the local coding-questions
plugin and the lab checkers instead. Never paste secrets into code or input
sent online.

## Plugins generally

Core plugins (flashcards, coding questions, drawing pad, rich code blocks
and the three GuruDrona plugins) are listed in Settings → Core plugins and
start disabled. Community plugins can be installed from the catalog or from
a local folder; plugins are trusted local code — only enable ones you trust.
