# OEM Profile: vivo & iQOO (OriginOS 4 / 5 / 6 CN)

- **Status:** `verified` (tested live on OriginOS 6 / Android 16)
- **Detection signals:** `brand` in `{vivo, iqoo}` or `ro.vivo.os.version` present.

## 1. ADB Prerequisites & Quirks

- Only **USB Debugging** is required in *Settings → System management → Developer options*. OriginOS does **not** have Xiaomi's separate "USB Debugging (Security settings)" toggle.
- **Multi-user trap:** OriginOS commonly runs `User 0` (Owner), `User 666` (XSpace / Private Space), and `User 999` (App Clone). Always pass `--user 0` so ADB never fails on `User 666` or touches private space.
- **Silent write ignore:** Always read back `settings get` after `settings put` to verify persistence.

## 2. Red-Zone Denylist (Do not uninstall or disable — core system dependencies)

| Package | Why touching it is dangerous |
|---|---|
| `com.vivo.pem` | Power Guardian — disabling breaks Google Play Store connectivity, charging/thermal control, or causes boot/OTA instability |
| `com.vivo.abe` | Smart Engine — protected core component; forced removal risks crashes/bootloops |
| `com.iqoo.secure`, `com.iqoo.powersaving` | iManager & permissions/autostart control UI |
| `com.vivo.wallet`, `com.vivo.nfc` | Core NFC card & **digital car key** (e.g. Tesla, BYD, VinFast, BMW) framework |
| `com.vivo.pushservice`, `com.vivo.daemonService`, `com.bbk.updater` | Core push, system daemon, and OTA updater |
| `com.vivo.appfilter`, `com.vivo.permissionmanager` | App startup/permission controller used by system services |
| `com.bbk.launcher2` | Stock home screen launcher — removing leaves the device without a launcher |

## 3. Verified Safe OEM-Specific Keys (Opt-in via `--oem-tweaks`)

| Key | Safe value | Default (rollback) | Effect |
|---|---|---|---|
| `system.hiboard_enabled` | `0` | `1` | Disables left-swipe Jovi Home Chinese news/card feed |
| `system.vivo_keyguard_lunar_switch` | `0` | `1` | Disables Chinese lunar date (UTC+8) on lock screen |
| `system.voicewakeup_aov_config` | `0` | `1` | Stops background Chinese Jovi voice-wakeup listening |
| `system.vivo_jovi_power_wakeup_switch` | `0` | `1` | Stops power-button Chinese Jovi voice trigger |

- **Optional AOD icon whitelist (only if user enables AOD):** `secure.allow_notification_applist_v3` stores semicolon-separated package names (e.g. `com.android.phone;com.android.mms;com.whatsapp;org.telegram.messenger;`). Do not overwrite existing entries; append carefully and verify. Note that some builds reset AOD icons after reboot until toggled in UI.
- **Do NOT edit** raw JSON in `secure.lock_screen_theme_id_os` or undocumented keys like `power_sleep_mode_enabled` / `wifi_power_save` via ADB—guide the user to toggle them in UI instead.

## 4. Mandatory Manual UI Checklist (OriginOS 4 / 5 / 6)

ADB cannot control vivo's proprietary `iManager` background policies. Present this checklist in the user's language:

1. **Disable overnight sleep cutoff:** *Settings → Battery → Background power consumption management / Battery saver* → turn **OFF** **Sleep standby optimization**.
2. **Allow background running for core apps** (*Google Play Services, Google, Gemini, Android Auto, Speech Recognition & Synthesis from Google, WhatsApp, Telegram, Messenger, Gmail, primary banking apps*):
   - *Settings → Apps → App manager → [App] → Battery / Background power consumption* → select **High background power consumption**.
   - *Permissions* → enable **Autostart** and **Associated startup**.
   - Turn **OFF** **Pause app activity if unused**.
   - Open **Recents** → swipe down / tap the padlock to **Lock** the 3–5 most important chat apps.
   - *(If using **App Clone** on `User 999`, mirror these toggles for the cloned apps).*
3. **Password Keyboard & Bold Diacritic Font:**
   - *Settings → System management → Input method* → turn **OFF** **Security Input** so password managers (1Password/Bitwarden) and third-party keyboards work in password fields.
   - If bold diacritics or non-CJK text misrender (e.g. in Facebook or browsers): open *Themes / Display → Font* → search and apply **Roboto** (or **Noto Sans**).
4. **App Store Links, Ads & Privacy:**
   - Open *App info → V-Appstore (`com.bbk.appstore`)* → *Open by default* → clear defaults and disable **Auto-update** so store links open in Google Play Store (combine with `--fix-play-links` or `--debloat-safe` once Play Store is ready).
   - *Settings → Privacy* → disable **User Experience Improvement Program** and **Personalized ads**; turn off recommendations inside *File Manager / Themes*.
5. **Battery & GPS Tweaks:**
   - *Settings → RAM and storage space* → turn **OFF** **Extended RAM**.
   - *Settings → Battery → Battery health & charging* → enable **Optimized charging** (helpful during long wired Android Auto sessions); set *Screen refresh rate* to **Smart switch** (LTPO).
   - If Google Maps drifts in dense cities: enable *Settings → Location → Google Location Accuracy* and run `--fix-gps`.
6. **Confirm Gemini:** Open the **Gemini** app → profile avatar → *Settings → Digital assistants from Google* → select **Gemini**.
7. **Banking & Digital-ID Safety Exit:** Unplug USB cable, turn **OFF** **USB Debugging** and **Developer Options**, then **reboot once**.

## 5. Honest Hard Limits (Report Upfront)

- **Android Auto:** Modern OriginOS 5/6 builds ship `com.google.android.projection.gearhead` as a `SYSTEM` app → works cleanly once `role.ASSISTANT`, Google App permissions, and `com.google.android.tts` (`RECORD_AUDIO`) are fixed.
- **Power button double-press:** Hardcoded to vivo Pay (`mDoublePressOnPowerBehavior=4`). Users do **not** need double-press to pay with Google Wallet—just unlock and tap POS once `role.WALLET` is `com.google.android.gms`. Advise disabling double-press vivo Pay or remapping it to Camera in Settings.
- **CN System AI & hardware limits:** Built-in Jovi/OriginOS AI features (Gallery AI, Notes/Call summary, screen-off wake word), Circle to Search, Google Timeline, global WearOS watches, eSIM, and missing physical 5G/4G bands remain restricted by the CN ROM/hardware—while the standalone **Google Gemini app** and **Google Maps/Android Auto voice** work normally.
