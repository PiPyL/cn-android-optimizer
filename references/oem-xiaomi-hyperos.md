# OEM Profile: Xiaomi, Redmi & POCO (HyperOS 1 / 2 / 3 CN)

- **Status:** `beta` (AOSP playbooks verified; Xiaomi requires extra Security Settings ADB toggle)
- **Detection signals:** `brand` in `{xiaomi, redmi, poco}` or `ro.miui.ui.version.name` / `ro.mi.os.version.name` present.

## Chinese labels and scope

Search 设置 for 谷歌基础服务, 账号与同步, 后台自启动, 省电策略, 无限制 and 通知与状态栏. Check 关于手机 or 我的设备 to distinguish MIUI from HyperOS.

Choose only relevant steps. For phone-only help, skip USB prerequisites and scripts. Keep manual undo notes. Confirm changes on the target build.

## 1. ADB Prerequisites & Quirks (Extra Security Toggle Required)

- **Unlock Developer options:** *Settings → My device → Detailed info and specs* (*设置 → 我的设备 → 全部参数与信息*) → tap **OS version** (*OS 版本* / *MIUI version*) 7 times.
- Standard `USB Debugging` alone is not enough on HyperOS/MIUI CN because Xiaomi blocks `pm grant` and `settings put` with `SecurityException`.
- In *Settings → Additional settings → Developer options*, enable both:
  1. **USB debugging**
  2. **USB debugging (Security settings)** — Xiaomi requires signing into a **Mi Account** and inserting an active **SIM card** to toggle this on.
- If the user cannot enable *USB debugging (Security settings)*, `pm grant` / `settings put` will fail with `SecurityException`; fall back cleanly to the manual UI checklist and Doze commands that succeed.

## 2. Honest Hard Limits (Report Immediately Before Starting!)

1. **Android Auto does NOT work via ADB on HyperOS CN:** Xiaomi strips the system-level car-projection stub (`gearhead` is NOT a `SYSTEM` app on HyperOS CN). Installing the Play Store APK alone will only charge/connect Bluetooth without launching Android Auto. **Do not waste time trying ADB fixes for Android Auto on HyperOS CN**—inform the user upfront that only an unlocked-bootloader Global/Xiaomi.eu ROM or a standalone CarPlay/Android Auto AI Box solves it.
2. **No full global system UI:** HyperOS CN ships with Chinese & English only. ADB + **MoreLocale 2** (`pm grant --user 0 jp.co.c_miyabi.morelocales android.permission.CHANGE_CONFIGURATION`) localizes third-party and Google apps into the user's preferred language (e.g. `es-ES`, `pt-BR`, `vi-VN`, `id-ID`, `ru-RU`), while system Settings menus remain English.
3. **Bootloader unlocking is heavily restricted** on HyperOS CN (requires high-level CN Mi Community quota) and breaks banking/digital-ID apps if left unlocked.
4. **CN System AI & hardware 5G bands:** Built-in HyperAI / XiaoAI features (Gallery AI, Notes/Call summary, screen-off *"Hey Google"* wake word, native *Circle to Search*) remain Chinese-only, and missing physical 5G/4G bands on domestic Redmi/Xiaomi models cannot be added via ADB. The standalone **Google Gemini app** and **Google Maps voice** work on-device.
5. **HyperOS 3 hardware verification & Album Footprint Map:** `knowledge-index.json` tracks live-verified coverage through HyperOS 2 (SDK 35); HyperOS 3 (Android 16 / SDK 36) runs standard AOSP checks plus Section 5 (`check_freshness.py`) controlled research until live hardware evidence is recorded. The Gallery map tab is compiled inside `com.miui.gallery` and cannot be stripped separately via ADB; do **not** uninstall `com.miui.gallery` (breaks Camera review)—instead deny Camera *Location* permission to stop new geotags or use Google Photos.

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

## 4. Symptom-specific manual UI Checklist (HyperOS CN)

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
   - **Do NOT uninstall `com.miui.analytics`, `com.miui.msa.global`, or `com.miui.systemAdSolution` via ADB:** removing them can trap dependent system daemons in retry/wakelock loops that keep the CPU from entering deep sleep. Instead, revoke `msa` under *Settings → Passwords & security → Authorization & revocation* (*设置 → 密码与安全 → 授权与撤销*) and turn off *"Receive recommendations"* inside **Security**, **Themes**, **File Manager**, **Music**, and **Downloads**, plus *User Experience Program* & *Personalized ad recommendations* in *Settings → Privacy*.
   - Review 默认打开 for each app store and test both Play link types. Preserve store updates.
4. **Keyboard, font, Gallery locale and defaults**
   - Keep the secure keyboard for passwords. Review autofill separately with the owner.
   - Fix bold diacritics / non-CJK font glitches (e.g. Facebook): open *Themes → Fonts* → search and apply **Roboto** (or **Noto Sans**).
   - **Gallery showing Arabic / reversed RTL text (HyperOS 3 / Xiaomi 17 series):** check per-app language for Gallery and revert third-party locale tools (MoreLocale 2 / SetEdit) if active, then open *Settings → Apps → Manage apps → Gallery* → tap **Uninstall updates**, then **Clear cache / Clear data** (keep backups first; physical DCIM photos remain), reboot, and apply the latest HyperOS OTA. Do not sideload unofficial modified Gallery APKs.
   - Try the per-app language menu first. A phone-only checklist does not grant configuration permissions.
   - Confirm VoLTE and VoWiFi support with the carrier. Do not dial engineering codes.
5. **Battery & GPS Tweaks:** Disable **Memory extension** (*Additional settings → Memory extension → Off*), enable **Optimized charging**. If Google Maps drifts in cities, enable *Google Location Accuracy*, set Maps to *No restrictions*.
6. **Banking & Digital-ID Safety Exit:** Unplug USB cable, turn **OFF** *USB debugging (Security settings)*, *USB debugging*, and *Developer options*, then reboot once.
