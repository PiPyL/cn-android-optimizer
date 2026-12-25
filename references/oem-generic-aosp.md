# OEM Profile: Generic AOSP Fallback & Unsupported OS Gate

- **Status:** `fallback` (safe AOSP-only policy for Nubia / RedMagic MyOS, ZTE, Lenovo ZUI, Meizu Flyme AIOS, Motorola MYUI CN, and newly released Chinese Android models)

## 1. Hard-Stop Check: Huawei HarmonyOS NEXT

- **Detection signals:** `os_family == "huawei_harmonyos_next"` (e.g. `hw_sc.build.os.apiversion` >= 12 without AOSP Android framework, or `ro.build.ohos.version` without Android `pm`/`dumpsys` support).
- **Action:** **STOP immediately.** HarmonyOS NEXT dropped the Android/AOSP runtime and standard ADB `pm`/`appops`/`deviceidle` tooling. Do not attempt to run Android optimization scripts; explain cleanly to the user that only Android-based CN phones are supported.
- *(Note: Older Huawei HarmonyOS 4.x devices still run AOSP underneath, but lack native GMS framework—inform the user that GMS/Android Auto limitations cannot be resolved via simple ADB commands.)*

## 2. Safe Policy for Unknown / Smaller CN Brands (Nubia, RedMagic, Lenovo ZUI, Meizu)

Because smaller CN ROMs vary widely across firmware builds and lack exhaustive community package audits:

1. **Apply ONLY Tier-1 standard AOSP fixes** (zero OEM-specific `settings put system` guesses, zero package uninstalls/disables):
   - Doze whitelist (`<= 18` core apps: `gms`, `gsf`, core messaging, primary banking).
   - `appops` (`RUN_IN_BACKGROUND`, `RUN_ANY_IN_BACKGROUND`, `WAKE_LOCK` = `allow` on `--user 0`) and `am set-standby-bucket --user 0 <pkg> active`.
   - Dynamic voice/assistant discovery (`cmd package query-services`) + `RECORD_AUDIO` grant for `com.google.android.tts` & `com.google.android.googlequicksearchbox` when installed.
   - Standard battery wins (`wifi_scan_always_enabled=0`, `ble_scan_always_enabled=0`, trimming heavy maps/browsers/social from Doze).
   - Optional regional app localization via **MoreLocale 2** (`CHANGE_CONFIGURATION`) when the ROM only ships English/Chinese (common on Nubia MyOS & Lenovo ZUI).
2. **Verify everything with Read-Back:** Report any setting rejected or reverted by the OEM.

## 3. Generic CN ROM Manual UI Checklist

Guide the user to locate these 5 universal switches in their phone's Settings:

1. **Enable Google Basic Services** (*Settings → Google / Advanced features / Users & accounts*).
2. **Allow Autostart & Background Running** (*Battery / App management*) for **Google Play Services** and core chat/banking apps; disable *"Pause app activity if unused"*.
3. **Disable Sleep Network Cutoff** (*Battery → Sleep standby / Background power saving*).
4. **Lock 3–5 core chat apps** in the Recent Apps switcher, turn **OFF** OEM **Secure Keyboard** for password fields, switch system font to **Roboto** (or **Noto Sans**) if bold diacritics misrender, and disable *Experience Improvement / Personalized ads* in Privacy settings.
5. **Play Store Links, GPS & VoLTE:** Clear *Open by default* on the stock Chinese app store (`--fix-play-links`), enable *Google Location Accuracy* (`--fix-gps` if Maps drifts), and note that missing physical 5G/4G hardware bands cannot be added via ADB.
6. **Banking & Digital-ID Safety Exit:** Unplug USB cable, turn **OFF** *USB Debugging* and *Developer Options*, and reboot once.
