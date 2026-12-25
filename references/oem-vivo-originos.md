# OEM Profile: vivo & iQOO (OriginOS 4 / 5 / 6 CN)

- **Status:** `verified` (tested live on OriginOS 6 / Android 16)
- **Detection signals:** `brand` in `{vivo, iqoo}` or `ro.vivo.os.version` present.

## 1. ADB Prerequisites & Quirks

- Only **USB Debugging** (*Gỡ lỗi USB*) is required in *Cài đặt → Quản lý hệ thống → Tùy chọn nhà phát triển*. OriginOS does **not** have Xiaomi's separate "USB Debugging (Security settings)" toggle.
- **Multi-user trap:** OriginOS commonly runs `User 0` (Owner), `User 666` (XSpace / Private Space), and `User 999` (App Clone / Nhân bản ứng dụng). Always pass `--user 0` so ADB never fails on `User 666` or touches private space.
- **Silent write ignore:** Always read back `settings get` after `settings put` to verify persistence.

## 2. Red-Zone Denylist (Do not uninstall or disable — core system dependencies)

| Package | Why touching it is dangerous |
|---|---|
| `com.vivo.pem` | Power Guardian — disabling breaks Google Play Store connectivity, charging/thermal control, or causes boot/OTA instability |
| `com.vivo.abe` | Smart Engine — protected core component; forced removal risks crashes/bootloops |
| `com.iqoo.secure`, `com.iqoo.powersaving` | iManager & permissions/autostart control UI |
| `com.vivo.wallet`, `com.vivo.nfc` | Core NFC card & **digital car key** (e.g. VinFast NFC key) framework |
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

- **Optional AOD icon whitelist (only if user enables AOD):** `secure.allow_notification_applist_v3` stores semicolon-separated package names (e.g. `com.android.phone;com.android.mms;com.zing.zalo;com.facebook.orca;`). Do not overwrite existing entries; append carefully and verify. Note that some builds reset AOD icons after reboot until toggled in UI.
- **Do NOT edit** raw JSON in `secure.lock_screen_theme_id_os` or undocumented keys like `power_sleep_mode_enabled` / `wifi_power_save` via ADB—guide the user to toggle them in UI instead.

## 4. Mandatory Manual UI Checklist (OriginOS 4 / 5 / 6)

ADB cannot control vivo's proprietary `iManager` background policies. Give the user this exact Vietnamese checklist:

1. **Tắt ngủ sâu ban đêm:** *Cài đặt → Pin → Quản lý tiết kiệm pin* → tắt **Tối ưu hóa chế độ chờ khi ngủ** (*Sleep standby optimization*).
2. **Mở chạy nền cho nhóm app cốt lõi** (*Google Play Services, Google, Gemini, Android Auto, Nhận dạng và tổng hợp lời nói của Google, Zalo, Messenger, Telegram, Gmail, Ngân hàng chính*):
   - *Cài đặt → Ứng dụng → Quản lý ứng dụng → [App] → Pin / Mức tiêu thụ điện nền* → chọn **Tiêu thụ điện nền cao**.
   - *Quyền* → bật **Tự khởi động** (*Autostart*) và **Khởi chạy liên kết** (*Associated startup*).
   - Tắt **Tạm dừng hoạt động của ứng dụng nếu không sử dụng**.
   - Mở **Đa nhiệm** → kéo xuống/bấm ổ khóa **Khóa** 3–5 app nhắn tin quan trọng nhất.
   - *(Nếu dùng app Nhân bản `User 999`, lặp lại cho bản nhân bản).*
3. **Bàn phím mật khẩu & Font tiếng Việt:**
   - *Cài đặt → Quản lý hệ thống → Phương thức nhập* → tắt **Nhập liệu bảo mật** (*Security Input*) để gõ tiếng Việt và dùng 1Password/Bitwarden bình thường.
   - Nếu chữ tiếng Việt bôi đậm trên Facebook bị lỗi dấu: vào *Chủ đề (Themes) / Hiển thị → Phông chữ* → tìm và áp dụng **Roboto**.
4. **Kho ứng dụng, Quảng cáo & Quyền riêng tư:**
   - Mở *Thông tin ứng dụng → V-Appstore (`com.bbk.appstore`)* → *Mở theo mặc định* → xóa mặc định và tắt **Tự động cập nhật** để link tải mở bằng CH Play (hoặc dùng `--fix-play-links` / `--debloat-safe` sau khi CH Play đã hoạt động).
   - *Cài đặt → Quyền riêng tư* → tắt **Chương trình cải thiện trải nghiệm người dùng** và **Quảng cáo cá nhân hóa**; tắt đề xuất trong *Trình quản lý tệp / Chủ đề*.
5. **Tối ưu pin & GPS bổ sung:**
   - *Cài đặt → RAM và không gian lưu trữ* → tắt **RAM mở rộng** (*Extended RAM*).
   - *Cài đặt → Pin → Tình trạng pin & sạc* → bật **Sạc tối ưu hóa** (rất hữu ích khi cắm cáp Android Auto lâu); *Tần số quét màn hình* → **Chuyển đổi thông minh** (LTPO).
   - Nếu Google Maps hay bị lệch vị trí trong thành phố: bật *Cài đặt → Vị trí → Độ chính xác vị trí của Google* và dùng `--fix-gps`.
6. **Xác nhận Gemini:** Mở app **Gemini** → ảnh đại diện → *Cài đặt → Trợ lý số của Google* → chọn **Gemini**.
7. **An toàn VNeID & Ngân hàng:** Rút cáp USB, tắt **Gỡ lỗi USB** và **Tùy chọn nhà phát triển**, sau đó **khởi động lại máy 1 lần**.

## 5. Honest Hard Limits (Report Upfront)

- **Android Auto:** Modern OriginOS 5/6 builds ship `com.google.android.projection.gearhead` as a `SYSTEM` app → works cleanly once `role.ASSISTANT`, Google App permissions, and `com.google.android.tts` (`RECORD_AUDIO`) are fixed.
- **Power button double-press:** Hardcoded to vivo Pay (`mDoublePressOnPowerBehavior=4`). Users do **not** need double-press to pay with Google Wallet—just unlock and tap POS once `role.WALLET` is `com.google.android.gms`. Advise disabling double-press vivo Pay or remapping it to Camera in Settings.
- **CN System AI & hardware limits:** Built-in Jovi/OriginOS AI features (Gallery AI, Notes/Call summary, screen-off wake word), Circle to Search, Google Timeline, global WearOS watches, eSIM, and missing physical 5G/4G bands remain restricted by the CN ROM/hardware—while the standalone **Google Gemini app** and **Google Maps/Android Auto voice** work normally.
