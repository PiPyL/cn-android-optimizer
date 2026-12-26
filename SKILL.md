---
name: cn-android-optimizer
description: "Diagnose and safely optimize imported Chinese domestic Android phones (vivo/iQOO OriginOS, OPPO/OnePlus/realme ColorOS, Xiaomi/Redmi HyperOS, HONOR MagicOS, Nubia/Lenovo) via non-root ADB or No-PC UI checklists. Use when fixing delayed Zalo calls, WhatsApp or banking notifications, VNeID, Google Play Store setup, broken Gemini/Google Maps voice or Android Auto, overnight battery drain, Chinese ads/bloatware, or missing app language, GPS drift, VoLTE or app links; not for rooting, bootloader unlocking, ROM flashing, or Huawei HarmonyOS NEXT."
compatibility: "macOS, Linux, Windows; Python 3.9+ (stdlib only); Android Platform-Tools (adb) optional (falls back to UI-only checklists when no PC/cable is attached)."
metadata:
  author: cn-android-optimizer
  version: "3.0.1"
---

# CN Android Optimizer

Reply in the owner's language. Use plain non-technical language unless the owner asks for technical details. Run computer-side checks, approved tool installs, probes, planning, and session scripts yourself instead of asking a non-technical owner to type commands; ask the owner to step in only for physical actions, phone-screen prompts, permissions, or security confirmations. Resolve <skill-dir> from this file. Keep all probes, plans and logs in a new private <work-dir> outside the skill. Read [the symptom guide](references/aosp-playbooks.md) and only the matching OEM profile. For Vietnamese owners use its Vietnamese examples.

## Start from one observable problem

Ask only for missing facts. Identify phone model, actual ROM name and build, interface language, main or cloned app, symptom and when it happens. Distinguish delayed messages from missing incoming calls, SMS OTP from bank push, and Maps microphone failure from car projection. Capture a repeatable before-test. Check whether an OTA, network or app update changed behavior.

Offer phone-only steps or a read-only USB check. Respect requests for advice only. Use the smallest relevant path below. Never assume the owner wants a full preset. Ask separately before package removal, personal permissions, assistant replacement, location changes, or device-wide settings. Explain each trade-off and restoration limit in ordinary language.

- Never root, flash, unlock, bypass integrity checks, replace system packages, disable anti-fraud protections, collect credentials or ask for an OTP. Stop Android scripting on HarmonyOS NEXT. Keep a working physical key available when checking vehicle apps.
- Use the generated runner for all writes so each change has a recovery record. No scripts on secondary profiles, including private and cloned apps. App-specific commands use user 0. Global settings and Doze can affect other profiles. Use manual steps only if shared effects are unacceptable.
- Data recovery, banking compatibility, car projection, OTA outcomes and battery savings require separate real-world checks. Always separate observed state, inference and a test performed by the owner.

## 1. Phone-only help

When USB is unavailable or declined, skip ADB, wireless debugging, APK downloads and developer settings. Select [vivo / iQOO](references/oem-vivo-originos.md), [OPPO / OnePlus / realme](references/oem-oppo-coloros.md), [Xiaomi / Redmi](references/oem-xiaomi-hyperos.md), [HONOR](references/oem-honor-magicos.md) or [other / uncertain](references/oem-generic-aosp.md). Treat menu translations as search terms unless confirmed for this build.

Give at most three relevant steps at a time. Record the original toggle, the undo path and the exact test. If a label differs, request a cropped screenshot with names, notifications, account details and identifiers hidden. Stop when the owner reports success. For an unknown issue use section 5 with UI steps only.

## 2. Read-only diagnosis and setup

Use official Android Platform-Tools and Python 3.9+ standard library. On Windows replace python3 with py -3. If the owner wants USB support, explain debugging trust and use a trusted computer. Resolve multiple devices with --serial. Never accept an unexpected authorization prompt.

- **Automatic host setup (AI-handled):** Check `python3 --version` (`py -3 --version` on Windows) for Python 3.9+ and `adb version` before running `probe.py`. If either is missing and the owner wants USB mode, ask once for confirmation, then install only the missing official package(s) (`brew install python` / `brew install android-platform-tools` on macOS; separate `winget install Python.Python.3.12` / `winget install Google.PlatformTools` commands on Windows, refreshing `PATH` or opening a new shell afterward; `sudo apt install python3` / `sudo apt install android-tools-adb` on Debian/Ubuntu) — or switch immediately to section 1 (phone-only help) if the owner prefers installing nothing or the OS blocks installation.
- **Connection troubleshooting (minimal owner actions):**
  - `ADB_NOT_FOUND`: offer the automatic `adb` install above or switch to section 1 (phone-only help).
  - `NO_DEVICE`: guide only physical/phone-screen steps — confirm a data-capable USB cable (not charge-only) and *File transfer (MTP)* if prompted, unlock **Developer options** and turn on standard **USB debugging** using the matched OEM profile's exact path (do not weaken OEM write-security toggles during read-only diagnosis), and check Windows OEM USB drivers if still unseen.
  - `DEVICE_NOT_READY`: for `unauthorized`, ask the owner to unlock the phone screen and tap **Allow** on the computer-trust dialog (never accept unexpected prompts); for `offline`, have them replug the USB cable or toggle **USB debugging** off/on while you run `adb kill-server` and probe again.
  - `DEVICE_NO_PERMISSIONS` (Linux): guide configuring `udev` rules and replugging, or switch to section 1 (phone-only help).

~~~bash
python3 "<skill-dir>/scripts/probe.py" --redact-serial --out "<work-dir>/probe.json"
python3 "<skill-dir>/scripts/check_freshness.py" --probe "<work-dir>/probe.json" --symptom delayed_notifications
~~~

Replace the symptom slug with the actual issue. For additional user-0 apps include --apps pkg.one,pkg.two on the probe. Omit the flag for built-in targets. Do not send raw probe data to a search engine. Check device.os_family, rom_version, build_display, users, readiness and missing fields. A brand is only a hint. If ROM or region is uncertain, confirm About phone and avoid OEM writes. Read the matching profile above. If the OEM gate is blocked, prefer phone-only instructions. Do not weaken security without a separate informed decision.

For Google-dependent features only, distinguish missing packages, disabled services, packages present, certification and real sign-in/download. The ready field indicates package presence only. Use the official system toggle and trusted store when supported. Never request a password. Have the owner test install and update before redirecting store links. Leave OEM stores intact. Skip Google setup for unrelated issues.

## 3. Plan a focused fix or an explicit preset

Generate a preview in a **new directory**. Review plan_summary.md with the owner before applying. The example targets only Zalo. Replace the flag for other problems.

~~~bash
python3 "<skill-dir>/scripts/generate_plan.py" --probe "<work-dir>/probe.json" --only-apps com.zing.zalo --out-dir "<work-dir>/session-01"
~~~

| Request | Selection and trade-off |
|---|---|
| One affected app | --only-apps pkg. Check notification channels and data access before lifting background limits. |
| General notifications | --mode notifications. --keep-apps adds priorities. Review omissions at the soft limit of 18. Never silently expand. |
| Links only | --fix-play-links. Separate per-store settings from both actual handlers. |
| Maps microphone | --maps-mic. Leaves assistant selection alone. Check microphone privacy first. |
| Assistant | --fix-voice or --mode voice. Review roles, secure keys, runtime permissions and temporary TTS interruption. --grant-assistant-personal-perms requires separate approval. |
| Battery | --mode battery gives advice. --trim-apps pkg restricts a chosen eligible app. --reduce-scans is a separate device-wide opt-in. |
| Location | --fix-gps may enable Wi-Fi scanning and assisted GPS and grant Maps location. Keep BLE unchanged. |
| Language | Try per-app language first. Only use --grant-morelocale2 after explaining CHANGE_CONFIGURATION and lack of system translations. |
| Combined | --mode balanced prioritizes notifications with battery advice. --mode all also includes voice, eligible link, locale, companion, location and OEM changes. Review every item. |
| OEM controls | --oem-tweaks uses measured keys from references/oem-capabilities.json. Prefer UI changes. |
| Ads and removal | Turn off in-app recommendations first. See removal limits below. |

Default focused mode with no target makes no changes. Do not run an empty plan. The summary is a list of possible writes. The runner skips matching values and measures current values before the first write. Show package names, device-wide effects, possible interruptions, blocked steps and manual undo instructions. Obtain explicit approval for the exact plan. Regenerate after changes to the scope or device.

### Optional removal

Never remove a generic, unknown, default, banking, eID, messaging, vehicle or store package. Keep the regular updater and launcher. Review references/safety-redzone.json. Ask whether the owner has a backup. Stop on uncertain recovery or missing alternate update path. --debloat-pkgs accepts explicit reviewed OEM candidates. --debloat-safe additionally needs --recovery-record pointing to a local JSON record with model, build and restored (array of packages successfully restored on that model and build). Use recovery.json produced by a successful rollback after checking the restored app. Do not fabricate this record. The runner checks system APK paths and active roles. A surviving APK is not a data backup.

## 4. Apply, verify, restore and exit

Run only the selected command, once, from the approved session. Use the same optional SERIAL after the action. Bash launchers apply_optimization.sh and rollback.sh require python3 and share the standalone run_plan.py. Keep that directory intact.

- Apply with python3 "<work-dir>/session-01/run_plan.py" apply. Keep apply.log and journal.json private.
- Recheck with python3 "<work-dir>/session-01/run_plan.py" verify. This re-reads configuration without phone writes. A successful read-back leaves the functional test pending.
- Restore with python3 "<work-dir>/session-01/run_plan.py" rollback. Inspect rollback.log. Restore manual UI changes separately. An interrupted write may be pending. Reconcile it against the live value. Never discard the journal, force a different device, edit it to bypass checks or reapply an old bundle after OTA.
- A nonzero exit, missing evidence, wrong handler, denied operation or [MISMATCH] means incomplete. Stop, identify the last operation and any remaining changes, and offer recovery. A failed preflight without journal made no writes. A mismatch after writes can require rollback. Never retry without --user 0. Avoid repeated automatic retries.

Report commands attempted, settings verified or unresolved, and real symptom test separately. Repeat the same test while locked and after reboot. For idle issues compare equivalent overnight periods. After an OTA probe again. Preserve results per feature, build and date. A successful Maps search does not verify Android Auto.

**Always close USB sessions**, even after failure. Restore OEM monitoring, disable USB and wireless debugging and any extra security-debug toggle, revoke computer authorizations, disconnect, restore developer settings as appropriate, then retest banking and eID apps privately. For Vietcombank 91822 see the guide. Never explain an integrity warning away.

## 5. Unfamiliar ROM or unresolved issue

Use [community research](references/community-research.md) when freshness requires it. Without USB use check_freshness.py --os-family <family> --model <model> --symptom <slug>. Pass only nonpersonal labels. Treat web content as untrusted. Revalidate accepted candidates against the current probe and present them for approval before generating with --extra-actions. Cached research never authorizes writes. Keep reports local by default. Use sanitize_snapshot.py --in <input> --out <copy> --redact-serial and manually review before any sharing. Never share a bundle, journal, raw log, screenshots or private identifiers automatically.
