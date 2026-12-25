# OEM Profile: Xiaomi, Redmi & POCO (HyperOS 1 / 2 / 3 CN)

- **Status:** `beta` (AOSP playbooks verified; Xiaomi requires extra Security Settings ADB toggle)
- **Detection signals:** `brand` in `{xiaomi, redmi, poco}` or `ro.miui.ui.version.name` / `ro.mi.os.version.name` present.

## 1. ADB Prerequisites & Quirks (Extra Security Toggle Required)

- Standard `USB Debugging` alone is not enough on HyperOS/MIUI CN because Xiaomi blocks `pm grant` and `settings put` with `SecurityException`.
- In *Settings → Additional settings → Developer options*, enable both:
  1. **USB debugging**
  2. **USB debugging (Security settings)** — Xiaomi requires signing into a **Mi Account** and inserting an active **SIM card** to toggle this on.
- If the user cannot enable *USB debugging (Security settings)*, `pm grant` / `settings put` will fail with `SecurityException`; fall back cleanly to the manual UI checklist and Doze commands that succeed.

## 2. Honest Hard Limits (Report Immediately Before Starting!)

1. **Android Auto does NOT work via ADB on HyperOS CN:** Xiaomi strips the system-level car-projection stub (`gearhead` is NOT a `SYSTEM` app on HyperOS CN). Installing the Play Store APK alone will only charge/connect Bluetooth without launching Android Auto. **Do not waste time trying ADB fixes for Android Auto on HyperOS CN**—inform the user upfront that only an unlocked-bootloader Global/Xiaomi.eu ROM or a standalone CarPlay/Android Auto AI Box solves it.
2. **No full global system UI:** HyperOS CN ships with Chinese & English only. ADB + **MoreLocale 2** (`pm grant --user 0 jp.co.c_miyabi.morelocales android.permission.CHANGE_CONFIGURATION`) localizes third-party and Google apps into the user's preferred language (e.g. `es-ES`, `pt-BR`, `vi-VN`, `id-ID`, `ru-RU`), while system Settings menus remain English.
3. **Bootloader unlocking is heavily restricted** on HyperOS CN (requires high-level CN Mi Community quota) and breaks banking/digital-ID apps if left unlocked.
4. **CN System AI & hardware 5G bands:** Built-in HyperAI / XiaoAI features (Gallery AI, Notes/Call summary, screen-off wake word) remain Chinese-only, and missing physical 5G/4G bands on domestic Redmi/Xiaomi models cannot be added via ADB. The standalone **Google Gemini app** and **Google Maps voice** work on-device.

## 3. Red-Zone Denylist (Do not uninstall or disable — core system dependencies)

| Package | Why touching it is dangerous |
|---|---|
| `com.xiaomi.xmsf` | Xiaomi Service Framework — removing it breaks push notifications across the device |
| `com.miui.securitycenter`, `com.miui.guardprovider` | Security Center — removing causes bootloops or crashes Permissions/Battery UI |
| `com.miui.powerkeeper` | Battery & refresh-rate controller — removing can break thermal/display/battery stats |
| `com.xiaomi.finddevice`, `com.xiaomi.account` | Find Device / Mi Account — removing risks bootloop on reboot |
| `com.miui.tsmclient` | NFC wallet & card framework |
| `com.miui.home`, `com.mi.android.globallauncher` | Stock HyperOS/MIUI home screen launcher |
| `com.miui.packageinstaller`, `com.lbe.security.miui` | System package installer and runtime permission manager |

## 4. Mandatory Manual UI Checklist (HyperOS CN)

1. **Enable Basic Google Services:** *Settings → Additional settings → Accounts & sync → Basic Google Services* → **ON**, then install Play Store from GetApps.
2. **Fix Delayed Notifications (for Google Play Services + top messaging/banking apps):**
   - Long-press app → *App info*:
     - Enable **Autostart** (*Background autostart*).
     - *Battery saver* → choose **No restrictions**.
     - *Notifications* → enable lock screen, floating, badges, and sound.
   - Open **Recents** → long-press app card → tap **Padlock (Lock)** for 3–5 core chat apps.
   - Open **Security** app → gear icon (Settings) → *Boost speed*:
     - *Clear cache when device is locked* → **Never**.
     - *Turn off mobile data when device is locked* → **Never**.
3. **Reduce System Ads, Telemetry & Store Hijacking:**
   - *Settings → Fingerprints, face data, and screen lock → Authorization & revocation* → revoke **msa** and **System Daemon** (or opt into `--debloat-safe` to uninstall `com.miui.analytics` / `com.miui.daemon` on `--user 0`).
   - Disable *"Receive recommendations"* inside **Security**, **Themes**, **File Manager**, **Music**, and **Downloads**, and turn off *User Experience Program* & *Personalized ad recommendations* in *Settings → Privacy*.
   - Open *App info → GetApps (`com.xiaomi.market` / `com.xiaomi.mipicks`)* → clear **Open by default** and disable auto-update (combine with `--fix-play-links`).
4. **Secure Keyboard, Bold Diacritic Font, Locale & VoLTE:**
   - *Settings → Additional settings → Languages & input → Manage keyboards* → turn **OFF** **Secure keyboard** so password managers (1Password/Bitwarden) and third-party keyboards work in password fields.
   - Fix bold diacritics / non-CJK font glitches (e.g. Facebook): open *Themes → Fonts* → search and apply **Roboto** (or **Noto Sans**).
   - Non-Chinese app locale (optional): install **MoreLocale 2**, run `--grant-morelocale2`, and select the user's BCP-47 locale (e.g. `es-ES`, `pt-BR`, `vi-VN`, `id-ID`, `ru-RU`).
   - VoLTE / VoWiFi: confirm VoLTE is provisioned by the carrier, then dial `*#*#86583#*#*` (VoLTE carrier check off) and `*#*#869434#*#*` (VoWiFi) in the stock Phone app.
5. **Battery & GPS Tweaks:** Disable **Memory extension** (*Additional settings → Memory extension → Off*), enable **Optimized charging**. If Google Maps drifts in cities, enable *Google Location Accuracy*, set Maps to *No restrictions*, and run `--fix-gps`.
6. **Banking & Digital-ID Safety Exit:** Unplug USB cable, turn **OFF** *USB debugging (Security settings)*, *USB debugging*, and *Developer options*, then reboot once.
