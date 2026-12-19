# TERRE MONT · Danh mục sản phẩm

Bản phát triển độc lập từ mã nguồn Business của terre-mont.vercel.app. Giữ nguyên dự án gốc, quy tắc Firebase và bản sao lưu 4K. Không có thao tác triển khai tự động trong các lệnh dưới đây.

## Xem trên máy

Dùng Node.js 22 hoặc 24 trong thư mục đã giải nén.

- Chạy `node build.cjs --preview` rồi mở `Terre-Mont-Preview.html`. Trang này dùng dữ liệu đóng gói và video 720p, không gọi Firebase hay Gemini. Nút Nhắn Zalo mở kênh liên hệ trực tiếp khi có mạng. Chia sẻ dùng thông tin sản phẩm vì đường dẫn trên máy riêng không thể gửi cho khách.
- Chạy `node build.cjs` để tạo thư mục `public`. Dùng máy chủ tĩnh hỗ trợ index.html trong thư mục con, ví dụ `python -m http.server 8080 --directory public`. Trang web trực tuyến đọc danh mục công khai từ Firebase. Máy chủ tĩnh không chạy API. Dùng trang xem thử ở trên để xem hoàn toàn ngoại tuyến.
- Chạy `node verify.cjs` để kiểm tra đầu ra sau khi tạo trang.

## Nội dung

- `products.json` gồm 18 sản phẩm và 3 mẫu quà Tết. Ảnh minh họa được tách từ bộ ảnh Business. Nội dung địa danh trong tên hàng được giữ theo danh mục cũ. Kiểm tra lại ảnh, xuất xứ, thành phần, cách dùng và bảo quản theo bao bì thật trước khi công bố. Không có dữ liệu chứng nhận hoặc ảnh quy trình sản xuất thực tế trong gói gốc.
- Dữ liệu công khai đang bật trong Firestore bổ sung vào danh mục. Sản phẩm trùng tên được ưu tiên dùng thông tin trên Firestore. Khi ẩn một mục trùng tên, mục mẫu có sẵn vẫn tồn tại. Muốn bỏ mẫu, sửa products.json, tạo lại trang và loại đầu ra cũ khỏi lần phát hành kế tiếp. Trang tĩnh, sitemap và hình chia sẻ được tạo cho 21 mục đóng gói. Mục mới chỉ có trên Firebase được hiển thị qua JavaScript.
- Trang quản trị riêng ở /admin, yêu cầu đăng nhập và kiểm tra quyền. Các trường mới gồm xuất xứ, cách dùng, bảo quản, ảnh bổ sung. Công cụ nội bộ giữ lại POS và báo cáo. Không có giao diện tài khoản khách, ghi giỏ hàng hay nhận đơn trên trang công khai. Quyền ghi tại dịch vụ Firebase chưa thay đổi. Nếu cần khóa cả quyền tạo đơn qua ứng dụng cũ, cần rà soát riêng Firestore Rules trước khi thay đổi.
- Video lấy từ clip Măng Đen 4K gốc, chuyển thành H.264 24 khung hình/giây, không âm thanh. Máy nhỏ dùng 720p và máy lớn dùng 1080p. Nếu quản trị đặt URL khác, video đó được ưu tiên. Nguồn 4K được lưu riêng ở nhánh terre-mont-v3-backup.
- Kênh liên hệ mặc định lấy từ trang Business. Có thể thay qua phần Cài đặt hiện có. Kiểm tra lại số điện thoại, liên kết Messenger và Facebook trước khi phát hành.

## Cấu hình máy chủ

Dùng thư mục chứa vercel.json làm gốc với API Node.js ở api/. Cài phụ thuộc từ package.json nếu chạy API. Không đặt khóa máy chủ trong mã phía trình duyệt. Firebase web config trong internal/firebase-client.js là cấu hình công khai của ứng dụng hiện có.

- SITE_URL mặc định là https://terre-mont.vercel.app. Đổi khi có tên miền chính thức và tạo lại trang.
- Đã tạm tắt trợ lý AI ở trang khách và quản trị. API cũ trả về 404 và không sử dụng khóa. Mã trước khi tắt nằm trong lịch sử Git của nhánh terre-mont-showroom tại 8c58bda.
- Sự kiện tm-contact chỉ có tên kênh và mã sản phẩm. Không tự lưu báo cáo. GA_ID tùy chọn cho Google Analytics, mặc định tắt. Chỉ cấu hình khi đã chuẩn bị thông báo và cơ chế đồng ý thích hợp.
- Trang giới thiệu cho phép lập chỉ mục. Trang quản trị, đường dẫn trợ lý cũ và API có chỉ thị noindex. Không triển khai thư mục nguồn lên dịch vụ tĩnh công khai.

