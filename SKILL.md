---
name: cn-android-optimizer
description: "Diagnose and safely optimize imported Chinese domestic Android phones (vivo/iQOO OriginOS, OPPO/OnePlus/realme ColorOS, Xiaomi/Redmi HyperOS, HONOR MagicOS, Nubia/Lenovo) via non-root ADB or No-PC UI checklists. Use when fixing delayed WhatsApp/banking notifications, Google Play Store setup, broken Gemini/Google Maps voice or Android Auto, overnight battery drain, Chinese ads/bloatware, or missing app language; not for rooting, bootloader unlocking, ROM flashing, or Huawei HarmonyOS NEXT."
compatibility: "macOS, Linux, Windows; Python 3.9+ (stdlib only); Android Platform-Tools (adb) optional (falls back to UI-only checklists when no PC/cable is attached)."
metadata:
  author: cn-android-optimizer
  version: "2.1.0"
---

# CN Android Optimizer

Diagnose live state on Chinese domestic Android phones used worldwide and apply reversible, user-space (`--user 0`) fixes without rooting, unlocking the bootloader, flashing ROMs, or breaking banking/digital-ID apps, OTA updates, or NFC digital car keys.

Respond in the user's language (English, Vietnamese, Chinese, Spanish, Portuguese, Indonesian, Russian, Arabic, etc.), use plain non-technical explanations unless the user asks for technical details, and match exact OEM menu names. Resolve `<skill-dir>` from the directory containing this `SKILL.md` before invoking any script or reading references.

## Activation Boundary & Safety Contract

- **Use when:** A user wants to fix delayed/missed notifications, broken Gemini/Google Maps voice search, Android Auto setup issues, high idle battery drain, missing regional/non-Chinese app locale, or other CN ROM annoyances on a Chinese domestic Android phone used internationally (uncovered symptoms outside M1–M7 are handled via Phase 2b conditional research).
- **Hand off / refuse:** Do not root, unlock bootloaders, flash partitions/ROMs, bypass licenses, or attempt fixes on **Huawei HarmonyOS NEXT** (non-AOSP). If `probe.py` reports `huawei_harmonyos_next`, stop immediately and explain why.
- **Hard safety boundaries:**
  1. **User-space ADB only (`UID 2000`, `--user 0`):** Never modify protected secondary users (e.g. XSpace / Private Space `User 666`). Only note cloned-app users (`User 999`) for manual UI adjustment unless the user explicitly asks.
  2. **Zero destructive debloating by default:** Never uninstall or disable packages listed in `references/safety-redzone.json` (enforced programmatically across all OEM lists in `scripts/generate_plan.py`, covering launchers, Play Store, WebView, NFC/SE, and OEM core services). Optional reversible `--user 0` removal runs only when the user explicitly supplies `--debloat-pkgs`.
  3. **Probe before mutate:** Never guess service component names, package names, or OEM settings keys—always read live capabilities first.
  4. **Read-back verification:** Chinese OEMs sometimes silently ignore `settings put` writes. Always verify actual vs expected values; if unchanged, provide the exact manual UI step.
  5. **Banking & Digital-ID exit gate:** Banking apps, payment wallets, and national digital-ID apps (e.g. Singpass, VNeID, DigiLocker, EU/national eID) flag active USB Debugging / Developer Options. Always end with a clear instruction to unplug the cable and turn OFF USB Debugging and Developer Options.

## Workflow (5 Phases)

### Phase 0 — Onboarding & Connection Check
1. Check whether `adb` is installed (`adb version`).
   - If the user has no PC/cable or prefers not to connect via USB, switch directly to **No-PC UI Mode**: identify the phone's brand/OS, load only its matching `references/oem-*.md`, and give the clear tap-by-tap phone checklist.
   - If `adb` is missing **and** the user has a computer + USB cable and wants automatic optimization, proactively offer two plain-language choices before proceeding:
     - **(A) Automatic setup:** Offer to install Android Platform-Tools (`adb`) for them (`brew install android-platform-tools` on macOS, `winget install Google.PlatformTools` on Windows, `sudo apt install android-tools-adb` on Ubuntu/Debian) once they confirm, then walk them step-by-step through enabling USB Debugging.
     - **(B) No-PC / No-Cable UI Mode:** Install nothing on the computer and give the tailored on-phone Settings checklist immediately.
2. Check connected devices (`adb devices -l`):
   - `unauthorized`: ask the user to unlock the phone, check "Always allow from this computer", and tap **Allow**.
   - `no permissions` (Linux): guide configuring udev rules or restarting `adb` with proper USB access.
   - Empty list: guide enabling Developer Options → USB Debugging (and mention OEM-specific toggles only after knowing the brand).

### Phase 1 — Read-Only Universal Probe
Run one batched, read-only probe (on Windows use `python`; on macOS/Linux use `python3`):

```bash
python3 "<skill-dir>/scripts/probe.py" --out "<work-dir>/probe.json" --redact-serial
```

- Pass `--serial <id>` if multiple devices are attached.
- Inspect `device.os_family`, `gms_status`, `disabled_gms_packages`, `adb_write_readiness`, `region_signals`, `installed_oem_stores`, `market_link_handler`, `debloat_candidates_installed`, `android_auto_capability`, `voice`, `location`, `locale`, `network`, `security_exit`, `permissions_user0`, `doze_whitelist_user`, `standby_buckets`, `battery.top_apps`, and `users` from `probe.json`.
- If `device.os_family` is `huawei_harmonyos_next`, stop and report unsupported OS.
- **GMS & ADB Prerequisite Gate:** If `gms_status` is `disabled_by_oem`, `missing_gms`, or `gms_only_no_playstore`, walk the user through enabling *Basic Google Services* and installing **Google Play Store** (`com.android.vending`) first; if `adb_write_readiness` reports `security_settings_disabled` (Xiaomi) or `permission_monitoring_blocked` (ColorOS), guide enabling that toggle before mutating.

### Phase 2 — Load One OEM Profile & Propose Dry-Run Plan
Load **only** the matched OEM reference (never load all OEM files at once) and `references/aosp-playbooks.md` when needed:

| Detected `device.os_family` | Load reference | Status |
|---|---|---|
| `vivo_originos` | `references/oem-vivo-originos.md` | Verified (OriginOS 6 / Android 16) |
| `oppo_coloros` | `references/oem-oppo-coloros.md` | Beta (AOSP verified; OEM toggles require read-back) |
| `xiaomi_hyperos` | `references/oem-xiaomi-hyperos.md` | Beta (AA lacks system stub on CN ROM) |
| `honor_magicos` | `references/oem-honor-magicos.md` | Beta |
| `generic_aosp` | `references/oem-generic-aosp.md` | Fallback (Nubia, RedMagic, Lenovo ZUI, Meizu) |

Present a concise audit table mapped to the **7 Universal CN Phone Modules** (activate only what the user's phone actually needs):
1. **M1 — GMS & Play Links:** `gms_status` (`disabled_by_oem`/`missing_gms`) & CN store link hijacking (`--fix-play-links`).
2. **M2 — Locale, Font & Keyboard:** `region_signals.system_locale`, MoreLocale 2 (`--grant-morelocale2`), Roboto/Noto Sans diacritic font fix, Secure Keyboard off.
3. **M3 — Notifications, Wearables & Cloned Apps:** Doze cap (`<= 18` apps, `google_fcm_core` → `banking_and_payments` → `messaging_core`; pass `--keep-apps` for local banks/eID apps outside the built-in list), auto-protecting installed smartwatches & digital car keys (`wearables_and_car_companions`), plus OEM-specific cloned-app names (*Dual Apps* / *App Cloner* / *App Clone* / *App Twin*).
4. **M4 — Safe CN Debloat, Ads & Privacy:** Tier-1 `--debloat-safe` / `--debloat-pkgs` + telemetry/ad toggles.
5. **M5 — GPS, VoLTE/5G & Region Checks:** `--fix-gps`, carrier VoLTE vs hardware bands, CN region-lock warnings.
6. **M6 — Voice / Gemini & Android Auto (Opt-In):** `--fix-voice` / `--mode voice` (with honest OEM hard limits such as HyperOS CN lacking Android Auto system stub).
7. **M7 — Data-Driven Battery & Banking/eID Exit Gate:** Top `battery.top_apps` drainers from `batterystats` + `security_exit` reminder.

Wait for explicit user confirmation before mutating the device.

### Phase 2b — Conditional Community Research (New ROMs, Uncovered Issues & Mismatches)
Run the deterministic freshness check against `references/knowledge-index.json` and any local cache:

```bash
python3 "<skill-dir>/scripts/check_freshness.py" \
  --probe "<work-dir>/probe.json" \
  --symptom "<short_slug_if_outside_M1_to_M7>" \
  --cache "<work-dir>/community-cache.json" \
  --out "<work-dir>/freshness.json"
```

- **Always pass `--symptom "<slug>"`** whenever the user reports an issue not covered by M1–M7 (e.g. `bluetooth_ldac_drop`, `chromecast_missing`, `lockscreen_cn_clock`, `nfc_pos_fail`), and pass `--apply-log "<backup-dir>/apply.log"` if re-checking after a `[MISMATCH]` in Phase 4.
- **No-PC uncovered issues:** When no `probe.json` exists, run `check_freshness.py --os-family <os_family> --brand "<brand>" --model "<model>" --symptom "<slug>"`, follow `references/community-research.md`, and emit **`ui_step` actions only** (validated with `validate_actions.py`, zero ADB commands).
- When `research_needed` is `false`, skip directly to Phase 3 (reuse `cached_entry` if `cache_hit` is `true`).
- When `research_needed` is `true` and **web search capability** is available, load `references/community-research.md`, run at most 1 **targeted read-only ADB inspection** (`settings get`, `getprop`, `dumpsys`, or filtered `logcat -d`) in ADB mode to confirm root cause and record the live `original_value` baseline, emit structured candidates matching `references/action-schema.json`, validate them with `scripts/validate_actions.py`, obtain explicit user approval, and pass `--extra-actions "<work-dir>/validated_actions.json"` to `generate_plan.py`.
- **Graceful degradation (when no safe ADB action fits `action-schema.json`):** (1) prefer a verified `ui_step` on-phone toggle, (2) state the honest CN ROM / hardware hard limit if non-root fixes cannot solve it, or (3) clearly hand off if the issue is an unrelated hardware defect or third-party app bug—never improvise raw shell commands.
- When web search capability is unavailable or offline, proceed with AOSP playbooks + manual UI checklists and note that community lookup was skipped. Never edit files inside `<skill-dir>`; optionally export live `[OK]`-verified fixes to `<work-dir>/contribution-proposal.md` via `scripts/export_contribution.py`.

### Phase 3 — Backup, Script Generation & Safe Execution
Generate the complete backup and executable runners from `probe.json`:

```bash
python3 "<skill-dir>/scripts/generate_plan.py" \
  --probe "<work-dir>/probe.json" \
  --mode balanced \
  --out-dir "<backup-dir>"
```

- Modes: `balanced` (universal default: M3 notifications + M7 data-driven battery without forcing voice/car changes), `notifications`, `battery` (respects `--keep-apps`), `voice` (M6 only), or `all` (M1 Play links + M2 MoreLocale 2 + M3 notifications + M6 voice/car + M7 battery + verified declarative OEM tweaks).
- Composable opt-in flags: `--fix-voice` (M6 Gemini/Maps/AA voice), `--grant-assistant-personal-perms`, `--fix-play-links` (M1), `--grant-morelocale2` (M2), `--debloat-safe` / `--debloat-pkgs pkg1,pkg2` (M4 reversible `--user 0`), `--fix-gps` (M5), `--oem-tweaks` (reads `references/oem-capabilities.json`), `--keep-apps pkg1,pkg2`, `--allow-large-whitelist`, and `--extra-actions <validated_actions.json>`.
- Sanitize any exported raw snapshots before sharing or cloud upload (redacts PII, non-Owner user names, and banking app names while preserving JSON validity; pass `--keep-banking` only when needed for private debugging):

```bash
python3 "<skill-dir>/scripts/sanitize_snapshot.py" --in "<file>" --out "<sanitized-file>" --redact-serial
```

- Review `plan_summary.md` with the user, then execute:
  - **macOS / Linux / Git Bash:** verify `bash -n "<backup-dir>/apply_optimization.sh" "<backup-dir>/rollback.sh"`, then run `"<backup-dir>/apply_optimization.sh"`.
  - **Windows PowerShell (native, no bash needed):** run `python "<backup-dir>/run_plan.py" apply` (and `python "<backup-dir>/run_plan.py" rollback` to revert).

### Phase 4 — Read-Back Verification & Safe Exit
1. Inspect every `[OK]` / `[MISMATCH]` line printed by the runner and recorded in `<backup-dir>/apply.log` (covering settings, `dumpsys voiceinteraction`, User 0 runtime permissions, Doze whitelist, standby buckets, and any opt-in debloat removal). Both runners exit with code `3` when any `[MISMATCH]` occurs so failures are never silent.
2. If any write failed or reverted on read-back, report it honestly and give the exact manual UI fallback from the OEM reference (never mark it as fixed).
3. Deliver the final report containing:
   - Before → After verification table.
   - Paths to `<backup-dir>/apply_optimization.sh`, `<backup-dir>/rollback.sh`, `<backup-dir>/run_plan.py`, and `<backup-dir>/apply.log`.
   - Exact OEM manual UI checklist (Autostart, Associated startup, High background power, Recents Lock, disabling "Pause app if unused").
   - **Mandatory reminder:** Unplug USB cable, disable **USB Debugging** and **Developer Options** (for banking and digital-ID apps), and reboot once before testing Android Auto or overnight notifications.

## Resources

| Purpose | Path |
|---|---|
| Programmatic denylist, global app categories, bucket policy & Doze cap | `references/safety-redzone.json` |
| Declarative OEM probe keys, ADB prereqs, cloned-app names & verified tweaks | `references/oem-capabilities.json` |
| OEM verification registry & freshness thresholds | `references/knowledge-index.json` |
| Structured allowlist schema for community-researched actions | `references/action-schema.json` |
| Conditional community research guide (load only when `research_needed`) | `references/community-research.md` |
| Universal AOSP playbooks (FCM, Voice/Gemini, Battery, GPS, VoLTE, Locale) | `references/aosp-playbooks.md` |
| OEM profiles (load only the matched one) | `references/oem-vivo-originos.md`, `references/oem-oppo-coloros.md`, `references/oem-xiaomi-hyperos.md`, `references/oem-honor-magicos.md`, `references/oem-generic-aosp.md` |
| Cross-agent install (Antigravity, Claude, Codex, OpenCode, Cursor, Gemini CLI) | `references/install-across-agents.md` |
| Scripts (Python 3.9+ stdlib, tested under `scripts/tests/`) | `scripts/probe.py`, `scripts/check_freshness.py`, `scripts/validate_actions.py`, `scripts/generate_plan.py`, `scripts/sanitize_snapshot.py`, `scripts/export_contribution.py` |

## Definition of Done

A run is complete only when all applicable evidence holds:
- **ADB mode:** `probe.json` collected, Red-Zone check passed, `apply_optimization.sh`, `rollback.sh`, and `run_plan.py` generated (with `bash -n` on `.sh` when bash is available), read-back verification confirmed for every applied change, any OEM-rejected setting reported honestly with its UI fallback, and the Banking/Digital-ID USB-Debugging disable reminder delivered.
- **No-PC UI mode:** Matched OEM profile loaded, honest hard limits stated, and the exact UI checklist in the user's language delivered.
