# Symptom guide for imported Android phones

Use one relevant section. Answer in the owner's language. Vietnamese examples below give search labels for Chinese menus. Confirm the exact model and build before claiming a path. The generated runner is the only write path. For phone-only help record the starting toggle and reverse it manually if the test fails.

## Thông báo, cuộc gọi và OTP

1. Xác định ứng dụng chính hay bản nhân đôi, loại sự kiện, giờ gửi, giờ nhận và tình trạng khóa màn hình. Thử lại khi mở máy, rồi khóa máy 10–15 phút, dùng Wi-Fi và dữ liệu di động riêng. Gửi cả tin nhắn và cuộc gọi thử. Ghi thời gian thực tế. Đây là phép thử ngắn, chưa chứng minh qua đêm.
2. Tin đến đúng giờ nhưng im tiếng thì mở Thông tin ứng dụng → 通知管理. Xem quyền thông báo, từng kênh, âm thanh, 勿扰模式, 锁屏通知 và 悬浮通知. Kiểm tra tắt tiếng trong từng cuộc trò chuyện. Trên Android 13 trở lên, xem [quyền thông báo](https://developer.android.com/develop/ui/compose/notifications/notification-permission) và [từng kênh](https://developer.android.com/develop/ui/compose/notifications/channels). Một số loại cuộc gọi có ngoại lệ. Không suy ra mọi cuộc gọi nhỡ đều do quyền này.
3. Với [cuộc gọi Zalo](https://help.zalo.me/huong-dan/chuyen-muc/nhan-tin-va-goi/khac-phuc-loi-goi-dien/khac-phuc-loi-khong-nhan-duoc-thong-bao-cuoc-goi-den-92024/), xem riêng kênh Calls, chuông, cửa sổ bật lên và quyền hiển thị toàn màn hình nếu có. Có chuông mà thiếu nút nghe thì ưu tiên kiểm tra màn hình khóa. Với [tin nhắn Zalo](https://help.zalo.me/huong-dan/chuyen-muc/nhan-tin-va-goi/khac-phuc-loi-nhan-tin/khac-phuc-loi-thong-bao-zalo/), kiểm tra tiết kiệm dữ liệu, kết nối nền và cài đặt trong Zalo.
4. Tin chỉ về khi mở ứng dụng thì kiểm tra mạng nền, chế độ tiết kiệm pin, ứng dụng bị buộc dừng, 自启动 và 后台运行. Cho phép từng ứng dụng bị lỗi. Chỉ sau đó cân nhắc --only-apps com.zing.zalo. Xem tác động của Doze cho các hồ sơ khác. Các quyền RUN_IN_BACKGROUND, RUN_ANY_IN_BACKGROUND và WAKE_LOCK cùng mức chờ được kiểm tra riêng. Mức 5 là miễn trừ, 10 là hoạt động. Chúng không chứng minh tin đã tới.
5. Với SMS OTP, kiểm tra sóng, SIM nhận tin, bộ lọc spam và nhà mạng. Với thông báo số dư, kiểm tra đăng ký dịch vụ và kênh ứng dụng. Không yêu cầu chuyển tiền, mã OTP, mật khẩu hoặc ảnh số dư để thử. Với bản nhân đôi, chỉnh thủ công trong đúng hồ sơ.

## Notification workflow

Use only the symptom the owner reports. Run commands on the host from the skill directory. Replace bracketed inputs with confirmed values and keep the work directory private. Translate the result into the owner's language. Show exact observed labels verbatim. English and Vietnamese are the built-in CLI text choices.

| Symptom | First check |
|---|---|
| delay | Compare locked and awake. Look for a stopped app, background data, battery limits and OEM launch restrictions. |
| call | Separate a late call from an on-time call with no sound or no answer controls. Check the incoming channel, banner, ringtone and full-screen access on Android 14+. |
| silent | Check the specific conversation, channel sound, Do Not Disturb and lock screen. Leave battery policy alone unless delivery is delayed too. |
| overnight | Compare unplugged periods. Check the OEM sleep schedule and network cutoffs before considering device-wide changes. |
| bank | Confirm push enrollment and the relevant alert category privately. Never initiate a transaction for testing. |
| sms | Check the receiving SIM, carrier and filters. Do not run an app optimization for an SMS problem. |

For Vietnam use com.zing.zalo for Zalo and com.facebook.orca for Messenger. Confirm bank packages on the phone, including com.mbmobile, com.VCB or vn.com.techcombank.bb.app. The [catalog](safety-redzone.json) also covers WhatsApp, Signal, Telegram, LINE and regional banks and wallets. For an unlisted app use its exact installed package, including capitalization. Do not guess package identity from a similar name. Use the same approach in every country.

### Diagnose one app at a time

Without a cable, choose the matching family from vivo_originos, oppo_coloros, xiaomi_hyperos, honor_magicos or generic_aosp. Provide the API level only if known. Omit --labels when the owner has not supplied visible Settings labels.

~~~bash
python3 scripts/notification_guide.py --family xiaomi_hyperos --app com.zing.zalo --symptom delay --lang vi --labels "后台自启动" "无限制"
~~~

With authorized USB, first follow the setup in [SKILL.md](../SKILL.md). Use --apps for additional packages. The probe reports unavailable owner apps separately so other apps remain diagnosable.

~~~bash
python3 scripts/probe.py --redact-serial --apps com.zing.zalo,com.facebook.orca --out "<work-dir>/probe.json"
python3 scripts/notification_guide.py --probe "<work-dir>/probe.json" --app com.zing.zalo --symptom call --lang vi
~~~

- Inspect notifications.system and notifications.apps in the private probe. A channel with low importance or no sound is a clue. Call classification uses recognizable names and IDs and may miss localized or truncated channels. An AppOp alone cannot establish effective full-screen access. Treat absent fields, null, UID ambiguity and unreadable lists as unresolved. Do not assume Play services or a particular push provider is required by every app.
- For live guidance ask the owner to open Settings for that app and confirm its name. Only with consent add --screen --confirm-settings-app. The reader uses an allowlist of Settings packages and filters hierarchy labels on the phone. A recognized label does not establish switch state or identify the app. If unavailable, use --labels with owner-confirmed text or a cropped, redacted Settings image. Never automate taps or collect screen dumps. Use --done notify power to advance past checks the owner has completed.
- For proven background delays, preview --only-apps com.zing.zalo,com.facebook.orca or the exact requested packages. Never include a clone. --symptom and --lang customize guidance. After approval use the usual runner. A skipped or failed package needs its own follow-up. A changed model, build, profile or shell identity blocks the session. A failed write can leave partial state. Keep the journal.
- If settings already match, check the OEM profile, app mute rules, network and push service. [Android idle exemptions](https://developer.android.com/training/monitoring-device-state/doze-standby) are partial. Do not disable power management or security services.

### Measure real delivery

Use one new file per phone and ROM build. Run init once. Use a second device for a harmless test. Capture the before trial, repeat after a single change, then after reboot. Compare the same sender, observation window, network and lock duration. For idle testing unplug the phone and wait 10–15 minutes before sending. Use overnight trials for overnight complaints. Test clones manually with --profile clone. Record only real observations.

~~~bash
python3 scripts/notification_trials.py init --file "<work-dir>/trials.json" --model "<model>" --build "<build>"
python3 scripts/notification_trials.py record --file "<work-dir>/trials.json" --app com.zing.zalo --phase before --event message --network wifi --state locked --window 60 --outcome received --delay <seconds>
python3 scripts/notification_trials.py summary --file "<work-dir>/trials.json"
~~~

- Use --phase before or after, --network wifi or mobile, --state awake, locked, reboot or overnight. The window is the number of seconds observed after sending. Record received with elapsed seconds, after-open if only seen upon opening, or missed without --delay when the window expires. Record each trial once, including failures.
- For --event call use --ring yes/no, --buttons yes/no and --answered yes/no, replacing each with the actual yes or no. Measure time to the first sign. A silent call with visible controls is received with --ring no. For --event bank, use only normal owner-observed events with debugging off. Omit delay when the actual send time is unknown. Never record message text, amount, code, account, sender or phone number.
- For an optional USB timing cross-check on a supported chat app only, run the command below and ask the sender to send one harmless message on the ready signal. Ensure both clocks are synchronized. Compare using a timestamp with time zone from the sender. A timestamp can be an unrelated update. Accept only a uniquely confirmed match. If uncertain, empty or inaccessible, mark the USB observation inconclusive and use manual timing. Sampling may miss short-lived posts. USB charging changes sleep behavior.

~~~bash
python3 scripts/notification_trials.py watch --probe "<work-dir>/probe.json" --app com.facebook.orca --seconds 60
~~~

For a confirmed match use record with --source android --event message --outcome received --sent "<ISO-8601 with offset>" --posted "<candidate UTC timestamp>" --confirm-match in place of --delay. This measures posting, not ringing or visibility. The private trial file stores elapsed time without absolute send or post timestamps. No automatic upload.

Lead with direct receipts over attempts. Report after-open and missed separately, then the median and maximum of timed direct receipts and the number measured. Separate Android post timestamps from owner observations. Never infer a delivery rate from confirmed posts alone. A lower median alongside more misses is inconclusive. Unknown before, reboot or overnight results remain pending.

## Ngân hàng, VNeID, ví và NFC

Hỏi mã lỗi đã che thông tin cá nhân. Nếu [Vietcombank báo 91822](https://digibankm5.vietcombank.com.vn/get_file/ibomni/html/thong-bao-dau-hieu-tiem-an-rui-ro-bao-mat-and.html), ngắt kết nối ADB và tắt gỡ lỗi USB. Khôi phục thiết lập bảo mật của hãng, tắt gỡ lỗi không dây và thử lại. Với lỗi khác tra hướng dẫn chính thức của đúng đơn vị. Không ẩn root, vượt kiểm tra toàn vẹn, xóa dữ liệu hoặc đặt lại sinh trắc học.

Kiểm tra NFC, ứng dụng thanh toán mặc định, hỗ trợ thẻ và chứng nhận. Không đổi ví, gỡ dịch vụ khóa xe hoặc thử thanh toán thật. Có chìa vật lý dự phòng trước khi thử kết nối xe. Với đồng hồ, kiểm tra ứng dụng đồng hành, thiết bị lân cận, quyền truy cập thông báo được chủ máy cho phép và kết nối lại sau khi khóa máy.

## CH Play và liên kết

Tìm Google 基础服务 hoặc Google Play 服务 trên bản ROM hỗ trợ. Nếu không có, kiểm tra tài liệu đúng bản dựng. Ưu tiên nguồn chính thức. Không cài gói lạ. Phân biệt GMS thiếu, bị tắt, chỉ có dịch vụ, đã có CH Play và sử dụng được. Chủ máy tự kiểm tra đăng nhập, tải và cập nhật, rồi xem [chứng nhận Play Protect](https://support.google.com/googleplay/answer/7165974?hl=vi) trong cài đặt CH Play.

Chỉ chuyển liên kết khi chợ thay thế đã hoạt động. Lưu trạng thái mở mặc định của từng chợ. Thử riêng market://details?id=com.whatsapp và https://play.google.com/store/apps/details?id=com.whatsapp. Ghi ứng dụng thực sự mở, cửa sổ chọn ứng dụng hoặc chưa rõ. [Xác minh miền](https://developer.android.com/training/app-links/verify-applinks) có thể cần thời gian. Dùng verify để đọc lại. Không tắt cập nhật chợ hãng chỉ vì liên kết mở sai.

## Micro, Maps, trợ lý và Android Auto

Kiểm tra công tắc micro toàn máy, ứng dụng ghi âm, micro Maps và nhận dạng giọng nói của Google. Thử một địa chỉ bằng tiếng Việt, tách trường hợp không thu âm, nhận sai chữ và không đọc chỉ đường. Nếu chỉ Maps thiếu quyền, chọn --maps-mic. Nếu log có MICROPHONE_UNAVAILABLE, kiểm tra cả dịch vụ nhận dạng hiện dùng và quyền của com.google.android.tts. Không suy đoán nguyên nhân từ một dòng log.

Chỉ đổi trợ lý khi người dùng muốn. Kiểm tra thành phần được công bố, vai trò trợ lý, voice_interaction_service và voice_recognition_service trước và sau khởi động. Nếu cần tạm dừng TTS thì thực hiện trước khi đổi dịch vụ. Xin phép riêng cho danh bạ, vị trí và điện thoại. Việc dừng tiến trình có thể làm gián đoạn dẫn đường.

[Android Auto](https://support.google.com/androidauto/answer/6348019?hl=vi) cần máy, xe, thị trường và kiểu kết nối phù hợp. Trạng thái SYSTEM của gearhead chỉ là dấu hiệu. ADB không bổ sung thành phần hệ thống còn thiếu. Khi xe đang đỗ, thử cáp dữ liệu tốt và đúng cổng, sau đó thử không dây nếu hỗ trợ. Ghi riêng kết quả chiếu màn hình, micro, dẫn đường và kết nối lại.

## Pin, định vị và tác vụ nền

So cùng khoảng thời gian, cùng SIM, sóng, Wi-Fi, màn hình luôn bật, đồng hồ và mức sử dụng. Tách hao lúc bật màn hình khỏi hao khi chờ. Ghi phần trăm đầu/cuối, thời lượng và phần trăm mỗi giờ. Chỉ số mAh theo UID từ lần sạc và ngưỡng gợi ý 25 mAh chưa đủ kết luận lỗi nền. Nếu thiếu dữ liệu, đo một đêm trước khi giới hạn. Thử từng thay đổi và kiểm tra lại tin, đồng hồ, dẫn đường và khóa xe.

Giữ quét Wi-Fi và Bluetooth theo mặc định, đặc biệt khi chạy giao hàng. [Quét mạng hỗ trợ định vị](https://support.google.com/android/answer/3467281?hl=vi). Chỉ dùng --reduce-scans nếu chủ máy chấp nhận ảnh hưởng toàn máy. Với GPS, thử ngoài trời, quyền vị trí chính xác khi dùng ứng dụng, độ chính xác vị trí Google nếu có, và kiểm tra cùng tuyến đường. --fix-gps không tắt BLE. Không cấp vị trí nền chỉ để sửa độ chính xác khi mở Maps.

**Private DNS (AdGuard / Cloudflare / Quad9) — chỉ hướng dẫn UI:** Nếu ROM hiển thị mục *Private DNS* (*DNS riêng tư* / *私人 DNS*) trong Cài đặt Mạng, chủ máy có thể tự thử `dns.adguard-dns.com`, `one.one.one.one` hoặc `dns.quad9.net` ngay trên điện thoại để dễ tắt khi cần. **Không ép `private_dns_mode=hostname` qua ADB** trên các bản ROM nội địa ẩn menu Private DNS: khi ra Wi-Fi công cộng có trang đăng nhập (captive portal) hoặc mạng chặn cổng 853 (DoT), máy sẽ mất mạng hoàn toàn mà không có công tắc trên điện thoại để tắt cho tới khi kết nối lại máy tính.

## SIM, VoLTE và 5G

Kiểm tra SIM dữ liệu, cuộc gọi thường, vùng phủ, gói cước, cấu hình IMS và băng tần đúng mã máy. Thử đổi khe SIM hoặc đối chiếu SIM trên thiết bị tương thích khi thuận tiện. Kiểm tra riêng việc giữ kết nối dữ liệu trong cuộc gọi. Với [MobiFone](https://www.mobifone.vn/tin-tuc/chi-tiet/mobifone-dong-hanh-cung-khach-hang-chuyen-doi-khi-tat-song-2g-26641), khi cần đăng ký VoLTE, hướng dẫn là DK VOLTE gửi 9199. Xác nhận điều kiện hiện tại với nhà mạng, để chủ máy tự quyết định gửi. Không tự gửi SMS, quay mã ẩn hoặc ép IMS. ADB không thêm băng tần vật lý hay mở khóa vùng.

## Tiếng Việt, bàn phím và quảng cáo

Thử ngôn ngữ riêng của ứng dụng, rồi phông mặc định hoặc Noto Sans nếu có. Thử “Đặng Thị Hồng, Ắ ằ ễ ộ ự” ở chữ thường và đậm. MoreLocale 2 có thể đổi lựa chọn vùng của ứng dụng có sẵn bản dịch. Nó không dịch toàn bộ ROM. Ghi ngôn ngữ cũ trước khi đổi. Giữ bàn phím bảo mật khi nhập mật khẩu. Không cài bàn phím không rõ nguồn gốc.

**Bàn phím bên thứ 3 bị kill nền & lỗi micro:** Chạy `probe.py --ime <pkg>` để đọc bàn phím mặc định, trạng thái chạy nền và cả 2 lớp quyền micro (`RECORD_AUDIO` runtime và AppOps `RECORD_AUDIO`). Dùng `--fix-ime <pkg>` để miễn trừ Doze/AppOps/Standby Bucket mà không bị chặn bởi `POST_NOTIFICATIONS`; chỉ thêm `--grant-ime-mic` khi chủ máy đồng ý rõ ràng cho bàn phím dùng micro. Bắt buộc kết hợp bật *Tự khởi chạy (Autostart)*, pin *Không hạn chế* và tắt *Tạm dừng hoạt động nếu không dùng* trong UI OEM. Không tự động đổi `default_input_method` hay tắt bàn phím bảo mật qua ADB; chỉ giải thích để chủ máy tự xem mục *Secure Keyboard / Security Input* trong Cài đặt nếu nó làm mất tiêu điểm sau khi nhập mật khẩu.

**Bản đồ trong Album:** Tính năng bản đồ dấu chân được biên dịch bên trong app Album gốc của hãng nên không thể gỡ riêng bằng ADB, và không nên gỡ app Album gốc (dễ hỏng xem ảnh từ Camera). Cách an toàn là tắt quyền *Vị trí* của ứng dụng Camera (ảnh chụp mới không gắn tọa độ GPS) hoặc dùng Google Photos.

Tắt đề xuất trong ứng dụng phát quảng cáo trước. Kiểm tra nguồn thông báo và quyền hiển thị bên trên. Không gỡ dịch vụ hệ thống chỉ theo tên (đặc biệt trên Xiaomi không gỡ `com.miui.analytics`, `com.miui.msa.global` hay `com.miui.systemAdSolution` để tránh vòng lặp wakelock giữ CPU không ngủ đông). Tùy chọn gỡ chỉ dành cho danh sách đã duyệt kèm điều kiện khôi phục trong SKILL.md.

## Phiếu kiểm tra thực tế

| Máy và ROM | Triệu chứng, ứng dụng, hồ sơ | Mạng và điều kiện | Trước chỉnh | Mục đã đổi và cách trả lại | Ngay sau chỉnh | Sau khởi động | Qua đêm hoặc sau OTA |
|---|---|---|---|---|---|---|---|
| Ghi model và bản dựng | Ghi riêng từng chức năng | Ghi Wi-Fi hoặc SIM | Ghi kết quả đo | Tách thao tác tay khỏi nhật ký | Đạt, lỗi hoặc chưa thử | Đạt, lỗi hoặc chưa thử | Đạt, lỗi hoặc chưa thử |

Ví dụ trả lời chủ máy. “Máy đã cho phép Zalo chạy nền. Mình chưa xác nhận cuộc gọi khi khóa màn hình. Bạn thử nhận một cuộc gọi Zalo khi máy đang khóa. Nếu có chuông mà thiếu nút nghe, hãy kiểm tra hiển thị cuộc gọi trên màn hình khóa.”
