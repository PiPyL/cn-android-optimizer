# Installing `cn-android-optimizer` Across Agentic Coding Tools

This skill follows the open **Agent Skills specification** (`SKILL.md` + `references/` + stdlib `scripts/`). It uses zero runtime-specific tool names and zero third-party Python packages, so the exact same folder works across Antigravity, Claude Code, OpenAI Codex CLI, OpenCode, Cursor, and Gemini CLI.

## Prerequisites on Host Machine

- **Python 3.9+** (`python3` on macOS/Linux; `python` on Windows).
- **Android Platform-Tools (`adb`)** for USB/Wireless ADB mode:
  - **macOS:** `brew install android-platform-tools`
  - **Windows (winget):** `winget install Google.PlatformTools`
  - **Ubuntu/Debian:** `sudo apt install android-tools-adb`
- **Execution on Windows:** Use the generated Python runner `python <backup-dir>\run_plan.py apply` (and `rollback`) natively in PowerShell/CMD—no Git Bash or WSL required. On macOS/Linux (or Git Bash/WSL), either `./apply_optimization.sh` or `python3 run_plan.py apply` works.

## Install Commands (Copy or Symlink)

Replace `<SKILL_SRC>` with the absolute path to your `cn-android-optimizer` folder.

### macOS / Linux

```bash
# 1. Antigravity (global skills)
mkdir -p "$HOME/.gemini/config/skills"
ln -s "<SKILL_SRC>" "$HOME/.gemini/config/skills/cn-android-optimizer"

# 2. Claude Code (personal skills)
mkdir -p "$HOME/.claude/skills"
ln -s "<SKILL_SRC>" "$HOME/.claude/skills/cn-android-optimizer"

# 3. OpenAI Codex CLI
mkdir -p "$HOME/.codex/skills"
ln -s "<SKILL_SRC>" "$HOME/.codex/skills/cn-android-optimizer"

# 4. OpenCode
mkdir -p "$HOME/.config/opencode/skills"
ln -s "<SKILL_SRC>" "$HOME/.config/opencode/skills/cn-android-optimizer"

# 5. Cursor
mkdir -p "$HOME/.cursor/skills"
ln -s "<SKILL_SRC>" "$HOME/.cursor/skills/cn-android-optimizer"

# 6. Gemini CLI
mkdir -p "$HOME/.gemini/skills"
ln -s "<SKILL_SRC>" "$HOME/.gemini/skills/cn-android-optimizer"

# 7. Universal cross-agent convention (.agents/skills)
mkdir -p "$HOME/.agents/skills"
ln -s "<SKILL_SRC>" "$HOME/.agents/skills/cn-android-optimizer"
```

*(Prefer `cp -R` instead of `ln -s` if you want an independent copy that does not depend on `<SKILL_SRC>`.)*

### Windows (PowerShell)

The helper below creates missing parent folders and replaces any existing target cleanly (avoiding nested folder copies):

```powershell
$SkillSrc = "<SKILL_SRC>"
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
  Copy-Item -Recurse -Force $SkillSrc $dst
}
```

## On-Device Execution Without a PC (Advanced)

The generated `apply_optimization.sh` and `rollback.sh` scripts use standard `adb shell` commands. If a user later wants to re-run commands after an OTA update without a computer, they can pair **Wireless Debugging** with **Shizuku + aShell** (or Termux + Shizuku `rish`) and run the inner shell commands directly on the phone.
