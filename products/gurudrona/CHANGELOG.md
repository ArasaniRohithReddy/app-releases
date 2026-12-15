# Changelog — GuruDrona

## [0.1.1] - 2026-12-15

### Added

- **Certifications plugin** (`gurudrona-certifications`) — expanded to
  full parity with the MSDEVBUILD Azure teardown (see the GuruDrona
  repository's REA notes, including its GitHub-source appendix): seven
  exam tracks (AZ-900 full outline with authored five-step lessons plus
  agent-taught topics; AI-901, AZ-104, AI-200, AI-103, AI-500 and GH-300
  outlines), a timed mock-exam room with per-domain scoring and
  single/multi-response/build-a-list/dropdown items, smart practice,
  flashcards, interview practice, a study-plan generator, a practice
  certificate, labelled simulators (practice Cloud Shell, Architecture
  Builder, What-If scenarios, portal tours, scene explorer), a searchable
  service/comparison/glossary reference, daily challenges, learning games
  (including the Lightning Round), and XP/levels/streaks/badges. All
  questions and content are original practice material, not real exam
  questions.

## [0.1.0] - 2026-12-12

First GuruDrona edition, built on upstream LearnHarness 0.8.0 (AGPL-3.0,
by Amos Blomqvist). Packaged app version remains `0.8.0` for upstream
plugin compatibility; installer files are therefore named
`GuruDrona-0.8.0-…`.

### Added

- **GuruDrona fork** — rebranded desktop/web app (app name, window, package,
  desktop entry, update feed) with upstream internal identifiers kept where
  data/protocol compatibility requires them. See THIRD-PARTY-NOTICES.md for
  the full attribution boundary.
- **OpenCode bridge plugin** (`gurudrona-opencode`) — web search/fetch,
  workspace read/write, opt-in command running, and ask-OpenCode tools for
  the prober, teacher and practice agents, using your locally installed
  OpenCode CLI (default) or a local `opencode serve`.
- **Floci cloud labs plugin** (`gurudrona-floci-labs`) — nine interactive,
  verified labs (AWS S3/SQS/DynamoDB, Azure Blob/Queue/Resource Groups,
  GCP Storage/Pub/Sub/Secret Manager) against local Floci emulators.
  Docker, native-binary (AWS) and endpoint-only modes; predict/manual
  fallback when no emulator is reachable. No cloud subscription needed.
- **Online coding plugin** (`gurudrona-coding`) — run code in 46 languages
  via OnlineCompiler.io: guest mode with zero setup, or your own free API
  key (100,000 runs/month). Remote runs cannot reach localhost by design.
- **Floci launchers** — `docker-compose.floci.yml` (loopback-only
  AWS/Azure/GCP emulators, Windows override included) and
  `scripts/floci.ps1` / `scripts/floci.sh` with docker/native/endpoint modes.
- **Upstream sync** — weekly upstream-check Action plus
  `scripts/gurudrona-sync-upstream.*` merge tooling, so upstream
  LearnHarness improvements keep flowing into GuruDrona.
- **Hub presence** — this App Releases product page, mirrored release
  assets with checksums, and a committed releases snapshot.

### Notes

- Windows/Linux installers are attached to the hub release. macOS builds
  are unsigned in this edition (no Apple certificate on the fork yet);
  build from source on macOS for now.
- Windows installer is unsigned: verify SHA256SUMS.txt before choosing
  *Run anyway* past SmartScreen (see INSTALL.md).
