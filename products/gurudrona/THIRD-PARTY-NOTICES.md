# GuruDrona third-party notices

This is a high-level summary and pointer, **not** a complete list and not
a transitive SBOM. Authoritative manifests are the lockfiles and license
files in the GuruDrona source repository (linked below).

## Upstream: LearnHarness

GuruDrona is a fork of [LearnHarness](https://github.com/amosblomqvist/learnharness)
by **Amos Blomqvist**, used under the **GNU Affero General Public License
v3.0**. The teaching loop, knowledge graph, desktop/web app and core
plugins are upstream work. GuruDrona additions (maintained by
Arasani Rohith Reddy, also AGPL-3.0) are inventoried in the source repo's
`NOTICE-GURUDRONA.md`.

## Runtime pieces (summary)

- **Electron** and the packaged Node runtime — desktop shell.
- **Next.js / React** — web app and standalone server.
- **Pi agent core / Pi AI** (`@earendil-works/*`) — agent loop and model
  transport, as used upstream.
- **electron-builder / electron-updater** — packaging and updates.

Exact versions come from the source repositories' `package.json` /
`package-lock.json` (GuruDrona: <https://github.com/ArasaniRohithReddy/GuruDrona/blob/main/package.json>).

## Referenced external services (not redistributed)

- **Floci** emulator family (MIT, floci-io) — GuruDrona references its
  published Docker images and, for AWS, its native release binary. No
  Floci code is vendored in GuruDrona.
- **OpenCode** (MIT, Anomaly) — the bridge shells out to your locally
  installed OpenCode CLI/server. No OpenCode code is vendored.
- **OnlineCompiler.io** (RunCode Inc.) — code execution API called over
  HTTPS with guest access or your own key. No service code is vendored.
- Model/search/dictation providers you configure are third-party services
  under their own terms.

## Obtaining license texts

GPL/AGPL/MIT texts ship with the packages in the source trees
(`LICENSE` in the GuruDrona repository root, per-plugin `LICENSE` files,
and generated `THIRD-PARTY-LICENSES.txt` inside plugin bundles). This page
is a pointer, not a legal determination.
