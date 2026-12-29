# OEM Profile: OPPO, OnePlus & realme (ColorOS 14–17 CN)

- **Status:** `beta` (AOSP playbooks verified; verify every OEM-specific write via read-back on the live device)
- **Detection signals:** `brand` in `{oppo, oneplus, realme}` or `ro.build.version.oplusrom` present.

## Chinese labels and scope

Search 设置 for Google 基础服务, 自启动管理, 允许后台活动, 通知与状态栏 and 睡眠待机优化. Check 关于本机 for ColorOS. Treat OxygenOS as a different ROM.

Choose only relevant steps. For phone-only help, skip USB prerequisites and scripts. Keep manual undo notes. Confirm changes on the target build.

## 1. ADB Prerequisites & Quirks

- **Unlock Developer options:** *Settings → About device → Version* (*设置 → 关于本机 → 版本信息*) → tap **Version number** (*版本号*) 7 times.
- **Required extra toggle:** In *Settings → Additional settings / System → Developer options*, enable both (otherwise `pm grant` and `settings put` fail with `SecurityException`):
  1. **USB Debugging**
  2. **Disable permission monitoring**
- **App Market reset trap:** Opening OPPO's built-in Chinese **App Market** and accepting updates/prompts can silently revert background permissions. Warn the user not to use Chinese App Market to update Google/global apps.

## 2. Red-Zone Denylist (Do not uninstall or disable — core system dependencies)

| Package | Why touching it is dangerous |
|---|---|
| `com.oplus.battery` | Core battery & charging/thermal control UI and daemon |
| `com.coloros.safecenter`, `com.oplus.safecenter`, `com.oplus.securitypermission` | Permission controller & Phone Manager framework |
| `com.heytap.mcs` | Core push & system messaging broker |
| `com.finshell.wallet`, `com.oplus.nfc` | Core NFC wallet & car-key framework |
| `com.oplus.ota`, `com.oplus.appdetail` | Official OTA update service and system package installer |
| `com.android.launcher`, `com.oppo.launcher` | Stock ColorOS home screen launcher |

- **Cautionary note on `com.oplus.athena`:** Community guides often uninstall `com.oplus.athena` to stop aggressive RAM killing. Do **not** remove it automatically—it is outside Tier-1 zero-risk policy and can affect memory stability on newer ColorOS 16/17 builds. Prefer standard Doze/AppOps + UI Autostart + Recents Lock first.

## 3. Safe AOSP + Voice/Assistant Checks

- **Breeno vs Google/Gemini:** ColorOS CN defaults voice/assistant hooks to Breeno (`com.heytap.speechassist` / `com.coloros.speechassist`). Use `probe.py` to check `role.ASSISTANT`, `VoiceInteractionService`, `RecognitionService`, and `com.google.android.tts` (`RECORD_AUDIO`) before switching to Google/Gemini.
- **Android Auto:** Newer ColorOS 15/16/17 CN builds increasingly include Android Auto support, while older builds may lack the `SYSTEM` stub. Trust `probe.py`'s `android_auto_capability` check (`SYSTEM` flag on `gearhead`) before promising Android Auto fixes.

## 4. Symptom-specific manual UI Checklist (ColorOS CN)

Present this checklist in the user's language:

1. **Enable Basic Google Services:** *Settings → Users & accounts → Google* → **ON**.
2. **Disable overnight sleep cutoff:** *Settings → Battery → More settings / Power saving* → turn **OFF** **Sleep standby optimization**.
3. **Allow background running for core apps** (note: some ColorOS CN builds enforce a **5-app Auto-launch cap** in UI—prioritize Google Play Services + top 4 messaging/banking apps):
   - *Settings → Apps → App management → [App] → Battery usage* → enable **Allow background activity** and **Allow auto-launch**.
   - Turn **OFF** **Pause app activity if unused**.
   - Lock 3–5 primary apps in **Recents** (tap `⋮` on the app card → **Lock**).
   - *(If using **App Cloner** on `User 999`, mirror these toggles for the cloned apps).*
4. **Default Browser, NFC Wallet, App Market, Keyboard & Font:**
   - Check default apps. Leave the wallet and NFC role unchanged unless explicitly requested.
   - Review 默认打开 for each app store and test both Play link types. Preserve store updates.
   - Keep the secure keyboard for passwords. Review autofill separately with the owner.
   - If bold diacritics or non-CJK text misrender: *Themes / Display → Font* → switch to **Roboto** (or **Noto Sans**).
5. **Ads, Telemetry, GPS & Battery Tweaks:**
   - *Settings → Privacy / Additional settings* → disable **User Experience Program**, **Content recommendations / Personalized ads**, and recommendations inside *File Manager / Themes / Music*.
   - Turn **OFF** **RAM Expansion**, keep refresh rate on **Auto-select**, and enable **Smart charging**. If Google Maps drifts in cities, enable *Google Location Accuracy*.
6. **Banking & Digital-ID Safety Exit:** Unplug USB cable, turn **OFF** **USB Debugging**, restore **Disable permission monitoring** to its previous state, turn **OFF** **Developer Options**, then reboot once.

## 5. Honest Hard Limits (Report Upfront)

- **Autostart cap:** Some ColorOS CN builds enforce a strict 5-app cap in the UI Autostart list; combine UI Autostart for top-5 apps with ADB Doze/AppOps for the remaining core apps.
- **Regional call/network lock & hardware bands:** Certain China-domestic OnePlus/realme units trigger a carrier region lock outside China, and missing physical 5G/4G modem bands cannot be added via ADB.
- **Google AI / Gemini vs Breeno System AI:** Standalone Gemini and Google Maps voice work via `--fix-voice`, whereas screen-off *"Hey Google / Ok Google"* hotword detection, native *Circle to Search*, and built-in ColorOS/Breeno system AI cannot be replaced via non-root ADB.
- **Album Map View:** Built inside `com.coloros.gallery3d` and cannot be stripped separately via ADB; do not uninstall the stock Gallery app (breaks Camera photo review)—deny Camera *Location* permission or use Google Photos instead.
- Verify support on this build and test each requested feature separately. A system package alone does not establish working car projection.
