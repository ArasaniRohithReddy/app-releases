# GuruDrona FAQ

## General

### Is GuruDrona free?

Yes. GuruDrona is AGPL-3.0 open source with no subscription. You pay only
your own model provider (if you use one) — GuruDrona adds no markup and
needs no account of its own.

### How is GuruDrona different from LearnHarness?

GuruDrona *is* LearnHarness (by Amos Blomqvist) plus three additions: an
OpenCode bridge, Floci cloud labs, and an online coding runner — plus
fork branding and upstream-sync tooling. The teaching loop, knowledge
graph and providers are upstream's. See THIRD-PARTY-NOTICES.md.

### Does it work offline?

The app, your data and local models work offline. Model providers,
web research, dictation services and the online coding sandbox need a
connection only when you use them. Floci labs are fully local.

## Installing and starting

### Windows SmartScreen says "Windows protected your PC"

Installers are unsigned for now. Verify the SHA256 in `SHA256SUMS.txt`
(INSTALL.md), then choose **More info → Run anyway**.

### Where is my data stored?

In the app's local data folder (INSTALL.md lists the per-OS paths) as plain
files: chats, knowledge graph, settings and plugin data. Copy the folder to
back up; delete it to delete everything. Keys live in the local auth file —
see DATA-HANDLING.md.

### The app says no model is configured

Open **Settings → Providers** and add a connection (API key, subscription
sign-in, local endpoint, or installed CLI). Nothing teaches until a model
is selected — that is deliberate (no hidden default model, no surprise
billing).

## Models, providers and costs

### Which providers can I use?

30+ providers via API keys, supported subscription connections in the
desktop app, custom OpenAI-compatible endpoints (including local servers),
and installed agent CLIs. The in-app cost meter estimates known API costs;
subscription/CLI/custom use is billed by that provider.

### Can I use a local model?

Yes — configure a custom OpenAI-compatible endpoint pointing at your local
model server. Web *search* keys are separate (Tavily/Brave/Exa/Firecrawl/
Ollama in Settings → Providers → Search).

## Floci labs

### Do I need an AWS/Azure/GCP account for the labs?

No. Floci emulates the cloud APIs locally on ports 4566 (AWS), 4577
(Azure) and 4588 (GCP). Commands run against `localhost` with dummy
credentials the emulator ignores. There is no account and no bill.

### I don't have Docker. Can I still do the labs?

Yes (see INSTALL.md): the AWS emulator ships a native binary
(`scripts/floci.ps1 up aws -Mode native` on Windows,
`scripts/floci.sh up aws --mode native` on macOS/Linux). Azure and GCP
emulators are published as Docker images only upstream, so for those use
Docker/Podman or point the plugin's endpoint setting at any running
Floci. With no emulator at all, labs still teach via predict prompts and
manual marking — labelled honestly, never as verified passes.

### Will lab commands ever touch my real cloud account?

Only if you point them there. The checkers inject loopback emulator
endpoints; keep your real cloud credentials out of the lab terminal and
confirm endpoints with the plugin's environment card before running lab
commands.

## Online coding

### What is the online runner, and what does it cost?

[OnlineCompiler.io](https://onlinecompiler.io) sandboxes: guest mode is
free with no key (20 runs/hour); a free API key (no credit card) raises it
to 100,000 runs/month. You configure your own key in the plugin's
`credentials.json` data file — GuruDrona never sees it beyond your machine.

### Can online code reach my Floci labs or files?

No — and that is intentional. Sandbox runs have no network and cannot see
your machine. Floci SDK code and anything touching local files must run
locally (coding-questions plugin, lab checkers, or the OpenCode bridge's
opt-in command runner).

### Should I paste secrets into online code?

Never. Code and stdin leave your machine to the sandbox provider. Treat
them as published.

## Updating and support

### How do updates work?

Packaged apps check Settings → General, download automatically and install
on quit. Feeds (`latest.yml`) live in this hub's releases, next to the
installers they describe.

### How do I report a problem?

Open an issue on the GuruDrona repository (source) or this hub, with
reproduction steps and your app/OS version — never learning records or
keys. Security issues follow SECURITY.md (private reporting).

### I found a bug in the underlying LearnHarness behaviour

Upstream fixes flow in via the weekly sync; reporting upstream-only issues
upstream (<https://github.com/amosblomqvist/learnharness>) helps everyone,
and GuruDrona picks the fix up on sync. GuruDrona-specific issues belong
in the GuruDrona repository.
