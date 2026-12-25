# OEM Profile: OPPO, OnePlus & realme (ColorOS 14–17 CN)

- **Status:** `beta` (AOSP playbooks verified; verify every OEM-specific write via read-back on the live device)
- **Detection signals:** `brand` in `{oppo, oneplus, realme}` or `ro.build.version.oplusrom` present.

## 1. ADB Prerequisites & Quirks

- **Required extra toggle:** In *Cài đặt → Cài đặt bổ sung / Hệ thống → Tùy chọn nhà phát triển*, enable both (otherwise `pm grant` and `settings put` fail with `SecurityException`):
  1. **Gỡ lỗi USB** (*USB Debugging*)
  2. **Tắt giám sát quyền** (*Disable permission monitoring*)
- **App Market reset trap:** Opening OPPO's built-in Chinese **App Market** (*Phần mềm cửa hàng*) and accepting updates/prompts can silently revert background permissions. Warn the user not to use Chinese App Market to update Google/global apps.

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

1. **Bật Dịch vụ Google cơ bản:** *Cài đặt → Người dùng & tài khoản → Dịch vụ Google* → Bật.
2. **Tắt tối ưu chế độ chờ ban đêm:** *Cài đặt → Pin → Cài đặt nâng cao / Tiết kiệm pin* → tắt **Tối ưu hóa chế độ chờ khi ngủ** (*Sleep standby optimization*).
3. **Mở chạy nền cho nhóm app cốt lõi** (lưu ý ColorOS CN có **giới hạn số app Tự khởi động — thường 5 app** trên một số bản, hãy ưu tiên 5 app nhắn tin/ngân hàng quan trọng nhất + Google Play Services):
   - *Cài đặt → Ứng dụng → Quản lý ứng dụng → [App] → Sử dụng pin* → bật **Cho phép hoạt động nền** (*Allow background activity*) và **Cho phép tự khởi chạy** (*Allow auto-launch*).
   - Tắt **Tạm dừng hoạt động của ứng dụng nếu không sử dụng**.
   - Khóa 3–5 app chính trong **Đa nhiệm** (chạm biểu tượng `⋮` trên thẻ app → **Khóa**).
4. **Trình duyệt, Ví NFC, Kho app & Bàn phím:**
   - *Cài đặt → Ứng dụng → Ứng dụng mặc định* → chọn Chrome/Cốc Cốc; *Kết nối & chia sẻ → NFC → Thanh toán không tiếp xúc* → chọn **Google Wallet**.
   - Vào *Thông tin ứng dụng → App Market (`com.heytap.market` / `com.oppo.market`)* → xóa **Mở theo mặc định** và tắt **Tự động cập nhật** (kết hợp `--fix-play-links`).
   - *Cài đặt → Cài đặt bổ sung / Hệ thống → Bàn phím & phương thức nhập* → tắt **Bàn phím an toàn cho mật khẩu** (*Secure keyboard*) để tránh chặn 1Password/Bitwarden/Gboard.
   - Nếu lỗi font chữ tiếng Việt bôi đậm: *Chủ đề (Themes) / Hiển thị → Phông chữ* → đổi sang **Roboto**.
5. **Quảng cáo, Telemetry, GPS & Pin:**
   - *Cài đặt → Quyền riêng tư / Cài đặt bổ sung* → tắt **Chương trình cải thiện trải nghiệm**, **Đề xuất nội dung / Quảng cáo cá nhân hóa**, và tắt gợi ý trong *Trình quản lý tệp / Chủ đề / Nhạc*.
   - Tắt **Mở rộng RAM** (*RAM Expansion*), để tần số quét **Tự động chọn**, bật **Sạc thông minh**. Nếu Maps lệch GPS trong phố, bật *Độ chính xác vị trí của Google* và chạy `--fix-gps`.
6. **An toàn VNeID & Ngân hàng:** Rút cáp USB, tắt **Gỡ lỗi USB**, **Tắt giám sát quyền** (trả về mặc định nếu app ngân hàng yêu cầu) và tắt **Tùy chọn nhà phát triển**, sau đó khởi động lại máy.

## 5. Honest Hard Limits (Report Upfront)

- **Autostart cap:** Some ColorOS CN builds enforce a strict 5-app cap in the UI Autostart list; combine UI Autostart for top-5 apps with ADB Doze/AppOps for the remaining core apps.
- **Regional call/network lock & hardware bands:** Certain China-domestic OnePlus/realme units trigger a carrier region lock outside China, and missing physical 5G/4G modem bands cannot be added via ADB.
- **CN System AI limits:** Built-in Breeno AI (Gallery AI, Notes/Call summary, screen-off wake word), Circle to Search, Google Timeline, global WearOS watches, and eSIM remain limited on CN ROMs, while the standalone **Google Gemini app** and **Google Maps/Android Auto voice** work normally.
