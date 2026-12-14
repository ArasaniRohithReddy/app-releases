# GuruDrona security

## Supported versions

Only the latest GuruDrona edition receives security fixes (currently the
0.1.x edition line, app version 0.8.0). Upstream LearnHarness fixes arrive
via the weekly upstream sync; the hub mirrors each published edition.

## Reporting a vulnerability

Please report GuruDrona-specific vulnerabilities privately via GitHub
private vulnerability reporting on the source repository:
<https://github.com/ArasaniRohithReddy/GuruDrona/security/advisories/new>
— not as a public issue. Vulnerabilities in upstream LearnHarness itself
should follow upstream's policy at
<https://github.com/amosblomqvist/learnharness/blob/main/SECURITY.md>;
fixes flow into GuruDrona on sync.

Include affected versions, reproduction steps, and impact. Please do not
attach learning records, transcripts or keys to a report.

## Signing status

- **Windows/Linux installers in this hub are unsigned** (no Authenticode/
  distro signing on the fork yet). Verify downloads against the release's
  `SHA256SUMS.txt` before installing, and expect SmartScreen prompts.
- **macOS** has no signed/notarized installer in v0.1.0 (build from source).
- App updates carry SHA-512 hashes in the `latest*.yml` feeds and are
  verified by the updater; hub release assets are the same files the feeds
  reference.

## Keys and local data

Provider keys and subscription credentials are stored in a local auth file
on your machine (see DATA-HANDLING.md). The OpenCode bridge refuses to
read/write credential files through its teaching tools, and its command
runner is opt-in. Floci labs inject loopback emulator endpoints — keep
real cloud credentials out of lab terminals.

Plugins are trusted local code with the app's permissions (not sandboxed):
only enable plugins you trust, from the catalog or your own builds.
Online-coding runs send code/stdin to a third-party sandbox — never paste
secrets there.

## Out of scope

- Attacks that already require running code as your OS user.
- Bugs in third-party model/service providers themselves (report upstream
  to the provider).
- Automated scanner output without a demonstrated impact.
