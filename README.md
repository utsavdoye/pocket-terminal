<p align="center">
  <a href="https://pocket-terminal.utsavdoye.com"><img src="docs/readme/hero.png" alt="Pocket Terminal: your terminal, in your pocket" width="100%"></a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/pocket-terminal"><img alt="npm version" src="https://img.shields.io/npm/v/pocket-terminal?style=flat-square&color=F5B843&labelColor=111114"></a>
  <a href="https://www.npmjs.com/package/pocket-terminal"><img alt="npm downloads" src="https://img.shields.io/npm/dm/pocket-terminal?style=flat-square&color=F5B843&labelColor=111114"></a>
  <a href="https://github.com/utsavdoye/pocket-terminal/actions/workflows/test.yml"><img alt="Tests" src="https://img.shields.io/github/actions/workflow/status/utsavdoye/pocket-terminal/test.yml?branch=main&style=flat-square&label=tests&labelColor=111114"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-F5B843?style=flat-square&labelColor=111114"></a>
  <img alt="macOS, Windows, Linux" src="https://img.shields.io/badge/macOS%20%C2%B7%20Windows%20%C2%B7%20Linux-111114?style=flat-square">
</p>

<p align="center">
  <a href="https://pocket-terminal.utsavdoye.com"><b>Website</b></a> ·
  <a href="https://pocket-terminal.utsavdoye.com/app/#demo"><b>Live demo</b></a> ·
  <a href="#install">Install</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#security">Security</a> ·
  <a href="https://pocket-terminal.utsavdoye.com/help.html">Help</a>
</p>

**Pocket Terminal** puts your computer's terminal on your phone. It works from any network, and it
keeps working when the laptop is asleep in your bag with the lid closed.

Start your AI coding agent (Claude Code, Codex, Gemini CLI, Aider or any other), close the laptop, leave. When the agent stops to ask *"Do you want to make this
edit?"*, your phone buzzes and you answer with one tap. The same connection opens your
`localhost:3000`, moves files, and tells you when a long build finishes.

Phone and computer talk directly to each other, end-to-end encrypted. There is no server to run,
no account, and nothing to configure on your router.

```bash
npx pocket-terminal
```

<p align="center">
  <img src="docs/media/demo.gif" alt="An AI agent asks for permission, one tap on the phone answers it, then the computer's localhost:3000 opens on the phone" width="280">
</p>

## Features

**For AI agents**
- **Start on the computer, carry on from the phone:** `npx pocket-terminal run claude` (or `codex`, `gemini`, any command) runs in your window as usual and live on your phone. Walk away and keep going there. The other way round: `npx pocket-terminal open` shows a terminal you started on the phone (Claude Code too) in your laptop window, live in both places. The screen you type on gets its full size (like tmux); the other one shows the same screen, zoomed out to fit on the phone.
- **Claude Code anywhere, even in VS Code:** `npx pocket-terminal claude on` connects its official hooks. When you're away, its permission questions come to your phone with Allow / Deny; at the computer they stay on screen. It keeps the computer awake while Claude works and tells you when it's done. Tap **Chat** on its card to read what you and Claude said, live (read-only; `npx pocket-terminal chat off` turns it off). If Claude Code ever shows "hook failed", `npx pocket-terminal doctor` says why and how to fix it.
- **Agents dashboard:** every agent and terminal on one screen, on **every computer you paired**: blocked (with the question), working, idle, with its folder and git branch. Answer a waiting one right there, even on another computer.
- **Race your agents:** one task to 2–4 agents at once (Claude Code, Codex, Gemini CLI, OpenCode, Aider…), each in its own git worktree. Compare files changed, tests and time, then keep the winner: it's merged, the rest is thrown away.
- **Hand-offs and a task queue:** "Codex writes it, Claude Code reviews it, then the tests run", or "when this finishes, run the next one". One notification at the end.
- **Schedules:** "every night at 2:00, run the tests and fix what fails". A task, a race or a hand-off at a time of day, with a log of every run.
- **Morning summary:** one notification with what your agents did overnight and what waits for you.
- **Recipes:** save a way of working ("Codex writes, Claude Code reviews, tests run") as one button, and share it as a link.
- **Cost meter:** tokens used per task and about what they cost, read from Claude Code's, Codex's and Gemini CLI's own logs on your computer.
- **Start from a GitHub issue:** put the label `pocket` on an issue you wrote and a race starts on it. Keep the winner and the commit says `fixes #12`.
- **Tools for your agents (MCP):** `claude mcp add pocket-terminal -- npx -y pocket-terminal mcp` lets an agent ask you a question on your phone and wait for the answer (yes, no, or your own words), send you a note, and start tasks and races.
- **Review from the phone:** tap a changed line, write what should be different, and send your notes to the agent.
- **Commit and push from the phone**, after looking at the changes.
- **"Tell me when it says…":** a notification when a terminal prints `tests passed`, or anything matching `/error|failed/`.
- **Answer from the notification:** Yes / No buttons right on the notification, with the app closed and the phone locked. (Android; on iPhone, tap the notification to answer in the app.)
- **Answer in your own words:** type or say "No, keep the old tests" and it goes to the agent as its next instruction.
- **Auto-yes rules (opt-in):** an "always yes" list (like `npm test`) and an "always ask" list (rm, push, deploy, install…), both yours to edit. Passwords, `sudo` and `rm -rf` always ask.
- **What changed:** when an agent finishes you get "4 files changed (+120 −8)", and *See changes* shows the full diff on your phone.
- **Team links:** share a live view that can also press Yes / No on questions, and nothing else.
- The computer stays awake while a program is working, even on battery with the lid closed.

**A real terminal**
- zsh, bash or PowerShell with colours, tab completion, and Ctrl, Esc and arrow keys on a touch key bar.
- Several terminals at once: swipe left or right to switch. Programs keep running when you close the app, and (Mac, Linux) when Pocket Terminal itself updates or restarts.
- Several computers on one phone (laptop, desktop, a server): tap the name at the top to switch.
- Send a command while the computer sleeps; it runs at the next check-in and the reply comes back to you.
- Works on a weak signal: output is compressed, a slow link skips ahead to the current screen instead of lagging, and it reconnects by itself when you switch between Wi-Fi and mobile data.

**Beyond the terminal**
- Open the computer's `localhost` sites on your phone, privately, from any network.
- Download files from the computer, upload into a project folder, or tap a file to put its path in the terminal.
- Copy on the phone, paste on the computer (and back).
- Share a live, view-only link to one terminal. It expires.
- Ask in plain English ("free up port 3000") and get the right command for your system, explained, with a safety label. Works offline for 70+ common commands; optional AI with your own key.

<p align="center">
  <img src="docs/screenshots/agent.png" alt="An AI coding agent asks for permission and the phone shows one-tap answers" width="23%">
  <img src="docs/screenshots/agents.png" alt="Agents dashboard: one agent needs you, one is working, one finished with its changes" width="23%">
  <img src="docs/screenshots/localhost.png" alt="The computer's localhost:3000 open on the phone" width="23%">
  <img src="docs/screenshots/tasks.png" alt="Tasks: three agents raced on one task, each with its changes, tests, time and cost" width="23%">
</p>

## Install

You need macOS, Windows 10/11 or Linux with [Node.js 18.20+](https://nodejs.org), and an iPhone or Android phone.
Setup takes about five minutes. To look around first, open the [live demo](https://pocket-terminal.utsavdoye.com/app/#demo); nothing to install.

**1. On your computer**

```bash
npx pocket-terminal
```

Or without npm:

```bash
curl -fsSL https://pocket-terminal.utsavdoye.com/install.sh | bash     # macOS, Linux
irm https://pocket-terminal.utsavdoye.com/install.ps1 | iex            # Windows PowerShell, no admin
```

On a Mac it asks for your password once, so it can manage sleep (it may only run four exact `pmset` commands).
Linux laptops ask once for wake-up alarms. Run the same line again any time to update; your pairing stays, and it only asks you to scan when no phone is paired yet.
It finishes by showing a one-time QR code.

**2. On your phone**

Open [pocket-terminal.utsavdoye.com/app](https://pocket-terminal.utsavdoye.com/app/) and add it to your home screen
(iPhone: Share → Add to Home Screen; Android: ⋮ → Install app). Open it from the home screen and tap **Scan QR code**.

> On iPhone, pair inside the home-screen app, not in Safari. iPhone keeps the two separate.
> Notifications need iOS 16.4 or newer.

**3. Approve**

Both screens show the same 6-digit code. If they match, type `y` on the computer, then choose a PIN on the phone.

<details><summary>Install from source or from your own fork</summary>

```bash
git clone https://github.com/utsavdoye/pocket-terminal.git
cd pocket-terminal/agent
bash install.sh                                          # macOS, Linux
powershell -ExecutionPolicy Bypass -File install.ps1     # Windows
```

The phone app handles your key, so the most careful setup hosts your own copy: fork the repo, then
**Settings → Pages → Deploy from a branch**, `main`, `/docs`. The installer detects a fork and uses
`https://<you>.github.io/pocket-terminal/app/`.
</details>

### Commands

| Command | What it does |
|---|---|
| `npx pocket-terminal` | Install or update; pairs a phone if none is paired yet |
| `npx pocket-terminal pair` | Pair another phone |
| `npx pocket-terminal list` | Show the phones that can connect |
| `npx pocket-terminal remove 2` | Lock a phone out (number, name or `all`) |
| `npx pocket-terminal open` | Open a terminal from your phone in this window too (pick from a list, or `open 2`) |
| `npx pocket-terminal mcp` | Tools for AI agents (MCP server over stdin/stdout): `ask_phone`, `notify_phone`, `list_terminals`, `read_terminal`, `start_task`, `start_race`, `task_status` |
| `npx pocket-terminal activity` | What your phones did here: connected, files, answers (never what you typed) |
| `npx pocket-terminal logs` | Follow the agent's log |
| `npx pocket-terminal doctor` | Something not working? Checks the setup and prints a report for a bug report (no keys or names in it) |
| `npx pocket-terminal report` | Opens a new GitHub issue with that report filled in. Shows you everything first; you press Submit |
| `npx pocket-terminal stats off` | Stop the anonymous weekly count (see Security) |
| `npx pocket-terminal uninstall` | Remove it (`--purge` also deletes the pairing key) |

## How it works

<p align="center">
  <img src="docs/readme/how-it-works.svg" alt="Phone and computer meet through an encrypted note on a free message board, then talk directly" width="100%">
</p>

1. **Pairing, once per phone.** The computer shows a one-time QR code. After you approve the matching
   6-digit code, it gives that phone its own key, wrapped with a fresh ECDH exchange, so a photo of the
   QR code is useless. The code then expires.
2. **Finding each other.** Both sides use a message board as a mailbox: Pocket Terminal's own small one
   ([`board/`](board/), on Cloudflare) with the free public [ntfy.sh](https://ntfy.sh) as the backup. The mailbox name and every note are encrypted with your key.
3. **Direct link.** The two devices exchange connection details and open a direct WebRTC link, the
   same technique video calls use. Your terminal flows straight between them.

If a strict network blocks direct links, commands still travel as encrypted notes through the board. Slower, but it works.

### Lid closed, battery safe

<p align="center">
  <img src="docs/readme/night-on-battery.svg" alt="A night on battery: short check-ins; a command sent at 3:10 runs at the next check-in" width="100%">
</p>

| Your computer is | It answers your phone |
|---|---|
| Plugged in, lid closed | Instantly |
| On battery, used in the last 30 minutes | Within 20 seconds |
| On battery, in the hours you usually use it | Within 1 minute |
| On battery, at night | Within 3 minutes |
| Below 20% battery | Within 5 minutes |
| Below 10% battery | After you charge |

That's the default (**Smart**: it learns your usual hours). You can pick Fast (every 20 s), 1 min, 3 min or Always on.
The app counts down to the exact second it wakes, and connects then; leave the app and your phone buzzes when it's ready.
A check-in is a few seconds awake (Windows: at most one a minute). It never stays awake below 20% battery.
Change any of this from the phone under **⋯ → Power and battery**.

## Security

- **End-to-end encrypted.** AES-256-GCM for notes, DTLS for the direct link. Link fingerprints travel inside the authenticated notes, so nobody can sit in the middle.
- **Only phones you approve.** Each QR code works once, for 10 minutes, and only after you type `y` next to a matching code. Every phone has its own key and can be removed in seconds.
- **PIN-locked on the phone.** The key is encrypted with your PIN; 10 wrong tries wipe it.
- **Nothing readable in transit or in logs.** The board sees only ciphertext. Commands, output and file names are never logged. Notifications are encrypted for your phone (standard Web Push).
- **Least privilege.** Four `pmset` commands on macOS, two `rtcwake` commands on Linux, no admin on Windows.
- **View-only shares are enforced on the computer** and expire.
- **AI is opt-in.** Off until you add your own key; it sees only what you type in Ask and never runs anything without your tap.
- **One anonymous count.** Once a day the program tells our board it is running: a random id made on your computer, the version, and macOS / Windows / Linux. Nothing else. The board keeps only a hash of (week + id), so weeks can't be joined, and anyone can see the [totals](https://pocket-terminal-board.utsavdoye.workers.dev/v1/stats). Turn it off: `npx pocket-terminal stats off`.

See [SECURITY.md](SECURITY.md) for the full threat model, including what it does not protect against, and how to report a vulnerability.

## Limits

- The computer must be on and online. Asleep is fine; shut down is not.
- The message board is a free public service with a daily limit that is plenty for personal use. You can [run your own](#advanced).
- Some strict networks block direct links; you then get the slower backup route.
- Windows support is newer. Windows cannot report the lid state, so on battery it sleeps after 10 minutes without input, and some "Modern Standby" laptops ignore wake alarms on battery.
- Local websites load through the app, so live reload (WebSockets) does not work yet.

## FAQ

<details><summary><b>Is there really no server?</b></summary>

There is no server you run and none that can read your data. Two devices on different networks need a
public meeting point, so a free message board passes a few encrypted notes. Your live terminal never goes through it.
</details>

<details><summary><b>How is this different from SSH or Tailscale?</b></summary>

Those assume the computer is awake and reachable. Pocket Terminal is built around a laptop that is asleep:
it wakes briefly to check for work, runs it, replies and sleeps again. Keep using SSH where it fits; this covers the moments it can't.
</details>

<details><summary><b>What does it cost in battery?</b></summary>

Each check-in is a few seconds awake, typically a few percent overnight. Your real numbers are in `npx pocket-terminal logs`.
</details>

<details><summary><b>I lost my phone.</b></summary>

Run `npx pocket-terminal list`, then `npx pocket-terminal remove <number>`. That phone is locked out within seconds, and its PIN-locked key is useless.
</details>

## Advanced

- **Your own message board:** deploy [`board/`](board/) to your own Cloudflare account, or run [ntfy](https://docs.ntfy.sh/install/), then `node pair.js --board https://ntfy.example.com` in `~/.pocket-terminal/app/agent` and re-pair. List several boards for redundancy.
- **TURN server** for networks that block all direct links: add it to `"iceServers"` in `~/.pocket-terminal/direct.json`.
- **Different shell on Windows:** set `POCKET_SHELL` to `pwsh.exe` or `cmd.exe`.
- **Relay mode** with an always-on server in the middle: see [`relay/`](relay/).

## Development

```
cli.js              npx entry: copies the agent to ~/.pocket-terminal/app and runs its installer
agent/              runs on the computer
  agent.js          starts everything; devices.js runs one link per paired phone
  link/             the link to one phone: mailbox (board notes), channel (WebRTC), messages, notify
  lib/              terminals (core.js), files, local websites, web push, crypto, the local door
docs/               the website, and the phone app in docs/app (static, served by GitHub Pages)
  app/js/core/      storage, computers, shared state
  app/js/connection/ the board, the direct link, incoming messages
  app/js/terminal/  xterm, key row, typing
  app/js/ui/        menu sheet, header and banner
  app/js/features/  one file per feature (agents, files, push, pairing, computers, demo…)
test/               offline end-to-end tests: fake board, fake sleeping computer, real WebRTC in a browser
scripts/release.js  one-command release
relay/              optional self-hosted relay
```

Every message between the phone and the computer is listed in [PROTOCOL.md](PROTOCOL.md).
To release: write the changes under "Next release" in CHANGELOG.md, then `node scripts/release.js minor`.

```bash
cd agent && npm test         # unit tests: power manager, platform parsers, Web Push, boards
python3 test/e2e_direct.py   # phone app in a headless browser ⇄ agent, including sleep and wake
python3 test/e2e_tools.py    # notifications, terminals, files, local websites, sharing
```

The other end-to-end suites in `test/` cover pairing, QR scanning, several computers, reconnecting, touch input and demo mode.
Contributions are welcome; read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Support the project

Pocket Terminal is free and built in spare time. If it saves you trips back to your laptop, you can
[buy me a coffee](https://buymeacoffee.com/utsavdoye) or simply star the repo so others find it.

## License

[MIT](LICENSE) © [Utsav Doye](https://github.com/utsavdoye)
