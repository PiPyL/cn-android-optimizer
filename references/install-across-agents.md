# Installing `cn-android-optimizer` Across AI Agents

This skill follows the open **Agent Skills specification** (`SKILL.md` at repository root + `references/` + stdlib `scripts/`). It uses zero runtime-specific tool names and zero third-party Python packages, so the exact same folder works across Antigravity, Claude Code, Cursor, OpenAI Codex CLI, OpenCode, and Gemini CLI on macOS, Linux, and Windows.

## Option 1 — Ask Your AI Agent (No Terminal Required)

Paste this message into your AI agent chat:

> `Install the cn-android-optimizer skill from https://github.com/PiPyL/cn-android-optimizer for my AI agent, and let me know when you're ready to help with my phone.`

The agent will automatically install the skill into its skills directory and guide you through optimizing your phone.

## Option 2 — One-Command Universal Install (`skills.sh`)

Auto-detects installed AI agents and links the skill globally:

```bash
npx skills add PiPyL/cn-android-optimizer -g
```

## Option 3 — Direct GitHub Clone per Agent

Clone directly from GitHub into the skills folder for the AI agent(s) you use:

### macOS / Linux

```bash
REPO="https://github.com/PiPyL/cn-android-optimizer.git"

# 1. Antigravity (global skills)
mkdir -p "$HOME/.gemini/config/skills"
git clone --depth 1 "$REPO" "$HOME/.gemini/config/skills/cn-android-optimizer"

# 2. Claude Code (personal skills)
mkdir -p "$HOME/.claude/skills"
git clone --depth 1 "$REPO" "$HOME/.claude/skills/cn-android-optimizer"

# 3. OpenAI Codex CLI
mkdir -p "$HOME/.codex/skills"
git clone --depth 1 "$REPO" "$HOME/.codex/skills/cn-android-optimizer"

# 4. OpenCode
mkdir -p "$HOME/.config/opencode/skills"
git clone --depth 1 "$REPO" "$HOME/.config/opencode/skills/cn-android-optimizer"

# 5. Cursor
mkdir -p "$HOME/.cursor/skills"
git clone --depth 1 "$REPO" "$HOME/.cursor/skills/cn-android-optimizer"

# 6. Gemini CLI
mkdir -p "$HOME/.gemini/skills"
git clone --depth 1 "$REPO" "$HOME/.gemini/skills/cn-android-optimizer"

# 7. Universal cross-agent convention (.agents/skills)
mkdir -p "$HOME/.agents/skills"
git clone --depth 1 "$REPO" "$HOME/.agents/skills/cn-android-optimizer"
```

*(If you already cloned the repo locally to `<SKILL_SRC>`, you can symlink with `ln -s "<SKILL_SRC>" "<target>/cn-android-optimizer"` or copy with `cp -R` instead of cloning again.)*

### Windows (PowerShell)

Clones once into a temporary folder and copies cleanly into every target agent directory (creating missing parents and replacing older copies cleanly):

```powershell
$TmpSrc = Join-Path $env:TEMP "cn-android-optimizer-install"
if (Test-Path $TmpSrc) { Remove-Item -Recurse -Force $TmpSrc }
git clone --depth 1 https://github.com/PiPyL/cn-android-optimizer.git $TmpSrc

$Targets = @(
  "$env:USERPROFILE\.gemini\config\skills\cn-android-optimizer",
  "$env:USERPROFILE\.gemini\skills\cn-android-optimizer",
  "$env:USERPROFILE\.claude\skills\cn-android-optimizer",
  "$env:USERPROFILE\.codex\skills\cn-android-optimizer",
  "$env:USERPROFILE\.config\opencode\skills\cn-android-optimizer",
  "$env:USERPROFILE\.cursor\skills\cn-android-optimizer",
  "$env:USERPROFILE\.agents\skills\cn-android-optimizer"
)

foreach ($dst in $Targets) {
  $parent = Split-Path -Parent $dst
  New-Item -ItemType Directory -Force -Path $parent | Out-Null
  if (Test-Path $dst) { Remove-Item -Recurse -Force $dst }
  Copy-Item -Recurse -Force $TmpSrc $dst
}
Remove-Item -Recurse -Force $TmpSrc
```

## Downloading a ZIP from GitHub (Important Warning)

If you use **Code → Download ZIP** on GitHub instead of `npx` or `git clone`:

1. Extract the ZIP archive.
2. **Rename the folder from `cn-android-optimizer-main` to `cn-android-optimizer`** before moving it into your agent's skills directory.
3. Verify the final path ends with `cn-android-optimizer/SKILL.md` (not `cn-android-optimizer-main/SKILL.md` or nested `cn-android-optimizer/cn-android-optimizer/SKILL.md`). Leaving the `-main` suffix causes many agents to silently ignore the skill.

## Host Prerequisites (Optional for No-PC Mode)

- **No-PC UI Mode:** Needs nothing installed on a computer—your AI guides you through the exact Settings toggles on your phone.
- **USB / Wireless ADB Mode:**
  - **Python 3.9+** (`python3` on macOS/Linux; `py -3` on Windows) — your AI can check and offer to install this for you during setup (`brew install python` on macOS, `winget install Python.Python.3.12` on Windows, `sudo apt install python3` on Ubuntu/Debian).
  - **Android Platform-Tools (`adb`)** — your AI can check and offer to install this for you during setup (Section 2 of `SKILL.md`), or install manually:
    - **macOS:** `brew install android-platform-tools`
    - **Windows (winget):** `winget install Google.PlatformTools`
    - **Ubuntu/Debian:** `sudo apt install android-tools-adb`
  - **Execution on Windows:** Use the generated Python runner `py -3 <work-dir>\session-01\run_plan.py apply` (and `verify` / `rollback`) natively in PowerShell/CMD—no Git Bash or WSL required. On macOS/Linux (or Git Bash/WSL), either `./apply_optimization.sh` or `python3 <work-dir>/session-01/run_plan.py apply` works.

## After an OTA

Use `python3 <work-dir>/session-01/run_plan.py drift` (or `python3 <skill-dir>/scripts/ota_drift.py --session <work-dir>/session-01` for older bundles) for a read-only check of which tracked settings stayed `[KEPT]` or were `[RESET_BY_OTA]`. Then use a new probe and session on a trusted computer if any item needs re-applying. Bash launchers call Python 3.9+. Without a computer, use the phone-only checklist and leave debugging off. Never replay a previous bundle.

## Advanced: On-Device Termux Loopback ADB (Android 11+)

For technical users who run an AI CLI (such as Claude Code, Codex CLI, Gemini CLI, or `agy` CLI) directly inside **Termux** (from F-Droid) without a PC:

1. Install Python and ADB inside Termux: `pkg update && pkg install python android-tools`.
2. Open **Settings → Developer options → Wireless debugging** and **Termux** in **split-screen** so the pairing dialog stays visible.
3. Tap **Pair device with pairing code**, then run `adb pair 127.0.0.1:<pair-port>` and enter the 6-digit code.
4. Connect to the listening port shown on the main Wireless debugging screen: `adb connect 127.0.0.1:<connect-port>` (this runs ADB shell as UID 2000, satisfying `run_plan.py`'s shell guard).
5. OEM write-security toggles (Xiaomi *USB debugging (Security settings)*, ColorOS *Disable permission monitoring*) still apply. **Mandatory safety exit:** run `adb disconnect`, disable **Wireless debugging** and **Developer options**, and reboot before opening banking or national eID apps.
