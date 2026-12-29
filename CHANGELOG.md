# Changelog

## 3.2.0 — 2026-12-29

- **Xiaomi debloat safety fix (`safety-redzone.json`, `oem-xiaomi-hyperos.md`, website):** Removed `com.miui.analytics` and `com.miui.msa.global` from `safe_debloat_candidates` to prevent dependent daemon retry/wakelock loops that block CPU deep sleep; documented *Authorization & revocation* (`msa` off) and in-app recommendation toggles instead.
- **Post-OTA read-only drift audit (`plan_runtime.py`, `scripts/ota_drift.py`):** Added `run_plan.py drift` for new bundles and standalone `scripts/ota_drift.py --session <dir> [--json]` (compatible with existing v3.0/v3.1 bundles via safe `ast.literal_eval` parsing) to report `[KEPT]`, `[RESET_BY_OTA]`, and `[UNREADABLE]` items after an OTA build change without modifying `journal.json` or the device, while keeping `apply`, `verify`, and `rollback` strictly blocked on build changes.
- **Third-party keyboard (IME) anti-kill & mic diagnosis (`probe.py`, `generate_plan.py`, `plan_runtime.py`):** Added read-only IME discovery (`default_input_method`, `ime list -s`, `--ime`, background state, runtime `RECORD_AUDIO`, and `RECORD_AUDIO` AppOps) plus opt-in `--fix-ime <pkg>` and separate opt-in `--grant-ime-mic`, decoupled from `POST_NOTIFICATIONS` preflight checks so lightweight keyboards are not skipped.
- **Honest hard limits & community playbooks (`references/*.md`):** Documented non-root limits for screen-off *"Hey Google"*, native *Circle to Search*, built-in OEM AI, and Gallery Footprint Map; added UI-only Private DNS safety guidance (preventing captive-portal lockouts on hidden-UI CN ROMs), HyperOS 3 / Xiaomi 17 Gallery Arabic locale troubleshooting, OriginOS 7 / HyperOS 3 hardware-verification status notes, and an Advanced Termux loopback ADB note.

## 3.1.0 — 2026-12-28

- Notification checks now cover owner-profile state, channel counts, likely call channels, mobile data restrictions, lock-screen visibility, Do Not Disturb, power saving and full-screen AppOps where available. Added 18 regional banking packages. Custom apps still use --apps.
- The notification guide supports phone-only labels and optional Settings screen matching. The assistant translates the steps. The CLI supplies English and Vietnamese guidance.
- Valid inherited AppOps allow responses no longer trigger redundant writes. A blocked notification app no longer stops eligible apps. Partial runs are journaled, return nonzero and cannot produce verified contribution evidence.
- Added private before/after trials for messages, calls and bank alerts. Opt-in monitoring of supported chat apps returns candidate Android post times for manual confirmation. Delivery and ringing still need an end-to-end test on the owner's phone.
- Added Android 11+ Wireless Debugging (`adb pair` / `adb connect` on trusted Wi-Fi) support alongside USB: `probe.py`, `plan_runtime.py`, and `notification_guide.py` bind to hardware `ro.serialno` (with `ro.boot.serialno` fallback) so `verify` and `rollback` survive wireless port changes after reboot and USB/Wi-Fi transitions, deduplicate simultaneous USB+wireless entries for the same phone (preferring USB), record `global.adb_wifi_enabled` in `security_exit`, and redact wireless `IP:port` and mDNS endpoints in `sanitize_snapshot.py`.
- Synchronized the 8-locale website to `v3.1.0` with a Quick-Install modal (`HeroInstallCta`), an interactive Android 11+ Wireless Debugging option in `OemSimulator`, updated `.md` twins / `/llms.txt` / `/llms-full.txt`, regenerated 13 static OG cards, and Cloudflare Web Analytics HTML beacon injection.

## 3.0.1 — 2026-12-26

### Added
- **AI-first non-technical onboarding (`SKILL.md`):** Added explicit instructions for agents to communicate in plain language, automatically precheck `Python 3.9+` and `adb`, offer single-confirmation per-package installation (`brew` / `winget` / `apt`), and map `probe.py` connection errors (`ADB_NOT_FOUND`, `NO_DEVICE`, `DEVICE_NOT_READY` for both `unauthorized` and `offline`, `DEVICE_NO_PERMISSIONS`) to minimal physical/phone-screen steps without weakening OEM write-security toggles during read-only diagnosis.
- **Auto-Install Recipe (`README.md`):** Restored the collapsible `For AI Agents: Auto-Install Recipe` block with `$HOME` / `$env:USERPROFILE` skill paths so agents pasting the repo link install cleanly without creating literal `./~` folders.
- **OEM Developer options unlock guides (`references/oem-*.md`):** Added exact 7-tap Developer options unlock paths with Chinese search labels across vivo/OriginOS, OPPO/ColorOS, Xiaomi/HyperOS, HONOR/MagicOS, and Generic AOSP.

### Changed
- **Setup terminology sync (`references/install-across-agents.md`, `scripts/generate_plan.py`, `scripts/tests/test_optimizer.py`):** Replaced stale `Phase 0` references with Section 2 / Google services setup wording, aligned Windows runner examples to `py -3 <work-dir>\session-01\run_plan.py`, and added unit test assertions for `missing_gms` warnings.

### Fixed
- Removed duplicate hard-limit line in `references/oem-vivo-originos.md`, fixed trailing punctuation typo in `references/oem-xiaomi-hyperos.md`, and corrected checklist ordering and item count (`5` → `6`) in `references/oem-generic-aosp.md`.

## 3.0.0

- Both entry points now require Python 3.9+. Use a new probe and session directory. Apply, verify and rollback check the original device, build, shell and profile. Rollback uses a live journal and can fail on drift.
- Focused plans replace the broad default. App targeting, Maps microphone, scan reduction and battery trimming are separate choices. OEM store removal is blocked. Automatic removal requires prior recovery evidence.
- Community changes require matching measured state and ROM. Contributions use scoped read-back evidence. See SKILL.md for manual verification and migration limits.


## 2.1.0 — 2026-12-25

- **Global multi-region refactor (`SKILL.md`, `README.md`, `references/*`, `scripts/*`):** Repositioned `cn-android-optimizer` for worldwide Chinese ROM users across North America, Europe, UK, APAC/Southeast Asia, India, LATAM, and the Middle East, with dynamic response in the user's language and global Banking & Digital-ID exit guidance (Singpass, VNeID, DigiLocker, EU/national eID, mobile banking).
- **Global `app_categories` & `banking_and_payments` schema (`safety-redzone.json`):** Renamed `vn_app_categories` → `app_categories` and `banking_vn` → `banking_and_payments` (keeping backward-compatible fallback for v2.0 `probe.json` files), expanding built-in coverage for global messaging (WhatsApp, Signal, Telegram, Slack, Teams, Discord, Outlook, LINE, KakaoTalk, Zalo), banking/wallets (PayPal, Revolut, Wise, Cash App, Venmo, Chase, BofA, HSBC, Monzo, N26, Nubank, ING, DBS, GPay/PhonePe/Paytm, DANA, GCash, plus VN banks), wearables (Fitbit added), navigation/ride-hailing (Waze, Uber, Lyft, Bolt, Grab, DiDi), and browsers/shopping (Firefox, Brave, Edge, Amazon, AliExpress, Temu, SHEIN, Shopee regional).
- **Canonical English OEM profiles:** Standardized all 5 `references/oem-*.md` checklists to concise canonical English so any global agent translates menus accurately into the user's language; replaced `vietnamese_font` with `diacritics_font` in `knowledge-index.json`.
- **Global E.164 phone redaction (`sanitize_snapshot.py`):** Added international E.164 phone redaction alongside local mobile numbers and global banking package redaction without corrupting ISO timestamps or build IDs.
- **Cross-platform Windows ADB shim fix:** Resolves `adb` via `shutil.which("adb")` in `probe.py` and generated `run_plan.py` so `.cmd`/`.bat` shims (Scoop/Chocolatey/CI) work natively on Windows.

## 2.0.0 — 2026-12-25

- **Declarative multi-OEM architecture (`references/oem-capabilities.json`):** Removed hardcoded OEM-specific branches from `probe.py` and `generate_plan.py`; every OEM declares its probe properties, verified tweaks, ADB write prerequisites, and cloned-app feature name (*Dual Apps*, *App Cloner*, *App Clone*, *App Twin*) in one data file.
- **Zero personal bias & universal wearables protection:** Removed niche/personal packages from `safety-redzone.json` and `probe.py`, replaced narrow car-key protection with universal `wearables_and_car_companions` (Garmin, Amazfit/Zepp, Galaxy Wearable, Mi Fitness, Huawei Health, COROS, OHealth, VinFast, Tesla, BYD), and added data-driven `battery_advisories` from live `batterystats` (`>= 25 mAh`).
- **7 Universal Modules & non-intrusive `--mode balanced`:** Separated Google Voice / Gemini / Android Auto into composable `--fix-voice` (plus `--mode voice` / `--mode all`) so `--mode balanced` optimizes notifications and battery cleanly for all users while emitting a helpful advisory when voice setup is incomplete.
- **Expanded multi-OEM diagnostics & 5-OEM test suite:** Added `pm list packages -d --user 0` (`gms_status: "disabled_by_oem"`), `adb_write_readiness` (Xiaomi `persist.security.adbinput`, ColorOS permission monitoring), `region_signals`, `security_exit`, and synthetic test fixtures covering all 5 OEM families (OriginOS, ColorOS, HyperOS, MagicOS, Generic AOSP).

## 1.4.0 — 2026-12-25

- **Two-layer conditional community research (OWASP LLM01 safe):** Added `references/knowledge-index.json`, `references/action-schema.json`, `references/community-research.md`, `scripts/check_freshness.py`, and `scripts/validate_actions.py`. Agents research untrusted web sources only when triggered (new SDK, fallback OEM, `[MISMATCH]` in `apply.log`, or uncovered symptom) and emit structured JSON validated against strict allowlists, Red-Zone denylists, rollback-baseline checks, and confirmation thresholds.
- **Single safe execution pipeline (`generate_plan.py --extra-actions`):** Re-validates community action payloads fail-closed and runs accepted actions (`ui_step`, `settings_put`, `appops_set`, `deviceidle`, `standby_bucket`, `pm_grant`, `pm_uninstall_user0`) through the existing Bash and Python runners with Read-Back verification, `apply.log`, and 1-to-1 rollback.
- **Local OTA-aware cache & PR contribution export (`scripts/export_contribution.py`):** Caches validated results in `<work-dir>/community-cache.json` (30-day TTL, auto-invalidated on build/SDK change) and exports live `[OK]`-verified actions into sanitized `<work-dir>/contribution-proposal.md` without modifying `<skill-dir>`.

## 1.3.0 — 2026-12-25

- **Curated safe CN debloat (`--debloat-safe`):** Added Tier-1 `safe_debloat_candidates` and `oem_app_stores` per OEM in `safety-redzone.json` (zero Red-Zone overlap), read-only detection in `probe.py`, and automatic protection of native app stores when Google Play Store (`com.android.vending`) is absent.
- **Play Store link routing (`--fix-play-links`):** Added live `market://` handler probing in `probe.py` and reversible `pm set-app-links-allowed` + `pm verify-app-links` routing in both Bash and Python runners.
- **GPS accuracy opt-in (`--fix-gps`):** Added `location` probing (`location_mode`, `assisted_gps_enabled`, Maps/GMS location permissions) and `--fix-gps` to keep `wifi_scan_always_enabled=1`, enable `assisted_gps_enabled=1`, grant Maps Fine/Coarse location, and keep Maps out of battery trimming.
- **GMS bootstrap, MoreLocale 2 & VoLTE/5G diagnostics:** Added `gms_status`, `locale` (`--grant-morelocale2` for `CHANGE_CONFIGURATION`), and `network` telephony checks in `probe.py`; expanded playbooks and all 5 OEM checklists with Roboto Vietnamese font fix, Secure Keyboard disable across every OEM, Chinese APK security scan / Android 13–16 Restricted Settings, VoLTE dialer codes vs hardware 5G bands, telemetry/ad opt-outs, and CN system AI region limits.

## 1.2.0 — 2026-12-25

- **SIGPIPE-safe read-back verification (`generate_plan.py`, `probe.py`):** Replaced early-exiting `awk` and `head | grep -q` pipelines with stdin-draining `awk` filters so large `dumpsys package` and `dumpsys voiceinteraction` outputs do not abort scripts under `set -euo pipefail`.
- **Per-op AppOps probing (`probe.py`):** Queries `RUN_IN_BACKGROUND`, `RUN_ANY_IN_BACKGROUND`, and `WAKE_LOCK` one op per `appops get` call and parses both `<OP>: <mode>` and `Uid mode: <mode>` formats for accurate 1-to-1 rollback.
- **Bash & Python runner parity (`generate_plan.py`):** Added standby bucket verification (`5`/`10` for core whitelist, `30` for frequent, `40` for rare), full read-back checks in `run_plan.py`, `apply.log` output, summary counts, and exit code `3` on `[MISMATCH]`.
- **Safer policies & Red-Zone expansion (`safety-redzone.json`, `generate_plan.py`):**
  - Prioritized Doze whitelist as `google_fcm_core` → `banking_vn` → `messaging_core` (excluding TTS/Gemini/Android Auto from Doze cap).
  - Protected `car_key_companion` (`com.vinfast.companion.app`) from battery trimming and bucketing.
  - Added stock launchers, Play Store, WebView, NFC/SE, keyboards, and package installers to `never_uninstall_or_disable`.
  - Enforced `probe.json` `schema_version >= 2` validation.
  - Added opt-in `--grant-assistant-personal-perms`, non-vivo `--oem-tweaks` warning, and Red-Zone gated opt-in reversible `--debloat-pkgs`.
- **Privacy & release packaging (`sanitize_snapshot.py`, docs):** Added non-Owner user name and Vietnamese banking package redaction in snapshots; aligned OEM tables, AOSP playbook trade-offs, and Cursor/Gemini CLI install guides; added `README.md`, `LICENSE`, and `CHANGELOG.md`.

## 1.1.0 — 2026-12-24

- Fixed Android 16 `dumpsys package` User 0 permission parsing (`Hidden system packages:` boundary), shell-quoting and injection validation, 1-to-1 `rollback.sh` (AppOps + standby buckets + `settings delete`), JSON-aware snapshot redaction, native Windows `run_plan.py`, and `--user 0` scoping on `secure`/`system` settings.

## 1.0.0 — 2026-12-24

- Initial release of `cn-android-optimizer` supporting vivo/iQOO OriginOS, OPPO/OnePlus/realme ColorOS, Xiaomi/Redmi/POCO HyperOS, HONOR MagicOS, and Generic AOSP with stdlib Python scripts and No-PC UI checklists.
