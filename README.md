# CN Android Optimizer (`cn-android-optimizer`)

Turn your AI agent into a personal technician that safely optimizes imported Chinese Android phones (**vivo, iQOO, OPPO, OnePlus, realme, Xiaomi, Redmi, POCO, HONOR, Nubia, Lenovo**) so they work smoothly anywhere in the world — just by chatting in plain language.

### Safe by Design

- **No root, no ROM flashing, no data loss:** Keeps your photos, apps, official OTA updates, banking apps, digital IDs, and NFC car keys intact.
- **Always asks before changing anything:** Runs a read-only check first and explains every proposed change in plain language.
- **Automatic 1-click Undo:** Generates a complete 1-to-1 rollback before applying any change so you can revert everything anytime.
- **Works with or without a USB cable:** Don't have a cable or don't want to connect your phone to a PC? Use **No-PC UI Mode** for a tailored tap-by-tap phone checklist.

---

## Install in 10 Seconds

### Option 1 — Easiest (No Terminal): Paste into Your AI Agent

Copy this sentence and paste it into **Antigravity, Claude Code, Cursor, OpenAI Codex CLI, OpenCode, or Gemini CLI**:

> `Install the cn-android-optimizer skill from https://github.com/PiPyL/cn-android-optimizer for my AI agent, and let me know when you're ready to help with my phone.`

Your AI agent will install the skill automatically into the right folder and start guiding you.

### Option 2 — One Command (Auto-Detects Your AI Agents)

```bash
npx skills add PiPyL/cn-android-optimizer -g
```

### Option 3 — Manual Install / GitHub ZIP

See [references/install-across-agents.md](references/install-across-agents.md) for direct `git clone` commands on macOS, Linux, and Windows PowerShell.

> **Important if you download a ZIP from GitHub:** GitHub names the extracted folder `cn-android-optimizer-main/`. Rename it to **`cn-android-optimizer`** (so `SKILL.md` sits directly inside `cn-android-optimizer/SKILL.md`), otherwise some AI agents will silently skip loading it.

---

## Just Tell Your AI What's Wrong

**Chat in any language** (English, Vietnamese, Spanish, Portuguese, Indonesian, Russian, Chinese, Arabic, etc.) — your AI responds in your language and matches your phone's exact menu names.

| What's bothering you? | Example message to send your AI |
|---|---|
| **Delayed / missed notifications** | *"My Chinese vivo phone doesn't show WhatsApp, Telegram, or banking notifications until I open the apps."* |
| **Voice / Gemini / Android Auto** | *"Google Maps voice search and Gemini don't hear my mic on my phone or in my car via Android Auto."* |
| **Overnight battery drain & CN ads** | *"My Redmi loses 15% battery overnight and shows Chinese ads — help me clean it up safely."* |
| **Play Store, language & bold fonts** | *"Set up Google Play Store properly, stop the Chinese app store from hijacking links, and fix my app language/fonts."* |
| **No USB cable / No PC** | *"I have an OPPO ColorOS CN phone and no computer cable. Give me the step-by-step phone settings checklist."* |
| **Undo everything** | *"Revert all changes you made to my phone back to how it was before."* |

---

## How It Works (4 Transparent Steps)

1. **You describe the issue:** Your AI asks whether you want automatic USB cable optimization (and offers to install `adb` for you if missing) or a cable-free phone checklist.
2. **Read-only health check:** Nothing is modified yet — your AI inspects your phone and shows a clear summary table of what actually needs fixing.
3. **You approve, AI backs up & verifies:** Before changing a single setting, your AI creates a full 1-to-1 rollback bundle, applies only what you approved, and verifies every change live.
4. **Short phone checklist & safe exit:** Your AI gives you the 3–5 vendor toggles that Android requires tapping on-screen, then reminds you to unplug USB and turn off Developer Options so banking and digital-ID apps work normally.

---

## Supported Phones & Compatible AI Agents

| Brand / Chinese ROM | Status | Profile |
|---|---|---|
| vivo & iQOO (OriginOS 4–6 CN) | Verified | `references/oem-vivo-originos.md` |
| OPPO, OnePlus & realme (ColorOS 14–17 CN) | Beta | `references/oem-oppo-coloros.md` |
| Xiaomi, Redmi & POCO (HyperOS 1–3 CN) | Beta | `references/oem-xiaomi-hyperos.md` |
| HONOR (MagicOS 8–10 CN) | Beta | `references/oem-honor-magicos.md` |
| Nubia, RedMagic, Lenovo ZUI, Meizu | Fallback | `references/oem-generic-aosp.md` |
| Huawei HarmonyOS NEXT (non-AOSP) | Unsupported | Hard stop with plain explanation |

**Compatible AI Agents:** Antigravity, Claude Code, Cursor, OpenAI Codex CLI, OpenCode, Gemini CLI, and any agent supporting the open **Agent Skills** (`SKILL.md`) specification on macOS, Linux, and Windows.

---

<details>
<summary><strong>For AI Agents: Auto-Install Recipe</strong> (when a user pastes this repo link)</summary>

When a user gives you `https://github.com/PiPyL/cn-android-optimizer` and asks to install this skill:

1. **Preferred (auto-detects installed agents):** Run `npx skills add PiPyL/cn-android-optimizer -g` if `npx` is available.
2. **Direct fallback (shallow clone into your active agent's skills directory as `cn-android-optimizer`, never `cn-android-optimizer-main`):**
   - Antigravity: `~/.gemini/config/skills/cn-android-optimizer`
   - Claude Code: `~/.claude/skills/cn-android-optimizer`
   - OpenAI Codex CLI: `~/.codex/skills/cn-android-optimizer`
   - OpenCode: `~/.config/opencode/skills/cn-android-optimizer`
   - Cursor: `~/.cursor/skills/cn-android-optimizer`
   - Gemini CLI: `~/.gemini/skills/cn-android-optimizer`
   - Universal cross-agent path: `~/.agents/skills/cn-android-optimizer`
   ```bash
   git clone --depth 1 https://github.com/PiPyL/cn-android-optimizer.git "<agent-skills-dir>/cn-android-optimizer"
   ```
3. **Verify & greet:** Confirm `<target>/SKILL.md` exists, then reply in the user's language without technical jargon — ask for their phone brand/model and what issue they want fixed, offering both **USB cable mode** and **No-PC checklist mode**.

</details>

<details>
<summary><strong>For Developers: Capabilities (M1–M7), Manual CLI Usage & Tests</strong></summary>

### 7 Universal CN Phone Modules

- **M1 — GMS & Play Store Links:** Detects disabled (`pm list packages -d`) or missing GMS/Play Store early and routes store links away from CN app markets (`--fix-play-links`).
- **M2 — Locale, Font & Keyboard:** Detects system locale, grants `CHANGE_CONFIGURATION` to MoreLocale 2 (`--grant-morelocale2`), fixes bold diacritics/non-CJK fonts (Roboto / Noto Sans), and disables OEM Secure Keyboard across all OEMs.
- **M3 — Notifications, Wearables & Cloned Apps:** Lean Doze whitelist (`<= 18` apps, prioritized `google_fcm_core` → `banking_and_payments` → `messaging_core`; pass `--keep-apps` for local banks/eID apps), auto-protects smartwatches & digital car keys (`wearables_and_car_companions`), and names each OEM's clone feature (*Dual Apps* / *App Cloner* / *App Clone* / *App Twin*).
- **M4 — Safe CN Debloat, Ads & Privacy:** Balanced Tier-1 opt-in debloat (`--debloat-safe` / `--debloat-pkgs`) with Red-Zone protection, 1-to-1 reinstall rollback, and telemetry/ad opt-outs.
- **M5 — GPS, VoLTE/5G & Region Checks:** Opt-in `--fix-gps`, telephony & VoLTE guidance vs hardware band limits, plus CN region-lock warnings.
- **M6 — Voice / Gemini & Android Auto (Opt-In):** Opt-in `--fix-voice` / `--mode voice` with live service discovery and `com.google.android.tts` (`RECORD_AUDIO`) ordering—leaving voice untouched in `--mode balanced` unless requested.
- **M7 — Data-Driven Battery, Declarative Multi-OEM Config & Community Research:** `references/oem-capabilities.json` drives probe/tweak logic equally across all OEMs; `batterystats` surfaces real top drainers per device; `check_freshness.py` + `validate_actions.py` + `export_contribution.py` handle new ROMs safely under OWASP LLM01 rules.

### Manual CLI Quick Start (Python 3.9+ stdlib only)

```bash
# 1. Read-only live probe
python3 scripts/probe.py --out work/probe.json --redact-serial

# 2. Generate dry-run plan, scripts, and native Python runner
python3 scripts/generate_plan.py --probe work/probe.json --mode balanced --out-dir backup/

# 3. Apply and verify (macOS/Linux/Git Bash or Windows PowerShell)
backup/apply_optimization.sh
# or: python backup/run_plan.py apply

# 4. Full 1-to-1 revert if needed
backup/rollback.sh
# or: python backup/run_plan.py rollback
```

### Running Tests

```bash
python3 -B -m unittest discover -s scripts/tests -v
```

</details>

## License

MIT — see [LICENSE](LICENSE).
