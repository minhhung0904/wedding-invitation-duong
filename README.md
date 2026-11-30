# Thiệp cưới online · Quang Dương ❤ Thuỳ Dương

Bản dựng lại của thiệp cưới gốc trên CineLove: cùng bố cục, toạ độ, màu sắc, cỡ chữ và hiệu ứng xuất hiện. Frontend dùng Vite + React + TypeScript + SCSS. Backend dùng Node + Express + MongoDB, nằm trong thư mục `server/`, lưu lời chúc và xác nhận tham dự.

## Hai thiệp: nhà trai và nhà gái

| Đường dẫn | Thiệp |
| --- | --- |
| `/qd-td` (và `/`) | Thiệp nhà trai, giống thiệp gốc |
| `/td-qd` | Thiệp nhà gái: tên Thuỳ Dương và nhà gái đứng trước, "Bữa tiệc chung vui" tổ chức tại tư gia nhà gái (Xóm Yên Sơn 1, xã Đô Lương, tỉnh Nghệ An) |

Phần khác nhau giữa hai thiệp nằm trong `src/invitation.ts`. Địa chỉ nhà gái là `BRIDE_HOME_ADDRESS` trong `src/const.ts`.

## Cách hoạt động

Thiệp được thiết kế trên một khung cố định rộng 500px, cao 6577px, giống như thiệp gốc. Mỗi chữ hoặc ảnh được đặt ở đúng toạ độ của thiệp gốc. Khung này tự co giãn theo bề ngang màn hình.

| Thư mục / file | Nội dung |
| --- | --- |
| `src/const.ts` | Toàn bộ chữ trên thiệp, địa chỉ, link chỉ đường, tài khoản mừng cưới, nhạc, chế độ tự cuộn |
| `src/images/` | Ảnh cưới |
| `src/component/canvas` | Khung thiệp và các khối dựng hình `Box`, `Text`, `Photo` (toạ độ, hiệu ứng) |
| `src/component/hero`, `family`, `events`, `story`, `calendar`, `album`, `rsvp`, `thanks` | Từng phần của thiệp, xếp từ trên xuống dưới |
| `src/component/toolbar` | Thanh dưới cùng trên điện thoại (Gửi lời chúc, Bắn tim), cột nút trên máy tính (Lời chúc, Quà mừng, Chia sẻ, Mã QR), nút lên/xuống |
| `src/component/wishSidebar` | Cột lời chúc bên phải trên máy tính: danh sách lời chúc và ô gửi |
| `src/wishStore.ts` | Danh sách lời chúc dùng chung cho cột bên phải, ô gửi trên điện thoại và các lời chúc bay trong thiệp |
| `public/music.mp3` | Nhạc nền "Váy Cưới" của Kai Đinh x ERIK |

## Chạy thử trên máy

```bash
npm install
cp .env.example .env   # rồi điền giá trị (xem giải thích trong file)
npm run dev:server     # backend: http://localhost:4000
npm run dev            # thiệp:   http://localhost:3000 (lệnh gọi /api tự chuyển sang backend)
```

- Nếu chưa điền `MONGODB_URI`, backend dùng **bộ nhớ tạm**: chạy thử được, nhưng tắt server là mất dữ liệu.
- Chạy giống khi đã đưa lên mạng: `npm run build && npm start`. Khi đó một server ở cổng 4000 phục vụ cả thiệp lẫn API.

## Mời từng khách: khu quản trị `/admin`

| Đường dẫn | Chức năng |
| --- | --- |
| `/admin` | Đăng nhập (tài khoản `admin` / `Abc@1234`). Đăng nhập xong tự chuyển tới trang chức năng đầu tiên |
| `/admin/link-thiep` | Lấy link thiệp cho khách: nhập từng tên, hoặc nhập hàng loạt từ file Excel (`.xlsx`) / CSV |
| `/admin/xac-nhan` | Thống kê và danh sách xác nhận tham dự: lọc theo nhà trai/nhà gái, có/không tham dự; xoá; tải Excel |
| `/admin/loi-chuc` | Danh sách lời chúc: lọc, tìm kiếm, ẩn/hiện trên thiệp, xoá, tải Excel |

Mọi đường dẫn `/admin/...` đều yêu cầu đăng nhập. Muốn thêm trang chức năng mới thì thêm một phần tử vào `src/admin/routes.tsx`.

**Nhập hàng loạt từ Excel:**
1. Bấm "Tải file mẫu", điền cột **Tên khách**. Có thể điền thêm cột **Thiệp** ("Nhà trai" hoặc "Nhà gái") và cột **Ghi chú**. Dòng nào để trống cột Thiệp thì lấy theo lựa chọn trên trang.
2. Bấm "Chọn file Excel". Trang sẽ tạo link cho từng khách. Tên trùng vẫn giữ nguyên và vẫn được lưu bình thường, nên dùng cột Ghi chú để phân biệt (vd: bạn đại học, đồng nghiệp).
3. Bấm "Tải file Excel có link" để nhận file có các cột STT, Tên khách, Ghi chú, Thiệp, Link thiệp, Lời mời.

Link có dạng `/qd-td?khach=Tên` hoặc `/td-qd?khach=Tên`. Dòng "QUÝ KHÁCH" trên thiệp sẽ đổi thành tên khách, ví dụ "Chị lan và gia đình". Thiệp chỉ viết hoa chữ cái đầu, vì font của dòng này hiển thị chữ HOA thành kiểu uốn lượn.

- **Tên miền của link:** đặt bằng biến môi trường `VITE_SITE_URL`. Để trống thì dùng tên miền đang mở trang.
- **Tài khoản admin:** đặt bằng biến `ADMIN_USERNAME` và `ADMIN_PASSWORD` của backend. Đăng nhập được kiểm tra trên máy chủ, mỗi phiên dùng được 12 giờ.

## Backend: API

| Phương thức | Đường dẫn | Dùng cho |
| --- | --- | --- |
| GET | `/api/wishes` | Lời chúc đang hiển thị (không gồm lời chúc bị ẩn) |
| POST | `/api/wishes` | Khách gửi lời chúc |
| POST | `/api/rsvp` | Khách gửi xác nhận. Cùng một trình duyệt gửi lại thì cập nhật bản cũ, không tạo bản mới |
| POST | `/api/admin/login` | Đăng nhập, trả về token |
| GET, PATCH, DELETE | `/api/admin/wishes[/:id]` | Xem, ẩn/hiện, xoá lời chúc (cần token) |
| GET, DELETE | `/api/admin/rsvps[/:id]` | Xem, xoá xác nhận (cần token) |

Mọi dữ liệu gửi lên đều được kiểm tra độ dài và giá trị hợp lệ. Mỗi địa chỉ IP gửi được tối đa 20 lời chúc và 30 xác nhận mỗi phút.

## Đưa lên Render

1. **Tạo MongoDB miễn phí:** vào [MongoDB Atlas](https://www.mongodb.com/atlas), tạo cluster M0 và một user. Ở mục *Network Access*, thêm `0.0.0.0/0`, vì Render không có IP cố định. Lấy chuỗi kết nối dạng `mongodb+srv://…`.
2. **Đưa code lên GitHub,** rồi trên Render chọn **New → Blueprint** và chọn repo này. Render sẽ đọc file `render.yaml`.
3. **Điền các biến môi trường** khi được hỏi:
   - `MONGODB_URI`
   - `ADMIN_PASSWORD`
   - `VITE_SITE_URL`: tên miền Render cấp, ví dụ `https://thiep-cuoi.onrender.com`

   `AUTH_SECRET` được Render tạo tự động.
4. **Chờ Render build xong** là xong. Thiệp ở `/qd-td` và `/td-qd`, trang quản trị ở `/admin`.
5. **Giữ cho server không "ngủ"** (gói miễn phí của Render ngủ sau khoảng 15 phút không có ai truy cập, lần mở đầu tiên sau đó mất 30–60 giây):
   tạo tài khoản miễn phí ở [UptimeRobot](https://uptimerobot.com) (hoặc [cron-job.org](https://cron-job.org)), thêm một monitor kiểu **HTTP(s)**,
   địa chỉ `https://<tên-miền>/api/health`, chu kỳ **5 phút**. Server được gọi đều đặn nên không ngủ; UptimeRobot còn gửi email nếu thiệp bị lỗi.
   Giờ chạy miễn phí hằng tháng của Render đủ cho 1 dịch vụ chạy liên tục — đừng tạo thêm dịch vụ miễn phí khác trong cùng tài khoản.

> `VITE_SITE_URL` được đọc lúc build. Nếu tên miền Render cấp khác với giá trị đã điền (vd. có thêm đuôi ngẫu nhiên), sửa lại biến này rồi bấm **Manual Deploy → Deploy latest commit** để build lại.
