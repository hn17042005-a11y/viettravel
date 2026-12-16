# ✈️ VietTravel Enterprise Platform - OWASP Top 10 Security Lab

> **Đồ án môn học:** An Toàn Ứng Dụng Web  
> **Kiến trúc tiêu chuẩn:** Chuẩn Doanh nghiệp 3 Lớp (Layered Architecture) + Feature-Based Frontend  
> **Công nghệ:** ReactJS (Vite + React Router) + NodeJS (Express MVC) + SQLite

---

## 🏢 Kiến Trúc Doanh Nghiệp (Enterprise Architecture)

Dự án được tái cấu trúc hoàn toàn theo đúng các tiêu chuẩn thiết kế phần mềm tại doanh nghiệp:

### 1. Phía Backend (NodeJS + Express): Kiến trúc 3 Lớp (3-Tier Layered MVC)
```text
server/
├── database/                   # SQLite database (travel.db)
├── src/
│   ├── config/                 # Cấu hình môi trường (env.config.js) & Singleton Database
│   ├── constants/              # Định nghĩa HTTP Status Codes, Roles, Security Constants
│   ├── controllers/            # Thin Controllers: Tiếp nhận HTTP Request, gọi Service & trả về ApiResponse
│   ├── services/               # Business Logic Layer: Xử lý logic nghiệp vụ, đối soát Secure vs Vulnerable
│   ├── repositories/           # Data Access Layer (DAL): Độc quyền thao tác trực tiếp với cơ sở dữ liệu
│   ├── middlewares/            # Auth JWT, RBAC Middleware, Rate Limiter, Error Handling, Security Mode
│   ├── routes/                 # Định tuyến API phân theo module (Auth, Tours, Bookings, System, Lab)
│   ├── utils/                  # ApiResponse, ApiError, Structured Logger, AES-256 Crypto & Sanitizer
│   ├── app.js                  # Cấu hình Express App, Middlewares Pipeline
│   └── server.js               # Điểm khởi động Server & Graceful Shutdown (SIGTERM, SIGINT)
├── .env                        # File biến môi trường
└── .env.example                # Template biến môi trường mẫu
```

### 2. Phía Frontend (ReactJS): Kiến trúc Theo Tính Năng (Feature-Based / Screaming Architecture)
```text
client/
├── src/
│   ├── api/                    # Centralized Axios Client (Interceptors tự động bắt token, header) & Endpoints
│   ├── constants/              # Định nghĩa Roles, Security Modes, Storage Keys
│   ├── components/
│   │   ├── common/             # Atomic Reusable UI (Button, Input, Badge, Card)
│   │   └── layout/             # Layout chuẩn (Navbar, Footer, SecurityBanner, MainLayout)
│   ├── features/               # Phân chia theo module tính năng nghiệp vụ:
│   │   ├── auth/               # LoginPage, authService
│   │   ├── tours/              # TourListPage, TourDetailPage, tourService, TourCard
│   │   ├── bookings/           # BookingListPage, bookingService
│   │   └── admin/              # AdminToursPage, AdminSystemToolsPage, AdminSecurityPage
│   ├── context/                # AuthContext (quản lý phiên), SecurityContext (đồng bộ mode từ server)
│   ├── routes/                 # AppRoutes, ProtectedRoute, AdminRoute (Guards)
│   └── utils/                  # Currency & Date Formatters
```

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy

### 1. Khôi phục / Nạp dữ liệu mẫu
Cơ sở dữ liệu SQLite được đặt tại `server/database/travel.db`. Để nạp mới hoặc reset lại dữ liệu bất kỳ lúc nào:
```bash
npm run seed
```

### 2. Khởi chạy toàn bộ hệ thống
Tại thư mục gốc của đồ án, chỉ cần chạy một lệnh duy nhất:
```bash
npm run dev
```
* **Frontend UI (ReactJS):** [http://localhost:5174](http://localhost:5174)
* **Backend API (NodeJS Express):** [http://localhost:5000/api/v1](http://localhost:5000/api/v1)

---

## 👥 Danh Sách Tài Khoản Thử Nghiệm

| Tên Đăng Nhập | Mật Khẩu | Vai Trò (Role) | Dữ Liệu Sở Hữu |
| :--- | :--- | :--- | :--- |
| **admin** | `admin123` | **Quản Trị Viên (Admin)** | Toàn quyền quản trị hệ thống, thêm/xóa tour |
| **nguyenvana** | `password123` | **Khách Hàng (Customer)** | Sở hữu Hóa đơn/Vé tour số **#101** |
| **tranthib** | `password123` | **Khách Hàng (Customer)** | Sở hữu Hóa đơn/Vé tour số **#102** |

---

## 🔐 Trang Khách Hàng & Trang Quản Trị

* **Trang khách hàng**:
  * `/` – Danh sách và tìm kiếm Tour du lịch.
  * `/transports` – **Mục riêng: Đặt vé máy bay, tàu hỏa & xe Limousine VIP** (tìm kiếm theo nơi đi/đến, hãng bay, đặt chỗ & xuất vé).
  * `/tours/:id` – Chi tiết chuyến đi và đánh giá nhận xét.
  * `/bookings` – **Quản lý vé & hóa đơn**: Hỗ trợ xem cả Vé Tour và Vé Máy Bay/Phương Tiện đã đặt (kèm kịch bản tra cứu IDOR demo).
  * `/login`, `/register` – Đăng nhập, đăng ký tài khoản.
* **Trang quản trị** (`/admin`, layout riêng có sidebar):
  * `/admin/analytics` – **Trực quan hoá dữ liệu kinh doanh (Business & Travel Analytics)**: Báo cáo trực quan đa chiều với Recharts gồm Doanh thu (Area/Line/Bar), Lượng vé, Cơ cấu điểm đến (Donut), Top Tour bán chạy (Bar Chart) và Tỷ lệ chuyển đổi booking.
  * `/admin/tours` – Quản lý tour (thêm, sửa, xóa).
  * `/admin/system` – Công cụ hệ thống (Ping máy chủ đối tác, test Exception, chuyển hướng đối tác).
  * `/admin/security` – **Bảo mật hệ thống**: bật/tắt chế độ SECURE ↔ VULNERABLE, reset database, tài khoản thử nghiệm và kịch bản demo 10 lỗ hổng (kèm payload để sao chép).
* **Chế độ bảo mật là cấu hình chung của toàn hệ thống**, lưu trên server (bảng `settings` trong SQLite), chỉ admin đổi được qua `PUT /api/v1/admin/security-mode`. Mọi trình duyệt/tài khoản dùng chung một chế độ; header do client gửi lên bị bỏ qua.
* Các API `/api/v1/admin/*` luôn xác thực JWT chặt chẽ + kiểm tra role admin trong database, **kể cả ở chế độ VULNERABLE** (để không ai giả token tự tắt bảo mật).

---

## 🛡️ Bảng Đối Chiếu 10 Lỗ Hổng OWASP Trên Hệ Thống

| STT | Lỗ Hổng (OWASP) | Nghiệp Vụ Trên Web | Tấn Công (Vulnerable Mode) | Phòng Thủ Chuẩn Doanh Nghiệp (Secure Mode) |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Injection (SQLi & OS Command)** | • **Tìm kiếm tour** (Trang chủ)<br>• **Kiểm tra ping máy chủ đối tác** (Admin) | • Nhập `%' OR 1=1 --` để xem toàn bộ tour VIP nội bộ ẩn.<br>• Nhập `127.0.0.1 & whoami` để thực thi shell command. | • **Repository Layer** dùng Parameterized Queries (Prepared Statements).<br>• Dùng Whitelist Regex kiểm tra hostname hợp lệ. |
| **2** | **Cross-Site Scripting (XSS)** | **Đánh giá / Review chuyến đi** (Chi tiết tour) | Nhập vào ô bình luận:<br>`<img src=x onerror="alert('XSS Exploit! Token: ' + localStorage.getItem('viettravel_auth_token'))">` | **Service Layer** lọc sạch mã độc HTML bằng `escapeHtml`, React escape JSX an toàn. |
| **3** | **Broken Authentication** | **Đăng nhập & Quản lý phiên** | Thử brute-force mật khẩu sai liên tục nhiều lần. | Áp dụng `express-rate-limit` (5 lần sai/15 phút), JWT có thời gian hết hạn (`expiresIn: 2h`), hash mật khẩu bằng Bcrypt có Salt. |
| **4** | **IDOR** | **Xem vé & hóa đơn** (`/bookings`) | Đăng nhập tài khoản `nguyenvana` (vé `#101`), gõ mã vé `#102` vào ô tra cứu để xem trộm thông tin của `tranthib`. | **Service Layer** kiểm tra quyền sở hữu: `booking.user_id === req.user.id`. Trả về `403 Forbidden` nếu không phải chủ sở hữu. |
| **5** | **CSRF** | **Hủy vé tour** (`/bookings`) | Trang web độc hại bên ngoài gửi request ngầm `POST /api/v1/bookings/101/cancel`. | Bắt buộc Custom Security Header `X-Requested-With: XMLHttpRequest` (không thể giả mạo qua form submit bên ngoài). |
| **6** | **Security Misconfiguration** | **Xử lý lỗi hệ thống** (Trang Admin) | Bấm nút *"Kích Hoạt Exception Để Test Lỗi"* tại trang Admin. | **Centralized Error Middleware** che giấu toàn bộ Stack Trace ở production, chỉ trả về thông báo lỗi thân thiện; áp dụng Helmet Security Headers. |
| **7** | **Insecure Cryptographic Storage** | **Lưu thẻ thanh toán & mật khẩu** | Đặt tour mới và quan sát cơ sở dữ liệu. | • Mật khẩu băm bằng **Bcrypt Salt**.<br>• Thẻ thanh toán mã hóa bằng **AES-256-CBC**, hiển thị che mặt nạ (`****-****-****-9012`). |
| **8** | **Failure to Restrict URL Access** | **Trang Quản Trị** (`/admin`) | Đăng nhập bằng khách thường (`nguyenvana`) — link quản trị bị ẩn trên menu — gõ thẳng `/admin/tours` và bấm **Xóa Tour**. | Áp dụng **RBAC Middleware** (`requireRole('admin')`) kiểm tra quyền hạn chặt chẽ ở Backend API. |
| **9** | **Insufficient Transport Layer** | **Đường truyền mạng** | Đăng nhập và truyền dữ liệu thẻ qua HTTP không mã hóa (Port 5000). | Cấu hình SSL/TLS (HTTPS) và bật cờ `Secure`, `HttpOnly` cho Cookie. |
| **10** | **Unvalidated Redirects** | **Chuyển hướng đối tác** (Trang Admin) | Bấm liên kết chuyển hướng với URL trỏ sang trang giả mạo: `/api/v1/system/redirect?url=https://phishing-travel-scam.com`. | **Service Layer** kiểm tra Whitelist danh sách domain đối tác tin cậy (chỉ cho phép Vietnam Airlines, Agoda...). |
