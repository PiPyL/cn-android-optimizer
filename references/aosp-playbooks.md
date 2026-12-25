# Universal AOSP Playbooks (CN Android Phones)

These playbooks use standard Android shell commands (`--user 0`) that work across Android 12–17 regardless of OEM. Always run `scripts/probe.py` first so commands target real installed packages and services.

## Playbook A — Delayed Notifications & FCM Health

Chinese ROMs suppress Google Firebase Cloud Messaging (FCM) via layered gates: Android Doze, Standby Buckets, AppOps, and OEM power managers.

1. **Keep the Doze whitelist lean (`<= 18` apps):**
   - Always include `com.google.android.gms` and `com.google.android.gsf` (the master FCM pipeline), prioritized ahead of banking & payment apps (`banking_and_payments`) and messaging/work apps (`messaging_core`). For regional banks or national digital-ID apps outside the built-in catalog, pass `--keep-apps <pkg1,pkg2>`.
   - Keep installed smartwatch & digital car-key companions (`wearables_and_car_companions`: Garmin, Amazfit/Zepp, Galaxy Wearable, Mi Fitness, Huawei Health, COROS, OHealth, VinFast, Tesla, BYD) protected from battery trimming so BLE sync and keyless unlock stay responsive.
   - Avoid whitelisting browsers, maps, ride-hailing, social feeds, or rarely opened apps—they wake the radio and drain standby battery.
2. **Standard AOSP commands (`--user 0`):**
   ```bash
   adb shell dumpsys deviceidle whitelist +<pkg>
   adb shell appops set --user 0 <pkg> RUN_IN_BACKGROUND allow
   adb shell appops set --user 0 <pkg> RUN_ANY_IN_BACKGROUND allow
   adb shell appops set --user 0 <pkg> WAKE_LOCK allow
   adb shell am set-standby-bucket --user 0 <pkg> active
   ```
3. **FCM live diagnostics (zero-risk, on-device):** Dial `*#*#426#*#*` in the stock Phone app to open **FCM Diagnostics** and verify `CONNECTED` status and heartbeat intervals.
4. **Multi-user / Cloned apps (`User 999`):** Cloned apps have separate power policies. Remind the user to mirror Autostart and High background power settings in the OEM UI for cloned messaging apps.

## Playbook B — Gemini / Google Voice & Android Auto

1. **Check Android Auto capability BEFORE promising a fix:**
   - Inspect `dumpsys package com.google.android.projection.gearhead` for `pkgFlags=[ ... SYSTEM ... ]`.
   - `SYSTEM` present → ROM includes the native car-projection stub (e.g. modern OriginOS, newer ColorOS) and ADB voice/permission fixes work well.
   - Not `SYSTEM` (user-installed APK only, e.g. Xiaomi HyperOS CN) → inform the user upfront that ADB cannot inject missing system car-projection stubs.
2. **Discover real voice services dynamically (never hardcode blindly):**
   - Query `cmd package query-services -a android.service.voice.VoiceInteractionService` (expect `com.google.android.googlequicksearchbox/com.google.android.voiceinteraction.GsaVoiceInteractionService`).
   - Query `cmd package query-services -a android.speech.RecognitionService`.
   - **Critical Android 14–16 lesson:** Speech recognition for Google Maps and Android Auto is handled by **Speech Recognition & Synthesis from Google (`com.google.android.tts` / `GoogleTTSRecognitionService`)**, not only `googlequicksearchbox`. When `com.google.android.tts` lacks `RECORD_AUDIO`, Maps fails immediately with `SodaSpeechRecognizer: MICROPHONE_UNAVAILABLE (102)`.
3. **Apply voice fix in the exact safe order:**
   - Grant minimal core runtime permissions on `--user 0` (applied in `--mode voice` and `--mode balanced`):
     - `com.google.android.googlequicksearchbox`: `RECORD_AUDIO`, `BLUETOOTH_CONNECT`, `POST_NOTIFICATIONS`.
     - `com.google.android.tts`: `RECORD_AUDIO`, `POST_NOTIFICATIONS`.
     - `com.google.android.apps.maps`: `RECORD_AUDIO`, `BLUETOOTH_CONNECT`.
   - Optional privacy/car grants (only when the user explicitly opts in):
     - `--grant-assistant-personal-perms`: grants `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `READ_CONTACTS`, `CALL_PHONE`, `READ_PHONE_STATE` to `com.google.android.googlequicksearchbox`.
     - `--mode all`: grants `ACCESS_BACKGROUND_LOCATION` to Maps/Waze and `BLUETOOTH_CONNECT` to wearable & car companion apps.
   - Restart `com.google.android.tts` (`am force-stop --user 0 com.google.android.tts`) **BEFORE** setting `secure.voice_recognition_service`—stopping the active recognition service *after* setting it causes Android's `RecognitionManagerService` to automatically fall back to the OEM assistant!
   - Assign `cmd role add-role-holder --user 0 android.app.role.ASSISTANT com.google.android.googlequicksearchbox` and set `secure.assistant`, `secure.voice_interaction_service`, and `secure.voice_recognition_service`.
   - Verify with `dumpsys voiceinteraction` (must show active `GsaVoiceInteractionService`, not `(No active implementation)`).

## Playbook C — Data-Driven Battery Optimization

Never guess battery culprits—inspect `dumpsys batterystats --charged` (screen-off `wakelock`, `gnss`, `mobile_radio`, and per-UID estimated mAh).

1. **Stop 24/7 radio scanning (reduces indoor Wi-Fi location precision slightly and may delay Nearby/BLE discovery, without breaking GPS navigation or paired Bluetooth devices):**
   ```bash
   adb shell settings put global wifi_scan_always_enabled 0
   adb shell settings put global ble_scan_always_enabled 0
   ```
   - *GPS trade-off:* If the user reports Google Maps GPS drift or inaccurate urban/indoor positioning, pass `--fix-gps` to `generate_plan.py`—this keeps `wifi_scan_always_enabled=1`, enables `assisted_gps_enabled=1`, grants Maps `ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION`, and keeps Maps out of battery trimming.
2. **Trim non-urgent / heavy GPS apps out of Doze whitelist:**
   - Maps (Google Maps, Waze, regional navigation apps) and ride-hailing (Uber, Lyft, Bolt, Grab, DiDi, etc.) use foreground services while active; keeping them in Doze whitelist causes background GNSS/signal-collector wakeups when idle (pass `--fix-gps` if the user wants Maps kept out of battery trim).
   - Browsers (Chrome, Firefox, Brave, Edge, etc.), social feeds, shopping apps, and `Google Wallet` (NFC HCE runs via `gms`) do not need Doze exemption.
   - Review `battery_advisories` in `plan_summary.md` (derived directly from `dumpsys batterystats` `top_apps >= 25 mAh` on the user's device) before trimming any unknown third-party app.
3. **Set safe standby buckets for heavy background apps:**
   - `rare` (`40`) for rarely opened car maps, shopping, short-video, and social apps.
   - `frequent` (`30`) for daily social/browser/camera-viewer apps. Android automatically promotes any app back to `active` the instant the user opens it.
4. **Flag high background sync apps to the user:** If `com.google.android.gm` (Gmail) shows disproportionate background mAh, advise trimming synced labels/accounts in Gmail settings rather than breaking email notifications.

## Playbook D — Global Daily-Driver Fixes (GPS, Play Links, Fonts, Locale, Sideloading, VoLTE/5G, Privacy)

- **Google Maps GPS drift / slow lock (`--fix-gps`):** CN ROMs default network location helpers toward domestic Chinese providers and kill Maps/GMS in the background. Check `location` in `probe.json`, run `--fix-gps` when needed, then confirm in UI: *Settings → Location → Google Location Accuracy* **ON**, set **Google Play Services** & **Google Maps** battery to **Unrestricted**, and test satellite lock outdoors.
- **Chinese App Store hijacking links (`--fix-play-links`):** Run `--fix-play-links` (`pm set-app-links-allowed --user 0 --package <oem_store> false` + `--package com.android.vending true` + `pm verify-app-links --re-verify com.android.vending`), then in UI open the CN App Store's *App info → Open by default* to clear defaults and turn OFF its *Auto-update* so `market://` links open in Google Play Store.
- **Bold diacritics & non-CJK font glitch (Facebook / browsers):** Chinese system fonts (MiSans, vivo Sans, OPPO Sans) often misrender bold Latin diacritics (e.g. Vietnamese, Central/Eastern European) or non-CJK scripts. Switch the system font in *Themes / Display → Font* to **Roboto** (or **Noto Sans**).
- **Missing non-Chinese UI language (HyperOS CN, ZUI, MyOS):** Install **MoreLocale 2**, then run `--grant-morelocale2` (`pm grant --user 0 jp.co.c_miyabi.morelocales android.permission.CHANGE_CONFIGURATION`) and select the user's BCP-47 locale (e.g. `es-ES`, `pt-BR`, `vi-VN`, `id-ID`, `ru-RU`, `ar-SA`) to localize third-party & Google apps (system Settings menus remain English).
- **Chinese APK scan pop-ups & Android 13–16 Restricted Settings:** Keep Google Play Protect enabled; if the OEM security scanner blocks a trusted APK (e.g. Shizuku or a password manager), toggle its local pre-install check in OEM Security settings. For Accessibility / Notification access blocked on sideloaded apps, open *App info → `⋮` (top right) → Allow restricted settings*.
- **VoLTE & 5G (Software vs Hardware Bands):**
  - *Software-fixable:* First confirm VoLTE / VoWiFi is provisioned by the mobile carrier (some carriers require an account/SMS toggle—for example in Vietnam: Viettel `HDCALL` → `191`, VinaPhone `VOLTE` → `888`, MobiFone `DK VOLTE` → `999`; check local carrier rules elsewhere). On Xiaomi/Redmi/POCO HyperOS, dial `*#*#86583#*#*` (disable VoLTE carrier check) and `*#*#869434#*#*` (VoWiFi). On locked IMS builds, **Shizuku + Pixel IMS** can enable IMS toggles when modem firmware supports it.
  - *Hardware limit:* Missing physical 5G/4G modem bands (such as Europe's 4G B20, North America's B12/B13/B17/B71 or carrier IMEI whitelists, or 5G n77/n78 on certain domestic CN models) cannot be unlocked via ADB.
- **Telemetry & System Ads:** Turn off *User Experience Improvement Program*, *Diagnostic data*, and *Personalized ads* in OEM Privacy settings, and disable *"Recommendations"* inside stock File Manager, Themes, Music, and Security apps. Opt into `--debloat-safe` (reversible `--user 0`) only when the user wants Tier-1 Chinese bloat/ad packages removed.
- **NFC Wallet & Browser:** Check `cmd role get-role-holders --user 0 android.app.role.WALLET` and `android.app.role.BROWSER`. Keep OEM wallet packages intact because they host NFC card/car-key frameworks.

## Playbook E — Banking & Digital-ID Safety Exit

Always instruct the user after execution:
1. Unplug the USB cable.
2. Disable **USB Debugging** and **Developer Options** completely (banking apps, payment wallets, and national digital-ID apps such as Singpass, VNeID, DigiLocker, or EU/national eID check these flags and may block login or NFC eKYC).
3. Reboot once after major permission/assistant changes, then open any force-stopped (`stopped=true`) banking or digital-ID apps once to re-register push channels.
