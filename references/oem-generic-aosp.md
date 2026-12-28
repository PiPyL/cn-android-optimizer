# OEM Profile: Generic AOSP Fallback & Unsupported OS Gate

- **Status:** `fallback` (safe AOSP-only policy for Nubia / RedMagic MyOS, ZTE, Lenovo ZUI, Meizu Flyme AIOS, Motorola MYUI CN, and newly released Chinese Android models)

## Chinese labels and scope

Search 设置 for 关于手机, 应用管理, 通知管理, 电池, 自启动 or 后台运行. These are possible search terms. Check the actual labels before giving a path. No package removal or OEM-specific writes.

Choose only relevant steps. For phone-only help, skip USB prerequisites and scripts. Keep manual undo notes. Confirm changes on the target build.

## 1. Hard-Stop Check: Huawei HarmonyOS NEXT

- **Detection signals:** `os_family == "huawei_harmonyos_next"` (e.g. `hw_sc.build.os.apiversion` >= 12 without AOSP Android framework, or `ro.build.ohos.version` without Android `pm`/`dumpsys` support).
- **Action:** **STOP immediately.** HarmonyOS NEXT dropped the Android/AOSP runtime and standard ADB `pm`/`appops`/`deviceidle` tooling. Do not attempt to run Android optimization scripts; explain cleanly to the user that only Android-based CN phones are supported.
- *(Note: Older Huawei HarmonyOS 4.x devices still run AOSP underneath, but lack native GMS framework—inform the user that GMS/Android Auto limitations cannot be resolved via simple ADB commands.)*

## 2. Safe Policy for Unknown / Smaller CN Brands (Nubia, RedMagic, Lenovo ZUI, Meizu)

Because smaller CN ROMs vary widely across firmware builds and lack exhaustive community package audits:

1. **Unlock Developer options (USB mode only):** *Settings → About phone* (*设置 → 关于手机*) → tap **Build number** (*版本号*) 7 times, then enable **USB debugging** (*USB 调试*) in *Developer options* (*开发者选项*).
2. **Apply ONLY Tier-1 standard AOSP fixes** (zero OEM-specific `settings put system` guesses, zero package uninstalls/disables):
   - Doze whitelist (`<= 18` core apps: `gms`, `gsf`, core messaging, primary banking).
   - `appops` (`RUN_IN_BACKGROUND`, `RUN_ANY_IN_BACKGROUND`, `WAKE_LOCK` = `allow` on `--user 0`) and `am set-standby-bucket --user 0 <pkg> active`.
   - Dynamic voice/assistant discovery (`cmd package query-services`) + `RECORD_AUDIO` grant for `com.google.android.tts` & `com.google.android.googlequicksearchbox` when installed.
   - Start with battery measurements. Keep scans and existing limits unless separately approved.
   - Optional regional app localization via **MoreLocale 2** (`CHANGE_CONFIGURATION`) when the ROM only ships English/Chinese (common on Nubia MyOS & Lenovo ZUI).
3. **Verify everything with Read-Back:** Report any setting rejected or reverted by the OEM.

## 3. Generic CN ROM Manual UI Checklist

Guide the user to locate these 6 universal switches in their phone's Settings:

1. **Enable Google Basic Services** (*Settings → Google / Advanced features / Users & accounts*).
2. **Allow Autostart & Background Running** (*Battery / App management*) for **Google Play Services** and core chat/banking apps; disable *"Pause app activity if unused"*.
3. **Disable Sleep Network Cutoff** (*Battery → Sleep standby / Background power saving*).
4. Keep the secure keyboard for passwords. Review autofill separately with the owner.
5. Review 默认打开 for each app store and test both Play link types. Preserve store updates.
6. **Banking & Digital-ID Safety Exit:** Unplug USB cable, turn **OFF** *USB Debugging* and *Developer Options*, and reboot once.
