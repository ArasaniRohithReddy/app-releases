# Installing GuruDrona

## System requirements

- **Windows 10/11 x64** (installer), or
- **Linux x64** (AppImage or .deb), or
- Any platform from source: Node.js 24+ and npm (for `npm run dev`), plus
  Docker or Podman only if you want the Floci cloud labs (the AWS lab
  emulator also runs as a native binary — no Docker needed).

GuruDrona has no account and no subscription. You configure your own model
connection inside the app (see USER-GUIDE.md).

## Which download

| Download | Use it when |
|---|---|
| `GuruDrona-0.8.0-x64-setup.exe` | Windows 10/11 x64 — recommended |
| `GuruDrona-0.8.0-x86_64.AppImage` | Linux x64, any distro |
| `GuruDrona-0.8.0-amd64.deb` | Debian/Ubuntu x64 |
| From source | macOS today, or any platform: clone the repo and run `npm run dev` |

Downloads for a release are in this hub's release
(`gurudrona-v0.1.0` here, mirroring the GuruDrona repository release) and on
each product's releases page.

## Verify before you install

Every hub release attaches `SHA256SUMS.txt`. Verify the file you downloaded:

```powershell
# Windows (PowerShell)
Get-FileHash .\GuruDrona-0.8.0-x64-setup.exe -Algorithm SHA256
```

```bash
# Linux/macOS
sha256sum -c SHA256SUMS.txt
```

## First launch

1. Start GuruDrona and open **Settings → Providers**.
2. Add a connection: a provider API key, a supported subscription sign-in,
   a custom OpenAI-compatible endpoint (including a local model server),
   or enable an installed external CLI.
3. Start a session and state what you want to understand (a goal is enough —
   the agent first measures prerequisites with the prober).
4. Optional: enable **GuruDrona · OpenCode bridge**, **GuruDrona · Floci
   labs** and **GuruDrona · Online coding** in Settings → Core plugins.
   They start disabled; nothing runs until you enable them.

## About the SmartScreen warning

Windows builds are currently **unsigned**, so SmartScreen may show
"Windows protected your PC". Choose **More info → Run anyway** only for
downloads whose SHA256 matches `SHA256SUMS.txt` (above). Signed builds
will be announced in the changelog when available.

## Updates

Packaged apps check for updates (Settings → General), download
automatically, and install on quit.
The update feed is this hub's GitHub Release for the product
(`latest.yml` / `latest-linux.yml` in each release), so an update is always
the same files you can inspect here — never a silent substitution.

## Uninstalling

- Windows: Settings → Apps → GuruDrona → Uninstall (or run the installer
  again and choose uninstall). Your learning data is **not** deleted with
  the app; remove the data folder below to delete it too.
- Linux AppImage: delete the file. Deb: `sudo apt remove gurudrona`
  (package name follows the build; check `dpkg -l | grep -i guru`).

## Where things are stored

- **Windows:** `%APPDATA%\GuruDrona\data\` (Electron userData; a pre-fork
  LearnHarness install used `%APPDATA%\LearnHarness\data\` — GuruDrona does
  not read from there by default).
- **macOS:** `~/Library/Application Support/GuruDrona/data/`
- **Linux:** `~/.config/GuruDrona/data/`
- Chats, the knowledge graph, settings and plugin data live there as plain
  files you can inspect, back up (it is a normal folder — copy it), or
  delete. API keys live in the app's local auth file; see DATA-HANDLING.md.
- From source / web mode: the repository's `data/` folder, or `LH_DATA_DIR`
  when set.

## Floci labs setup (optional)

Floci emulators are separate local services; GuruDrona never starts them
silently. With Docker/Podman:

```bash
docker compose -f docker-compose.floci.yml up -d
```

From a GuruDrona checkout. Without Docker, the AWS emulator also runs as a
native binary (`scripts/floci.ps1 up aws -Mode native` on Windows,
`scripts/floci.sh up aws --mode native` on macOS/Linux). Azure/GCP
emulators are Docker images upstream; point the lab plugin's endpoint
settings at any running Floci instead. See the GuruDrona repository's
`docs/gurudrona.md` for the full mode table.
