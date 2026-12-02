# PEER-SAFE

> **Nền tảng can thiệp đồng đẳng đa tầng PEER-SAFE 2.0** tích hợp công nghệ số phòng ngừa dụ dỗ, thao túng tâm lý và bắt cóc trực tuyến cho học sinh THPT.

Hệ thống được thiết kế theo **kiến trúc tách biệt Frontend & Backend**, sử dụng **Node.js + Express phân lớp (Modular Architecture)**, kết nối **MySQL / TiDB Cloud Serverless qua tệp `.env`** và mã hóa **AES-256-GCM** cho toàn bộ hồ sơ SOS ẩn danh 2 chiều.

---

## 1. Kiến trúc thư mục

```text
PEER-SAFE/
├── backend/                     # Backend REST API chuẩn Node.js (Express)
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── server.js            # Khởi tạo DB & chạy HTTP server
│       ├── app.js               # Helmet, CORS, Rate Limit, Router
│       ├── config/env.js        # Đọc & quản lý cấu hình từ .env
│       ├── db/
│       │   ├── index.js         # Factory: MySQL/TiDB Cloud hoặc JSON offline
│       │   ├── mysqlStore.js    # Driver mysql2 + TLS VerifyFull + tự tạo DB & bảng
│       │   ├── schema.sql       # Schema SQL chuẩn MySQL 8 / TiDB Cloud
│       │   └── fileStore.js     # Dự phòng chạy offline / WiFi lớp học
│       ├── middleware/          # Auth (Bearer JWT), Rate Limit, Error Handler
│       ├── services/            # Nghiệp vụ (Auth, Report AES-256-GCM, Progress, Log, Ambassador)
│       ├── controllers/         # Xử lý HTTP Request/Response
│       ├── routes/              # Định tuyến /api/*
│       └── utils/               # Mã hóa AES-256-GCM, JWT HS256, Validators
├── frontend/                    # Frontend tĩnh độc lập (Deploy riêng lên Vercel/Netlify)
│   ├── config.js                # Cấu hình PEERSAFE_API_BASE khi tách domain BE/FE
│   ├── vercel.json              # Routing sạch cho Vercel
│   ├── index.html               # Cổng Học sinh (6 phân hệ)
│   ├── admin.html               # Cổng Quản trị Giáo viên & Tổ Tư vấn
│   ├── standee.html             # Standee QR máy chiếu (F11) / in A4
│   ├── manifest.json & sw.js    # Hỗ trợ cài đặt PWA trên điện thoại
│   └── icon.svg, hero_bg.jpg
├── .env.example                 # Mẫu cấu hình TiDB Cloud / MySQL & bảo mật
├── docker-compose.yml           # Chạy đồng bộ MySQL 8 + Backend
├── render.yaml                  # Blueprint triển khai 1-chạm lên Render.com
└── package.json                 # Script quản lý toàn dự án
```

---

## 2. Cơ sở dữ liệu TiDB Cloud / MySQL qua `.env`

Backend hỗ trợ **2 chế độ lưu trữ tự động**:
1. **Chế độ Production (TiDB Cloud / MySQL 8)**: Điền `DB_HOST`, `DB_PORT`, `DB_NAME=peer_safe`, `DB_USER`, `DB_PASS`, `DB_SSL=VerifyFull` trong `.env`. Khi khởi động, Backend sẽ **tự động tạo database `peer_safe` riêng biệt** (không đụng chạm database HRM hiện có trên cùng cluster) và tạo 3 bảng:
   - `sos_reports` (nội dung & ảnh bằng chứng mã hóa **AES-256-GCM**, cột `LONGTEXT`)
   - `student_progress` (tiến độ chuyên đề, điểm game, huy hiệu)
   - `system_logs` (nhật ký ẩn danh)
2. **Chế độ Offline / Lớp học**: Nếu để trống `DB_HOST`, hệ thống tự lưu vào `backend/data/db.json` (vẫn mã hóa **AES-256-GCM**).

Sao chép mẫu cấu hình trước khi chạy:
```bash
cp .env.example .env
```

---

## 3. Chạy cục bộ (Local / WiFi lớp học)

```bash
npm run install:backend
npm start
```

Hoặc chạy kèm **MySQL 8 bằng Docker**:
```bash
docker compose up --build
```

Các đường dẫn truy cập (mặc định cổng `8080`):
- **Cổng Học sinh**: `http://localhost:8080/`
- **Cổng Quản trị GV**: `http://localhost:8080/admin`
- **Standee QR Máy chiếu**: `http://localhost:8080/qr`
- **Kiểm tra API Health**: `http://localhost:8080/api/health`

Tài khoản mặc định (hãy đổi trong `.env` / Environment Variables khi đẩy online):
- Tổ Tư vấn: `admin` / `PeerSafe@2026`
- GVCN / BGH: `gvcn` / `TuVan@2026`
- Mã Đại sứ SafePeer Tầng 2: `DAISU2026` hoặc `SAFEPEER`

---

## 4. Triển khai Online (Tách riêng hoặc Gộp)

### Cách A — Triển khai tách riêng chuẩn hiện đại (Khuyến nghị)
1. **Database**: Dùng sẵn **TiDB Cloud** với `DB_NAME=peer_safe` (tự tạo database riêng khi BE khởi động).
2. **Backend (Render.com)**:
   - Kết nối repo GitHub bằng Blueprint (`render.yaml`).
   - Điền `DB_HOST`, `DB_PORT=4000`, `DB_NAME=peer_safe`, `DB_USER`, `DB_PASS`, `DB_SSL=VerifyFull`.
   - Đặt `SERVE_FRONTEND=false` và `CORS_ORIGIN=https://<domain-fe-cua-ban>`.
3. **Frontend (Vercel / Netlify)**:
   - Chọn Root Directory là `frontend`.
   - Trong `frontend/config.js`, đặt `window.PEERSAFE_API_BASE = 'https://<domain-render-cua-ban>';`.

### Cách B — Triển khai nhanh 1 dịch vụ trên Render.com
- Giữ nguyên `SERVE_FRONTEND=true` trong `render.yaml`, chỉ cần điền thông tin kết nối TiDB Cloud (`DB_HOST`, `DB_USER`, `DB_PASS`) vào Environment Variables trên Render.
