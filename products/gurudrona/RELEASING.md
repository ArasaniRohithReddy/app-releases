# Releasing GuruDrona to this hub

GuruDrona releases live in **two repositories**: source and product
releases are built in
[GuruDrona](https://github.com/ArasaniRohithReddy/GuruDrona) (tag
`v0.1.0`, the *edition* version), and downloads are mirrored here in
App Releases under the product-prefixed tag `gurudrona-v0.1.0`, next to
shot2code and Threat Model Reviewer. This page is the checklist that keeps
the mirror faithful.

## Tags and versions

- GuruDrona **edition** tags (`v0.1.0`, `v0.2.0`, …) version the fork.
  The packaged app version stays upstream-aligned (`0.8.0` at v0.1.0) for
  plugin compatibility, so installer files read `GuruDrona-0.8.0-…` in
  both repositories. Do not "fix" this by downgrading the app version —
  it would break plugin `minAppVersion` checks and the update channel.
- Hub tags use the product prefix: `gurudrona-v0.1.0`. The snapshot
  workflow keys on that prefix.

## The flow

1. **Source release.** Tag `v<edition>` in the GuruDrona repo. Its
   *Desktop release* workflow runs the quality gates, builds
   Windows/Linux (macOS unsigned until Apple secrets exist on the fork),
   uploads to a draft, verifies feeds, and a human publishes. (The
   publisher keys drafts on `v<appVersion>`; retag that draft to the
   edition tag when publishing — see the GuruDrona repo's
   `docs/gurudrona.md` §Releasing.)
2. **Mirror assets.** Download the published source-release assets
   (installer, AppImage, deb, blockmap, `latest*.yml`), generate
   `SHA256SUMS.txt` over them, and create the hub release
   `gurudrona-v<edition>` with the same files plus checksums. Release
   notes start with the changelog section and link the source release:
   `Released as [GuruDrona v<edition>](…/GuruDrona/releases/tag/v<edition>).`
3. **Snapshot.** The hub's *update-releases-snapshot* workflow (on
   release publish) regenerates
   `docs/gurudrona/releases/releases.json` from the GitHub API and commits
   it back; the product releases page and portal card read that snapshot
   first, then refresh live.
4. **Docs.** Add the edition to `products/gurudrona/CHANGELOG.md` in the
   same change that updates the site, then `npm run build:docs` here so
   the generated guide pages and `guide-links.js` move with it. Run
   `npm test` (content + site checks) before pushing.

## Assets attached to a hub release

- Windows installer + `.blockmap`
- Linux AppImage and `.deb`
- `latest.yml`, `latest-linux.yml` (updater feeds)
- `SHA256SUMS.txt` over every file above

Updater feeds in the hub are never edited by hand — they are byte-identical
mirrors of the source release feeds. If a feed is wrong, fix the source
release and re-mirror; do not patch the hub copy.

## After publishing

- Confirm the product page (`/gurudrona/`), its releases page and the
  portal card show the new version (the snapshot workflow pushes the
  refresh; Pages redeploys from `main`).
- Confirm the GuruDrona repo's About/homepage links still point at this
  hub's GuruDrona page.

## Rollback

Unpublish/delete the hub release and revert the snapshot commit the
workflow made (or let the next snapshot run regenerate from the API).
Source-repository releases are the fallback of record: the hub never
contains a build that the source repo did not publish first.
