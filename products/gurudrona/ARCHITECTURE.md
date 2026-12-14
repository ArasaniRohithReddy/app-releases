# GuruDrona architecture

GuruDrona is a fork of LearnHarness (by Amos Blomqvist); this page describes
the pieces and where GuruDrona's additions sit. The authoritative deep docs
live in the source repository (`docs/architecture.md`, `docs/plugin-architecture.md`).

## The pieces

- **Desktop shell (Electron)** — window, tray-less lifecycle, single-instance
  lock, updater. Sets the app name (`GuruDrona`), which also names the
  per-user data directory.
- **Standalone server (Next.js)** — the whole app server is packaged as a
  standalone Node bundle and spawned by the shell on a loopback port with a
  per-user data directory (`LH_DATA_DIR`). The same server runs the web app
  in development (`npm run dev`).
- **Agents** — prober, teacher and practice agents built on the Pi agent
  core, with system prompts that are visible/editable files in the repo.
  Huge tool surface: research, files/PDFs, dictation, visuals, interactive
  demos — plus plugin-contributed tools.
- **Knowledge graph** — propositions and reasoning chains extracted from
  teaching sessions, stored as plain files under the data directory and
  re-read by later sessions.
- **Providers** — bring-your-own-key model connections (30+ providers),
  subscription connections, custom OpenAI-compatible endpoints and
  external-CLI providers. No GuruDrona account exists.

## Plugin system

Plugins are trusted local packages (frontend + optional Node backend)
loaded by the host with a versioned API (`gurudrona-plugin-api` types).
Core plugins ship in the app (`flashcards`, `coding-questions`,
`drawing-pad`, `rich-code-blocks`) plus GuruDrona's three:

- `gurudrona-opencode` — backend registers instructions + tools
  (web search/fetch, workspace file tools, opt-in argv command runner,
  ask-OpenCode). OpenCode is reached through your installed CLI
  (`opencode run --format json`, the default) or a local `opencode serve`.
- `gurudrona-floci-labs` — a labs view plus checker tools. Lab definitions
  are data (commands + allow-listed argv checks); backends probe Floci
  endpoints (`/_floci/health`) and run `aws`/`az`/`gcloud` against them.
  Floci itself is external (Docker images / AWS native binary / any
  endpoint), never vendored.
- `gurudrona-coding` — a runner view plus tools calling the
  OnlineCompiler.io REST API (guest endpoint by default; your API key from
  the plugin's `credentials.json` when configured).

## Trust boundaries

- Plugin backends run in-process with your OS-user permissions — that is
  the documented plugin trust model upstream; enable only trusted plugins.
- File tools refuse credential files; the workspace-root setting confines
  file/command tools when set. The command runner is off by default.
- Lab checkers run only the lab definitions' argv (no shell), but they do
  run your cloud CLIs — endpoints are loopback/operator-configured by
  design; see DATA-HANDLING.md.
- Online coding executes remotely in a third-party sandbox with no
  network; it is a deliberate trust boundary for pure-code practice only.

## Packaging and updates

Electron-builder packages the shell + standalone server per platform.
Artifacts are named `GuruDrona-<appVersion>-…`; update feeds
(`latest.yml`, `latest-linux.yml`) are published with each release in the
GuruDrona repository and mirrored in this hub. GuruDrona *edition* tags
(`v0.1.x`) version the fork while the app version tracks upstream
(`0.8.0`) for plugin compatibility — see RELEASING.md.

## Upstream relationship

The fork diff against upstream is kept deliberately small and isolated
(branding surface, three plugins, Floci compose/scripts, sync tooling,
release machinery) so the weekly upstream sync merges cleanly. Internal
protocol/storage identifiers that upstream data depends on (`LH_*` keys,
tool namespace) are retained; everything user-visible is GuruDrona.
