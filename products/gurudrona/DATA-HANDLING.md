# GuruDrona data handling & privacy

## 1. What stays on your machine

- Chats, transcripts, thinking fields, the knowledge graph, settings,
  themes and plugin data are stored as plain files in the app's local data
  folder (INSTALL.md lists the paths). Nothing is uploaded to a GuruDrona
  server — there isn't one.
- API keys and subscription credentials live in the app's local auth file
  on this machine (owner-only permissions where the OS supports them).
  They are never sent to GuruDrona (there is no GuruDrona service) — only
  to the provider you configured, as that provider's API requires.
- Floci lab activity is entirely local: emulators run on your machine and
  lab state lives inside them (memory or a local volume you control).
- The OpenCode bridge's file/command tools act only on this machine, and
  the command runner is off until you enable it.

## 2. What leaves the machine (only when you use it)

- **Your chosen model provider.** Prompts, relevant history and tool
  results go to the provider/endpoint you configured (including local
  endpoints, which stay on your network). Subscription connections follow
  that provider's terms.
- **Web research / web fetch.** Search queries and fetched URLs go to the
  search service you configured (or the agent's built-in research tools).
- **Dictation.** Cloud transcription sends audio to the service you pick;
  on-device and custom-server options keep it local/self-hosted.
- **Online coding.** Code and stdin you run through GuruDrona · Online
  coding are sent to OnlineCompiler.io's sandbox. Treat anything you run
  there as published: no secrets, keys or personal data in code or input.
- **Update checks.** The packaged app checks this hub's release feed for
  newer versions (a versioned file fetch, no learning data).
- **Floci labs.** Nothing leaves the machine: emulators and checkers are
  local. (If you repoint a lab endpoint at a remote Floci you run, traffic
  goes there — your choice, your server.)

## 3. Telemetry

GuruDrona collects no telemetry and has no analytics accounts. The hub
website (this site) is static GitHub Pages content; GitHub may log standard
request metadata as any website host does.

## 4. Backing up and deleting your data

- **Back up:** copy the data folder (INSTALL.md). It is self-contained
  plain files.
- **Delete everything:** quit GuruDrona and delete the data folder.
  Uninstalling the app alone does not delete your learning records.
- **Remove a connection:** disconnect it in Settings; stored credentials
  for it are removed locally (revoking at the provider is separate).

## 5. Verifying these claims yourself

GuruDrona is open source (AGPL-3.0): the network behaviour above is
inspectable in the GuruDrona repository, system prompts are visible and
editable in-app, and learning records are plain files — no opaque profile,
no hidden sync.
