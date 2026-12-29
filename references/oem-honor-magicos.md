# OEM Profile: HONOR (MagicOS 8 / 9 / 10 CN)

- **Status:** `beta` (AOSP playbooks verified; verify OEM behavior with live read-back)
- **Detection signals:** `brand` == `honor` or `ro.build.version.magic` present.

## Chinese labels and scope

On supported models follow [HONOR Google Play](https://www.honor.com/cn/support/content/zh-cn15863552/) at 设置 → 用户和账户 → Google Play 服务. For [App launch](https://www.honor.com/cn/support/content/zh-cn00685514/) open 设置 → 应用 → 应用启动管理. Select only the affected app, disable automatic management, then review 允许自启动, 允许关联启动 and 允许后台活动.

Choose only relevant steps. For phone-only help, skip USB prerequisites and scripts. Keep manual undo notes. Confirm changes on the target build.

## 1. ADB Prerequisites & Quirks

- Enable Developer Options (*Settings → About phone* / *设置 → 关于手机* → tap **Build number** / *版本号* 7 times), then enable **USB debugging** (*Settings → System & updates → Developer options* / *设置 → 系统和更新 → 开发人员选项*).
- Also enable **Allow ADB debugging in charging only mode** if the connection drops when switching USB mode.
- MagicOS CN includes a native **Google Play Services** toggle in Settings, making GMS setup cleaner than older Huawei phones.

## 2. Red-Zone Denylist (Do not uninstall or disable — core system dependencies)

| Package | Why touching it is dangerous |
|---|---|
| `com.hihonor.iaware`, `com.huawei.powergenie` | Core power & task scheduling engine; disabling risks broken battery stats or system instability |
| `com.hihonor.systemmanager` | System Manager — controls App Launch, permissions, and security UI |
| `com.hihonor.wallet` | Core NFC wallet & card framework |
| `com.hihonor.pushagent` | System push broker |
| `com.hihonor.android.hwouc` | Official OTA updater |
| `com.hihonor.android.launcher`, `com.huawei.android.launcher`, `com.hihonor.securityserver` | Stock MagicOS launcher and core security service |

## 3. Android Auto, Voice & Locale Capability Check

- **Android Auto:** Support varies by MagicOS CN model and update version. Always check `probe.py`'s `android_auto_capability` (`gearhead` `SYSTEM` flag) first:
  - Check actual phone and vehicle compatibility, then use the voice and car section of the symptom guide.
  - If `gearhead` is user-only or missing → inform the user honestly that car projection may not initialize on that CN build without a Global ROM or AI Box.
- **YOYO vs Google/Gemini:** MagicOS CN defaults voice/assistant actions to YOYO. Read back `role.ASSISTANT`, `secure.assistant`, and `secure.voice_recognition_service` after writing to verify MagicOS did not revert them.
- **Non-Chinese System Languages:** Many MagicOS CN builds include broad international language packs; if a model only offers English/Chinese, offer the **MoreLocale 2** (`CHANGE_CONFIGURATION`) workaround from `references/aosp-playbooks.md`.

## 4. Symptom-specific manual UI Checklist (MagicOS CN)

Present this checklist in the user's language:

1. **Enable Google Services:** *Settings → Users & accounts → Google Play Services* → **ON**, then install Play Store from HONOR App Market.
2. **Fix Delayed Notifications (The 3-Toggle App Launch Rule):**
   - Go to *Settings → Apps → App launch*.
   - For **Google Play Services**, **Google**, **Gemini**, **WhatsApp, Telegram, Messenger, Gmail, and primary banking apps**:
     - Turn **OFF** *Manage automatically*.
     - Turn **ON** all three manual toggles: **Auto-launch**, **Secondary launch**, and **Run in background**.
   - Go to *Settings → Battery → More battery settings* → enable **Stay connected when device sleeps**.
   - Lock 3–5 core chat apps in **Recents** (swipe down on the app card to show the lock icon).
3. **Keyboard, font and defaults**
   - Check default apps. Leave the wallet and NFC role unchanged unless explicitly requested.
   - Review 默认打开 for each app store and test both Play link types. Preserve store updates.
   - Keep the secure keyboard for passwords. Review autofill separately with the owner.
   - If bold diacritics or non-CJK fonts break in Facebook/browsers, switch system font to **Roboto** (or **Noto Sans**) in *Themes → Fonts*.
4. **Ads, Telemetry, GPS & Battery Tweaks:**
   - *Settings → Privacy* → disable **User Experience Improvement Program** and **Personalized ads**; turn off recommendations in File Manager / Themes.
   - Restrict heavy social/shopping apps to *Manage automatically*, disable **HONOR RAM Turbo** if toggleable; if Maps GPS drifts in cities, enable *Google Location Accuracy*.
5. **Banking & Digital-ID Safety Exit:** Unplug USB cable, disable **USB debugging** and **Developer options**, and reboot once.

## 5. Honest Hard Limits (Report Upfront)

- **Google AI / Gemini vs YOYO System AI:** Standalone Gemini and Google Maps voice work via `--fix-voice`, whereas screen-off *"Hey Google / Ok Google"* hotword detection, native *Circle to Search*, and built-in MagicOS/YOYO system AI cannot be replaced via non-root ADB.
- **Album Map View:** Built inside the stock Gallery app and cannot be removed separately via ADB; deny Camera *Location* permission or use Google Photos instead of removing the stock Gallery.
- Verify support on this build and test each requested feature separately. A system package alone does not establish working car projection.
