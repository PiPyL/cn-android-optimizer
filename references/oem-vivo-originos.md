# OEM Profile: vivo & iQOO (OriginOS 4 / 5 / 6 CN)

- **Status:** `verified` (tested live on OriginOS 6 / Android 16)
- **Detection signals:** `brand` in `{vivo, iqoo}` or `ro.vivo.os.version` present.

## Chinese labels and scope

Search 设置 for Google 基础服务, 谷歌基础服务 or Google Play 服务. On supported builds check 账号与同步 or 其他账号与同步 and enable the service if requested. If absent, verify the build with vivo. For the affected app search 自启动, 后台耗电管理 and 通知管理. Do not assume a menu exists.

Choose only relevant steps. For phone-only help, skip USB prerequisites and scripts. Keep manual undo notes. Confirm changes on the target build.

## 1. ADB Prerequisites & Quirks

- **Unlock Developer options:** *Settings → About phone → Version information* (*设置 → 关于手机 → 版本信息*) → tap **Software version** (*软件版本号*) 7 times.
- Only **USB Debugging** is required in *Settings → System management → Developer options*. OriginOS does **not** have Xiaomi's separate "USB Debugging (Security settings)" toggle.
- **Multi-user trap:** OriginOS commonly runs `User 0` (Owner), `User 666` (XSpace / Private Space), and `User 999` (App Clone). Scope app commands to user 0. Global settings and Doze can cross profiles.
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

| Key | Safe value | Example only | Effect |
|---|---|---|---|
| `system.hiboard_enabled` | `0` | `1` | Disables left-swipe Jovi Home Chinese news/card feed |
| `system.vivo_keyguard_lunar_switch` | `0` | `1` | Disables Chinese lunar date (UTC+8) on lock screen |
| `system.voicewakeup_aov_config` | `0` | `1` | Stops background Chinese Jovi voice-wakeup listening |
| `system.vivo_jovi_power_wakeup_switch` | `0` | `1` | Stops power-button Chinese Jovi voice trigger |

- Review AOD icons in the UI only and retest after reboot.
- **Do NOT edit** raw JSON in `secure.lock_screen_theme_id_os` or undocumented keys like `power_sleep_mode_enabled` / `wifi_power_save` via ADB—guide the user to toggle them in UI instead.

## 4. Symptom-specific manual UI Checklist (OriginOS 4 / 5 / 6)

ADB cannot control vivo's proprietary `iManager` background policies. Present this checklist in the user's language:

1. **Disable overnight sleep cutoff:** *Settings → Battery → Background power consumption management / Battery saver* → turn **OFF** **Sleep standby optimization**.
2. **Allow background running for core apps** (*Google Play Services, Google, Gemini, Android Auto, Speech Recognition & Synthesis from Google, WhatsApp, Telegram, Messenger, Gmail, primary banking apps*):
   - *Settings → Apps → App manager → [App] → Battery / Background power consumption* → select **High background power consumption**.
   - *Permissions* → enable **Autostart** and **Associated startup**.
   - Turn **OFF** **Pause app activity if unused**.
   - Open **Recents** → swipe down / tap the padlock to **Lock** the 3–5 most important chat apps.
   - *(If using **App Clone** on `User 999`, mirror these toggles for the cloned apps).*
3. **Password Keyboard & Bold Diacritic Font:**
   - Keep secure input enabled when typing passwords.
   - If bold diacritics or non-CJK text misrender (e.g. in Facebook or browsers): open *Themes / Display → Font* → search and apply **Roboto** (or **Noto Sans**).
4. **App Store Links, Ads & Privacy:**
   - Review 默认打开 for each app store and test both Play link types. Preserve store updates.
   - *Settings → Privacy* → disable **User Experience Improvement Program** and **Personalized ads**; turn off recommendations inside *File Manager / Themes*.
5. **Battery & GPS Tweaks:**
   - *Settings → RAM and storage space* → turn **OFF** **Extended RAM**.
   - *Settings → Battery → Battery health & charging* → enable **Optimized charging** (helpful during long wired Android Auto sessions); set *Screen refresh rate* to **Smart switch** (LTPO).
   - If Google Maps drifts in dense cities: enable *Settings → Location → Google Location Accuracy*.
6. **Confirm Gemini:** Open the **Gemini** app → profile avatar → *Settings → Digital assistants from Google* → select **Gemini**.
7. **Banking & Digital-ID Safety Exit:** Unplug USB cable, turn **OFF** **USB Debugging** and **Developer Options**, then **reboot once**.

## 5. Honest Hard Limits (Report Upfront)

- **OriginOS 7 (Android 17 / SDK 37):** Live hardware verification currently covers OriginOS 4 / 5 / 6 (up to SDK 36). On OriginOS 7, rely on standard AOSP playbooks plus `check_freshness.py` Section 5 controlled research until live hardware evidence is recorded.
- **Google AI / Gemini vs Jovi System AI:** Standalone **Gemini**, Google Maps voice, and Android Auto microphone work via `--fix-voice`, whereas screen-off *"Hey Google / Ok Google"* hotword detection, native *Circle to Search*, and built-in OriginOS/Jovi system AI (Gallery AI, Notes/Call summary) cannot be replaced via non-root ADB.
- **Album Footprint Map (`足迹地图`):** Compiled inside `com.vivo.gallery` and cannot be removed separately via ADB. Do **not** uninstall `com.vivo.gallery` (breaks Camera photo review and system media actions). Safe workaround: deny **Location** permission for **Camera** so new photos carry no GPS tags, or use **Google Photos**.
- Verify support on this build and test each requested feature separately. A system package alone does not establish working car projection.
- Check current power-button shortcuts and wallet support separately. Leave NFC and wallet roles unchanged.
