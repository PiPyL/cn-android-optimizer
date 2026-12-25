# CN Android Optimizer (`cn-android-optimizer`)

Cross-agent skill for diagnosing and safely optimizing Chinese domestic Android phones worldwide using standard non-root ADB (`--user 0`) or No-PC UI checklists.

## Supported OEMs

| OEM / ROM | Status | Profile |
|---|---|---|
| vivo & iQOO (OriginOS 4–6 CN) | Verified | `references/oem-vivo-originos.md` |
| OPPO, OnePlus & realme (ColorOS 14–17 CN) | Beta | `references/oem-oppo-coloros.md` |
| Xiaomi, Redmi & POCO (HyperOS 1–3 CN) | Beta | `references/oem-xiaomi-hyperos.md` |
| HONOR (MagicOS 8–10 CN) | Beta | `references/oem-honor-magicos.md` |
| Nubia, RedMagic, Lenovo ZUI, Meizu | Fallback | `references/oem-generic-aosp.md` |
| Huawei HarmonyOS NEXT (non-AOSP) | Unsupported | Hard stop with explanation |

## Key Capabilities (7 Universal CN Phone Modules)

- **M1 — GMS & Play Store Links:** Detects disabled (`pm list packages -d`) or missing GMS/Play Store early and routes store links away from CN app markets (`--fix-play-links`).
- **M2 — Locale, Font & Keyboard:** Detects system locale, grants `CHANGE_CONFIGURATION` to MoreLocale 2 (`--grant-morelocale2`), fixes bold diacritics/non-CJK fonts (Roboto / Noto Sans), and disables OEM Secure Keyboard across all OEMs.
- **M3 — Notifications, Wearables & Cloned Apps:** Lean Doze whitelist (`<= 18` apps, prioritized `google_fcm_core` → `banking_and_payments` → `messaging_core`; pass `--keep-apps` for local banks/eID apps), auto-protects smartwatches & digital car keys (`wearables_and_car_companions`), and names each OEM's clone feature (*Dual Apps* / *App Cloner* / *App Clone* / *App Twin*).
- **M4 — Safe CN Debloat, Ads & Privacy:** Balanced Tier-1 opt-in debloat (`--debloat-safe` / `--debloat-pkgs`) with Red-Zone protection, 1-to-1 reinstall rollback, and telemetry/ad opt-outs.
- **M5 — GPS, VoLTE/5G & Region Checks:** Opt-in `--fix-gps`, telephony & VoLTE guidance vs hardware band limits, plus CN region-lock warnings.
- **M6 — Voice / Gemini & Android Auto (Opt-In):** Opt-in `--fix-voice` / `--mode voice` with live service discovery and `com.google.android.tts` (`RECORD_AUDIO`) ordering—leaving voice untouched in `--mode balanced` unless requested.
- **M7 — Data-Driven Battery, Multi-OEM Declarative Config & Community Research:** `references/oem-capabilities.json` drives probe/tweak logic equally across all OEMs; `batterystats` surfaces real top drainers per device; `check_freshness.py` + `validate_actions.py` + `export_contribution.py` handle new ROMs safely under OWASP LLM01 rules.

## Quick Start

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

## Installation Across Agentic Tools

See `references/install-across-agents.md` for copy/symlink instructions for Antigravity, Claude Code, OpenAI Codex CLI, OpenCode, Cursor, and Gemini CLI on macOS, Linux, and Windows.

## Running Tests

```bash
python3 -B -m unittest discover -s scripts/tests -v
```

## License

MIT — see `LICENSE`.
