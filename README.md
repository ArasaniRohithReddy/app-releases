<div align="center">

# App Releases

**The official distribution hub for applications by [@ArasaniRohithReddy](https://github.com/ArasaniRohithReddy).**

Releases · Documentation · Issue tracking

**[🌐 arasanirohithreddy.github.io/app-releases](https://arasanirohithreddy.github.io/app-releases/)**

[![Downloads](https://img.shields.io/github/downloads/ArasaniRohithReddy/app-releases/total?color=157347)](https://arasanirohithreddy.github.io/app-releases/releases/)
[![Hub license](https://img.shields.io/badge/hub%20content-MIT-555)](LICENSE)

</div>

---

Some applications are developed in private repositories and some in public ones — shot2code's
source is public at [ArasaniRohithReddy/shot2code](https://github.com/ArasaniRohithReddy/shot2code),
and GuruDrona's source is public at
[ArasaniRohithReddy/GuruDrona](https://github.com/ArasaniRohithReddy/GuruDrona).
This hub brings together published builds, **documentation** and **issue reporting**.
Each product's page identifies its source repository and update feed where applicable.

Choose an app first. Supported platforms, runtime requirements, package formats, signing,
updates, data handling and license terms belong to that product and release—not to the hub as a whole.

## Applications

### 🛡️ Threat Model Reviewer

Find structural, coverage and triage gaps in **Microsoft Threat Modeling Tool (`.tm7`)**
and OWASP Threat Dragon (`.json`) models before human review. The readiness verdict
and 0–100 score are computed locally by a deterministic rubric; Copilot is optional.
Create and Assistant support draft authoring in the desktop app. Ask and floating
Ask share one conversation, with explicit local/AI modes. Optional, default-off
MCP context provides restricted Learn, Azure metadata and GitHub read operations
through the Copilot SDK, with matching CLI and skill controls.

Model fixes do **not** patch code or change infrastructure. The owning team implements
and verifies mitigations; a readiness result is not Microsoft approval.
Start with the [synthetic sample and quick-start guide](products/threat-model-reviewer/USER-GUIDE.md#try-the-sample-model).

| Resource | Link |
| --- | --- |
| **Website** | [Product page](https://arasanirohithreddy.github.io/app-releases/threat-model-reviewer/) |
| **Download** | [Releases](https://arasanirohithreddy.github.io/app-releases/threat-model-reviewer/releases/) — every version, notes and files · or [TMR releases on GitHub](https://github.com/ArasaniRohithReddy/app-releases/releases?q=threat-model-reviewer&expanded=true) |
| **Documentation** | [Read guides on the site](https://arasanirohithreddy.github.io/app-releases/threat-model-reviewer/docs/) — overview, installation, user guide, CLI, skill, FAQ and changelog |
| **In this repository** | [Overview](products/threat-model-reviewer/) · [Install](products/threat-model-reviewer/INSTALL.md) · [User guide](products/threat-model-reviewer/USER-GUIDE.md) · [FAQ](products/threat-model-reviewer/FAQ.md) · [Changelog](products/threat-model-reviewer/CHANGELOG.md) |
| **For enterprises** | [Data handling & privacy](https://arasanirohithreddy.github.io/app-releases/threat-model-reviewer/docs/data-handling/) · [Enterprise deployment](https://arasanirohithreddy.github.io/app-releases/threat-model-reviewer/docs/enterprise-deployment/) · [Product license](products/threat-model-reviewer/LICENSE) · [Third-party notices](https://arasanirohithreddy.github.io/app-releases/threat-model-reviewer/docs/third-party-notices/) |
| **Platform** | Windows 10/11 x64 · self-contained (no .NET install) |

### 🖼️ shot2code

Use seven dedicated tabs — **Upload, URL, Text, Import, Figma, GitHub and
Stitch** — to turn visual references, public-site design evidence, written
briefs, existing code and repository source into editable web projects on your
own machine. Twelve output stacks, a multi-file editor, local SQLite
**History**, sandboxed Preview/Review and single-HTML or Vite project export.

shot2code ships **no model**: you bring a GitHub Copilot sign-in (no API key and no
command-line tool needed), a Gemini, Anthropic or OpenAI key, or your own endpoint through a
Copilot SDK BYOK connection. Whichever you bring, **Settings** lets you pick which models run
— one generated option per selected model, across GitHub Copilot, OpenAI, Anthropic, Google
Gemini and your own endpoint. MCP servers, Agent Skills and web search are optional, off by
default, and reach the Copilot runtimes only; there is no shell tool and no unrestricted
host-filesystem tool. Generated code is model output — review it before running it outside
the sandboxed preview. The Windows builds are **not code-signed**; verify the published
SHA-256 checksums.

| Resource | Link |
| --- | --- |
| **Website** | [Product page](https://arasanirohithreddy.github.io/app-releases/shot2code/) |
| **Download** | [Releases](https://arasanirohithreddy.github.io/app-releases/shot2code/releases/) — every mirrored version, its notes and the files it actually carries |
| **Documentation** | [Overview](products/shot2code/) · [Install](products/shot2code/INSTALL.md) · [User guide](products/shot2code/USER-GUIDE.md) · [Input tabs](products/shot2code/INPUT-TABS.md) · [FAQ](products/shot2code/FAQ.md) · [Troubleshooting](products/shot2code/TROUBLESHOOTING.md) · [Changelog](products/shot2code/CHANGELOG.md) |
| **For reviewers** | [Data handling & privacy](products/shot2code/DATA-HANDLING.md) · [Security](products/shot2code/SECURITY.md) · [Architecture](products/shot2code/ARCHITECTURE.md) · [Product license](https://github.com/ArasaniRohithReddy/shot2code/blob/main/LICENSE) · [Third-party notices](products/shot2code/THIRD-PARTY-NOTICES.md) |
| **Contributing** | [Where issues, docs fixes and code changes go](products/shot2code/CONTRIBUTING.md) |
| **Source** | [ArasaniRohithReddy/shot2code](https://github.com/ArasaniRohithReddy/shot2code) — the canonical `vX.Y.Z` history and the updater feed |
| **Platform** | Windows 10/11 x64 · self-contained (backend and headless Chromium bundled) |

### 🪔 GuruDrona

Learn anything hard, step by step: an AI agent harness that measures what you
already know, plans the prerequisites to your goal, teaches one reasoning
step at a time and remembers everything in a persistent knowledge graph.
GuruDrona adds free, verified **Floci cloud labs** (AWS/Azure/GCP locally —
no cloud account or bill), an **OpenCode bridge** for your local OpenCode,
and **online coding** in 46 languages. Bring your own model connection;
there is no GuruDrona subscription.

GuruDrona is maintained by Arasani Rohith Reddy and is a fork of
[LearnHarness](https://github.com/amosblomqvist/learnharness) by Amos
Blomqvist (AGPL-3.0); see [third-party notices](products/gurudrona/THIRD-PARTY-NOTICES.md).

| Resource | Link |
| --- | --- |
| **Website** | [Product page](https://arasanirohithreddy.github.io/app-releases/gurudrona/) |
| **Download** | [Releases](https://arasanirohithreddy.github.io/app-releases/gurudrona/releases/) — every mirrored version, its notes and the files it actually carries |
| **Documentation** | [Overview](products/gurudrona/) · [Install](products/gurudrona/INSTALL.md) · [User guide](products/gurudrona/USER-GUIDE.md) · [FAQ](products/gurudrona/FAQ.md) · [Changelog](products/gurudrona/CHANGELOG.md) |
| **For reviewers** | [Data handling & privacy](products/gurudrona/DATA-HANDLING.md) · [Security](products/gurudrona/SECURITY.md) · [Architecture](products/gurudrona/ARCHITECTURE.md) · [Product license](products/gurudrona/LICENSE) · [Third-party notices](products/gurudrona/THIRD-PARTY-NOTICES.md) |
| **Contributing** | [Where issues, docs fixes and code changes go](products/gurudrona/CONTRIBUTING.md) |
| **Source** | [ArasaniRohithReddy/GuruDrona](https://github.com/ArasaniRohithReddy/GuruDrona) — the canonical edition history and the updater feed |
| **Platform** | Windows 10/11 x64 · Linux x64 · macOS from source (signed builds pending) |

Browse [all app releases on the website](https://arasanirohithreddy.github.io/app-releases/releases/)
or subscribe to the [release feed](https://github.com/ArasaniRohithReddy/app-releases/releases.atom).
Additional apps will appear in the directory when available, with their own guides and releases.

Threat Model Reviewer's guides, along with [support](https://arasanirohithreddy.github.io/app-releases/help/),
[security](https://arasanirohithreddy.github.io/app-releases/help/security/) and
[license](https://arasanirohithreddy.github.io/app-releases/help/license/), are readable on the
site without GitHub's API; shot2code's and GuruDrona's guides are published as Markdown in this repository. Either
way, this repository's public Markdown is the canonical source; site HTML is generated
deterministically, with a secondary **View source on GitHub** link.
Contributor workflow: [build and drift checks](scripts/README.md#native-documentation).

## Download

Release tags are product-prefixed — `‹app›-v‹x.y.z›`, for example
`threat-model-reviewer-vX.Y.Z`, `shot2code-vX.Y.Z` and `gurudrona-vX.Y.Z` — and each product's releases page
lists only its own builds.

**Threat Model Reviewer:** choose **MSI (recommended)** for the desktop app, or the portable
ZIP/per-user setup. The separate **CLI bundle** (`-cli-win-x64.zip`) supports Windows CI and
scripting, and the **Copilot CLI skill** (`-skill.zip`) needs that CLI bundle alongside it.
See the [CLI](products/threat-model-reviewer/CLI.md) and [skill guides](products/threat-model-reviewer/SKILL.md).

**shot2code:** choose the per-user **`.exe` installer (recommended)** — it is the only
self-updating format — or the **MSI** for per-machine managed deployment, or the portable
**ZIP**. `SHA256SUMS.txt` is attached for verification. Older builds predate some of those
formats, and each release card lists only the files that release actually carries. See the
[install guide](products/shot2code/INSTALL.md).

**GuruDrona:** choose the per-user **`.exe` installer (recommended)** on Windows — it is the
self-updating format — or the Linux **AppImage**/**`.deb`**. Release tags here are edition
versions (`gurudrona-v0.1.0`) while installer files carry the upstream-aligned app version
(`GuruDrona-0.8.0-…`); `SHA256SUMS.txt` is attached for verification. See the
[install guide](products/gurudrona/INSTALL.md).

Browse every version — with its release notes, file sizes and direct downloads — on each product's
releases page:
**[Threat Model Reviewer](https://arasanirohithreddy.github.io/app-releases/threat-model-reviewer/releases/)** ·
**[shot2code](https://arasanirohithreddy.github.io/app-releases/shot2code/releases/)** ·
**[GuruDrona](https://arasanirohithreddy.github.io/app-releases/gurudrona/releases/)**.
The native **[all-app release index](https://arasanirohithreddy.github.io/app-releases/releases/)**
groups the existing histories by app, shows publication dates and stable/pre-release labels,
and filters without leaving the site. Version links open the selected release's native detail
anchor; package recommendations and binary downloads stay on that product's history page.
Saved snapshots appear before a live refresh. If a source is unavailable, that product's
native history link remains usable—another app's releases are never substituted. With JavaScript
disabled, the index still provides both native product-history links.
The **[website](https://arasanirohithreddy.github.io/app-releases/)** links the latest build of each
app: every product page selects its newest stable release from a same-origin snapshot first, then
refreshes from GitHub when available, so an API error never removes the saved release history or
its download links. The raw
**[GitHub Releases](https://github.com/ArasaniRohithReddy/app-releases/releases)** list remains
available as an explicit secondary source.

### Verifying a download

Signing differs per product, so check the product's own guidance before deploying widely.

**Threat Model Reviewer** — executables and installers are **Authenticode-signed**; ZIP
containers are not. Confirm the signature and record the hash:

```powershell
Get-AuthenticodeSignature .\ThreatModelReviewer-vX.Y.Z-x64.msi | Format-List Status, SignerCertificate
Get-FileHash .\ThreatModelReviewer-vX.Y.Z-x64.msi -Algorithm SHA256
```

The current signing certificate is self-signed, not publicly trusted. SmartScreen may warn.
Follow the [product installation](products/threat-model-reviewer/INSTALL.md) and
[security](products/threat-model-reviewer/SECURITY.md#code-signing) guidance; do not disable
organizational controls or bypass an administrator-enforced block.

**shot2code** — the builds are **not code-signed**, so there is no signature to check. Compare the
hash against `SHA256SUMS.txt` attached to the same release:

```powershell
Get-FileHash .\shot2code-X.Y.Z-x64.exe -Algorithm SHA256
```

SmartScreen will warn on first run; that warning is expected and is not evidence that the download
is good or bad. See [shot2code security](products/shot2code/SECURITY.md).

**GuruDrona** — likewise **not code-signed** yet, so compare the hash against `SHA256SUMS.txt`
attached to the same release:

```powershell
Get-FileHash .\GuruDrona-0.8.0-x64-setup.exe -Algorithm SHA256
```

SmartScreen will warn on first run; verify the hash first, then choose **More info → Run anyway**.
See [GuruDrona security](products/gurudrona/SECURITY.md).

## Deploying in an organization

**Threat Model Reviewer:** managed rollout — silent install switches, MSI `UpgradeCode` and Inno
`AppId` for detection rules, Microsoft Intune / Configuration Manager / Group Policy, disabling
update checks fleet-wide, air-gapped operation and CI/CD integration — is documented in
**[Enterprise deployment](products/threat-model-reviewer/ENTERPRISE-DEPLOYMENT.md)**.

**shot2code:** the MSI is the per-machine deployment format. The app detects a Program Files
install, disables self-update and reports that upgrades are administrator-managed; per-user `.exe`
installs self-update from the public releases feed. See
[Install](products/shot2code/INSTALL.md) and [Security](products/shot2code/SECURITY.md).

Security and privacy reviewers should start with each product's data-handling guide —
**[Threat Model Reviewer](products/threat-model-reviewer/DATA-HANDLING.md)** and
**[shot2code](products/shot2code/DATA-HANDLING.md)** — for documented storage, network behavior,
optional providers and diagnostics. Do not infer one app's privacy behavior from another's.

## Support

| Need | Where to go |
| --- | --- |
| **Bug or feature request** | [Open an issue](https://github.com/ArasaniRohithReddy/app-releases/issues/new/choose) — it will ask which application it concerns |
| **Support policy & severities** | [SUPPORT.md](SUPPORT.md) |
| **Security vulnerability** | [Report privately](https://github.com/ArasaniRohithReddy/app-releases/security/advisories/new) — **never** in a public issue. See [SECURITY.md](SECURITY.md) |
| **Community expectations** | [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) |

> ⚠️ **Never attach sensitive material to a public issue.** Files, screenshots, logs and generated
> output can contain credentials, personal/customer data, proprietary code or private business
> information. Prefer synthetic examples; inspect and redact attachments before sharing.

## License

Hub content is provided under the [MIT License](LICENSE). This is not a blanket license statement
for every application binary or bundled dependency. Check the selected app's own license and
third-party notices: [Threat Model Reviewer license](products/threat-model-reviewer/LICENSE) /
[notices](products/threat-model-reviewer/THIRD-PARTY-NOTICES.md), and
[shot2code license](https://github.com/ArasaniRohithReddy/shot2code/blob/main/LICENSE) /
[notices](products/shot2code/THIRD-PARTY-NOTICES.md).
