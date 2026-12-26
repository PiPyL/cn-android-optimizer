# Symptom guide for imported Android phones

Use one relevant section. Answer in the owner's language. Vietnamese examples below give search labels for Chinese menus. Confirm the exact model and build before claiming a path. The generated runner is the only write path. For phone-only help record the starting toggle and reverse it manually if the test fails.

## Thông báo, cuộc gọi và OTP

1. Xác định ứng dụng chính hay bản nhân đôi, loại sự kiện, giờ gửi, giờ nhận và tình trạng khóa màn hình. Thử lại khi mở máy, rồi khóa máy 10–15 phút, dùng Wi-Fi và dữ liệu di động riêng. Gửi cả tin nhắn và cuộc gọi thử. Ghi thời gian thực tế. Đây là phép thử ngắn, chưa chứng minh qua đêm.
2. Tin đến đúng giờ nhưng im tiếng thì mở Thông tin ứng dụng → 通知管理. Xem quyền thông báo, từng kênh, âm thanh, 勿扰模式, 锁屏通知 và 悬浮通知. Kiểm tra tắt tiếng trong từng cuộc trò chuyện. Trên Android 13 trở lên, xem [quyền thông báo](https://developer.android.com/develop/ui/compose/notifications/notification-permission) và [từng kênh](https://developer.android.com/develop/ui/compose/notifications/channels). Một số loại cuộc gọi có ngoại lệ. Không suy ra mọi cuộc gọi nhỡ đều do quyền này.
3. Với [cuộc gọi Zalo](https://help.zalo.me/huong-dan/chuyen-muc/nhan-tin-va-goi/khac-phuc-loi-goi-dien/khac-phuc-loi-khong-nhan-duoc-thong-bao-cuoc-goi-den-92024/), xem riêng kênh Calls, chuông, cửa sổ bật lên và quyền hiển thị toàn màn hình nếu có. Có chuông mà thiếu nút nghe thì ưu tiên kiểm tra màn hình khóa. Với [tin nhắn Zalo](https://help.zalo.me/huong-dan/chuyen-muc/nhan-tin-va-goi/khac-phuc-loi-nhan-tin/khac-phuc-loi-thong-bao-zalo/), kiểm tra tiết kiệm dữ liệu, kết nối nền và cài đặt trong Zalo.
4. Tin chỉ về khi mở ứng dụng thì kiểm tra mạng nền, chế độ tiết kiệm pin, ứng dụng bị buộc dừng, 自启动 và 后台运行. Cho phép từng ứng dụng bị lỗi. Chỉ sau đó cân nhắc --only-apps com.zing.zalo. Xem tác động của Doze cho các hồ sơ khác. Các quyền RUN_IN_BACKGROUND, RUN_ANY_IN_BACKGROUND và WAKE_LOCK cùng mức chờ được kiểm tra riêng. Mức 5 là miễn trừ, 10 là hoạt động. Chúng không chứng minh tin đã tới.
5. Với SMS OTP, kiểm tra sóng, SIM nhận tin, bộ lọc spam và nhà mạng. Với thông báo số dư, kiểm tra đăng ký dịch vụ và kênh ứng dụng. Không yêu cầu chuyển tiền, mã OTP, mật khẩu hoặc ảnh số dư để thử. Với bản nhân đôi, chỉnh thủ công trong đúng hồ sơ.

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

## SIM, VoLTE và 5G

Kiểm tra SIM dữ liệu, cuộc gọi thường, vùng phủ, gói cước, cấu hình IMS và băng tần đúng mã máy. Thử đổi khe SIM hoặc đối chiếu SIM trên thiết bị tương thích khi thuận tiện. Kiểm tra riêng việc giữ kết nối dữ liệu trong cuộc gọi. Với [MobiFone](https://www.mobifone.vn/tin-tuc/chi-tiet/mobifone-dong-hanh-cung-khach-hang-chuyen-doi-khi-tat-song-2g-26641), khi cần đăng ký VoLTE, hướng dẫn là DK VOLTE gửi 9199. Xác nhận điều kiện hiện tại với nhà mạng, để chủ máy tự quyết định gửi. Không tự gửi SMS, quay mã ẩn hoặc ép IMS. ADB không thêm băng tần vật lý hay mở khóa vùng.

## Tiếng Việt, bàn phím và quảng cáo

Thử ngôn ngữ riêng của ứng dụng, rồi phông mặc định hoặc Noto Sans nếu có. Thử “Đặng Thị Hồng, Ắ ằ ễ ộ ự” ở chữ thường và đậm. MoreLocale 2 có thể đổi lựa chọn vùng của ứng dụng có sẵn bản dịch. Nó không dịch toàn bộ ROM. Ghi ngôn ngữ cũ trước khi đổi. Giữ bàn phím bảo mật khi nhập mật khẩu. Không cài bàn phím không rõ nguồn gốc.

Tắt đề xuất trong ứng dụng phát quảng cáo trước. Kiểm tra nguồn thông báo và quyền hiển thị bên trên. Không gỡ dịch vụ hệ thống chỉ theo tên. Tùy chọn gỡ chỉ dành cho danh sách đã duyệt kèm điều kiện khôi phục trong SKILL.md.

## Phiếu kiểm tra thực tế

| Máy và ROM | Triệu chứng, ứng dụng, hồ sơ | Mạng và điều kiện | Trước chỉnh | Mục đã đổi và cách trả lại | Ngay sau chỉnh | Sau khởi động | Qua đêm hoặc sau OTA |
|---|---|---|---|---|---|---|---|
| Ghi model và bản dựng | Ghi riêng từng chức năng | Ghi Wi-Fi hoặc SIM | Ghi kết quả đo | Tách thao tác tay khỏi nhật ký | Đạt, lỗi hoặc chưa thử | Đạt, lỗi hoặc chưa thử | Đạt, lỗi hoặc chưa thử |

Ví dụ trả lời chủ máy. “Máy đã cho phép Zalo chạy nền. Mình chưa xác nhận cuộc gọi khi khóa màn hình. Bạn thử nhận một cuộc gọi Zalo khi máy đang khóa. Nếu có chuông mà thiếu nút nghe, hãy kiểm tra hiển thị cuộc gọi trên màn hình khóa.”
