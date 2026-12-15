# GuruDrona

GuruDrona is an agent harness for learning difficult things. It uses AI agents
to plan and teach lessons from your current understanding to your goal: it
**measures** what you already know, **plans** a prerequisite map to the goal,
**teaches** one reasoning step at a time (you predict, get an explanation,
check your understanding), then **practices** in separate sessions until the
knowledge is usable without prompts. Everything accumulates in a persistent
knowledge graph — propositions and reasoning chains, not ratings — that
carries across sessions on your own machine.

GuruDrona is maintained by **Arasani Rohith Reddy**. It is a fork of
[LearnHarness](https://github.com/amosblomqvist/learnharness) by
**Amos Blomqvist** (AGPL-3.0), extended with:

- an **OpenCode bridge** — your local [OpenCode](https://opencode.ai) gives
  the teaching agents web search/fetch, workspace read/write, opt-in command
  running, and ask-OpenCode tools;
- **Floci cloud labs** — interactive, verified AWS/Azure/GCP practice
  against local [Floci](https://floci.io) emulators, with no cloud account
  or subscription;
- **online coding** — run code in 46 languages in the
  [OnlineCompiler.io](https://onlinecompiler.io) sandbox, guest mode or
  with your own free API key;
- **certifications** — seven exam tracks (AZ-900 full outline, six more as
  agent-taught outlines) with five-step lessons, a timed mock-exam room
  (single, multi-response, ordering and dropdown items), smart practice,
  flashcards, interview practice, study plans, labelled simulators
  (practice Cloud Shell, Architecture Builder, What-If scenarios, portal
  tours, scenes), a searchable service reference, daily challenges,
  learning games and XP/levels/streaks — inspired by MSDEVBUILD Azure's
  free certification learning, with original GuruDrona practice material.

## What you need

- A desktop install (Windows, Linux; macOS from source for now) or a source
  checkout — see [INSTALL.md](INSTALL.md).
- A model connection of your own: a provider API key, a supported
  subscription connection, a local/custom OpenAI-compatible endpoint, or an
  installed coding-agent CLI. GuruDrona itself has no subscription and no
  markup.

## What you can do

- Start a teaching session with any goal ("understand X enough to Y") and
  think out loud in the thinking fields — your reasoning, not just right or
  wrong answers, decides what comes next.
- Attach PDFs, photos or lecture slides; the agent reads them from disk and
  can crop and mark up figures.
- Research in the background, build interactive demonstrations, and keep a
  knowledge graph that future sessions read instead of starting from scratch.
- Practise with varied problems and hints that adapt to your reasoning, plus
  flashcards and coding questions (core plugins).
- Learn cloud services hands-on with **GuruDrona · Floci labs**: guided
  AWS/Azure/GCP tasks checked against a local emulator — no account, no bill.
- Run coding snippets through **GuruDrona · Online coding** when you have no
  local toolchain installed.

## Documentation

| Guide | What it covers |
|---|---|
| [INSTALL.md](INSTALL.md) | Downloads, verification, first launch, updates, uninstall |
| [USER-GUIDE.md](USER-GUIDE.md) | Sessions, the learning loop, knowledge graph, providers, plugins |
| [FAQ.md](FAQ.md) | Common questions and troubleshooting |
| [DATA-HANDLING.md](DATA-HANDLING.md) | What stays on your machine and what leaves it |
| [SECURITY.md](SECURITY.md) | Supported versions, reporting, signing status |
| [ARCHITECTURE.md](ARCHITECTURE.md) | How the shell, server, agents and plugins fit together |
| [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) | Upstream and third-party credits |
| [RELEASING.md](RELEASING.md) | How GuruDrona releases are built and mirrored here |
| [CHANGELOG.md](CHANGELOG.md) | Release history |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Contributing code and docs |
| [LICENSE](LICENSE) | AGPL-3.0 license text |

Source code: <https://github.com/ArasaniRohithReddy/GuruDrona>.
Upstream LearnHarness: <https://github.com/amosblomqvist/learnharness>.

## License

AGPL-3.0 — see [LICENSE](LICENSE). The app is free and open forever; anything
ever charged for would be convenience (hosting, managed keys), never features
you can run locally.
