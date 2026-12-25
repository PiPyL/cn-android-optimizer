# OEM Profile: OPPO, OnePlus & realme (ColorOS 14–17 CN)

- **Status:** `beta` (AOSP playbooks verified; verify every OEM-specific write via read-back on the live device)
- **Detection signals:** `brand` in `{oppo, oneplus, realme}` or `ro.build.version.oplusrom` present.

## 1. ADB Prerequisites & Quirks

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

## 4. Mandatory Manual UI Checklist (ColorOS CN)

Present this checklist in the user's language:

1. **Enable Basic Google Services:** *Settings → Users & accounts → Google* → **ON**.
2. **Disable overnight sleep cutoff:** *Settings → Battery → More settings / Power saving* → turn **OFF** **Sleep standby optimization**.
3. **Allow background running for core apps** (note: some ColorOS CN builds enforce a **5-app Auto-launch cap** in UI—prioritize Google Play Services + top 4 messaging/banking apps):
   - *Settings → Apps → App management → [App] → Battery usage* → enable **Allow background activity** and **Allow auto-launch**.
   - Turn **OFF** **Pause app activity if unused**.
   - Lock 3–5 primary apps in **Recents** (tap `⋮` on the app card → **Lock**).
   - *(If using **App Cloner** on `User 999`, mirror these toggles for the cloned apps).*
4. **Default Browser, NFC Wallet, App Market, Keyboard & Font:**
   - *Settings → Apps → Default apps* → choose Chrome/Firefox/Brave; *Connection & sharing → NFC → Contactless payment* → select **Google Wallet**.
   - Open *App info → App Market (`com.heytap.market` / `com.oppo.market`)* → clear **Open by default** and disable **Auto-update** (combine with `--fix-play-links`).
   - *Settings → Additional settings / System → Keyboard & input method* → turn **OFF** **Secure keyboard** so password managers (1Password/Bitwarden) and third-party keyboards (Gboard) work in password fields.
   - If bold diacritics or non-CJK text misrender: *Themes / Display → Font* → switch to **Roboto** (or **Noto Sans**).
5. **Ads, Telemetry, GPS & Battery Tweaks:**
   - *Settings → Privacy / Additional settings* → disable **User Experience Program**, **Content recommendations / Personalized ads**, and recommendations inside *File Manager / Themes / Music*.
   - Turn **OFF** **RAM Expansion**, keep refresh rate on **Auto-select**, and enable **Smart charging**. If Google Maps drifts in cities, enable *Google Location Accuracy* and run `--fix-gps`.
6. **Banking & Digital-ID Safety Exit:** Unplug USB cable, turn **OFF** **USB Debugging**, restore **Disable permission monitoring** to default if banking apps require it, turn **OFF** **Developer Options**, then reboot once.

## 5. Honest Hard Limits (Report Upfront)

- **Autostart cap:** Some ColorOS CN builds enforce a strict 5-app cap in the UI Autostart list; combine UI Autostart for top-5 apps with ADB Doze/AppOps for the remaining core apps.
- **Regional call/network lock & hardware bands:** Certain China-domestic OnePlus/realme units trigger a carrier region lock outside China, and missing physical 5G/4G modem bands cannot be added via ADB.
- **CN System AI limits:** Built-in Breeno AI (Gallery AI, Notes/Call summary, screen-off wake word), Circle to Search, Google Timeline, global WearOS watches, and eSIM remain limited on CN ROMs, while the standalone **Google Gemini app** and **Google Maps/Android Auto voice** work normally.
