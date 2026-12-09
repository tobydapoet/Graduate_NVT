# Thiệp mời tốt nghiệp

React + Vite, backend Node.js/Express. Yêu cầu Node.js 20.19+ hoặc 22.12+.

## Chạy trên máy

```sh
npm install
npm run dev
```

Mở http://localhost:3000. Frontend và API dùng chung cổng, không cần cấu hình CORS.

### Windows báo `spawn UNKNOWN` ở `vite:esbuild`

Máy này chặn `esbuild.exe` bằng Group Policy. Dự án dùng alias `esbuild` trỏ đến `esbuild-wasm` và override để Vite dùng cùng bản WebAssembly, không cần chạy executable native của esbuild. Biên dịch có thể chậm hơn bản native. Sau khi cập nhật mã nguồn, chạy `npm install` rồi khởi động lại `npm run dev`.

## Thay nội dung

Sửa `src/event.js`: tên, trường, ngành, ngày giờ, địa điểm, lời mời và lịch trình. Thời gian có múi giờ +07:00. Điền `mapQuery` bằng địa chỉ thực để bật liên kết bản đồ. Sau khi sửa thông tin thật, đổi `demo` thành `false` để ẩn thông báo thiệp mẫu. Đổi tiêu đề trong `index.html` nếu cần.

## Xác nhận tham dự

POST `/api/rsvp` nhận `{name, attendance: "yes" | "no", guests: 1..5, message}`. Dữ liệu ghi nối tiếp vào `server/data/rsvps.jsonl` (mỗi dòng là một JSON). Người không đến được ghi số khách bằng 0. Không có API công khai để đọc thông tin khách. Giới hạn 10 yêu cầu/phút/IP, có kiểm tra dữ liệu ở server. Tệp dữ liệu bị loại khỏi Git.

## Kết nối Supabase

1. Trong Supabase SQL Editor, chạy `supabase/migrations/202612030001_create_rsvps.sql` một lần để tạo bảng `rsvps`. Bảng bật RLS và không cấp quyền truy cập cho trình duyệt.
2. Copy `.env.example` thành `.env` ở thư mục dự án. Điền `SUPABASE_URL` bằng Project URL và `SUPABASE_SECRET_KEY` bằng secret key dạng `sb_secret_...` trong Settings → API Keys. Key chỉ dùng ở backend; không thêm tiền tố `VITE_` và không đưa vào Git.
3. Khởi động lại `npm run dev` (hoặc `npm start` sau khi build). Gửi xác nhận qua form rồi kiểm tra bảng `rsvps` trong Supabase Table Editor.

Backend tự đọc `.env`. Khi cả hai biến trống, ứng dụng vẫn lưu JSONL như trước. Khi đã cấu hình Supabase, lỗi cơ sở dữ liệu sẽ trả lỗi về form, không tự chuyển sang file. Dữ liệu JSONL cũ không được tự nhập vào Supabase. Chưa thể xác minh kết nối thật nếu chưa điền cấu hình và chạy SQL trên project.

Tài liệu API key: https://supabase.com/docs/guides/getting-started/api-keys

## Chạy production

```sh
npm run build
npm start
```

Máy chủ mặc định chỉ nghe localhost, cổng 3000 (hoặc biến môi trường PORT). Khi triển khai trên VPS, dùng reverse proxy HTTPS đến cổng này; giữ ứng dụng chạy bằng trình quản lý tiến trình. Khi dùng container/hosting cần lắng nghe bên ngoài, thay địa chỉ bind bằng `0.0.0.0` và cấu hình firewall. Cần ổ đĩa lưu trữ bền vững cho `server/data`; không dùng filesystem tạm thời/serverless để lưu RSVP. Sao lưu file trước khi cập nhật. Nếu mở công khai quy mô lớn, bổ sung cơ sở dữ liệu, bảo vệ spam và chính sách dữ liệu phù hợp. Chưa triển khai hosting trong phiên này.

`npm test` kiểm tra xác thực dữ liệu RSVP. Font Google có font dự phòng khi mất mạng. Chức năng thêm lịch tải file .ics.
