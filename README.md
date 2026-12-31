# DAYCARE – Hệ thống quản lý đón trả trẻ

Dự án cuối môn NodeJS & React Native: website quản trị + ứng dụng Android dùng chung Express REST API và MongoDB.

## Công nghệ
- Backend: Node.js, Express, Mongoose, JWT, bcryptjs, express-validator.
- Website: EJS, HTML/CSS/JavaScript, Bootstrap icons qua CSS tự viết, responsive.
- Android: React Native + Expo, React Navigation, Axios, Expo SecureStore.
- CSDL: MongoDB.

## Vai trò
- `admin`: toàn quyền quản lý.
- `staff`: quản lý hồ sơ trẻ, nhật ký, bàn giao; xem danh sách người đón.
- `parent`: chỉ xem hồ sơ trẻ được liên kết, đăng ký người đón, xem nhật ký và xác nhận bàn giao.

## Cấu trúc
```text
FinalExam/
├── backend/       # Express MVC + website + REST API
├── mobile/        # React Native Expo Android
├── README.md
└── DOC.md         # Database + API contract + kiểm thử
```

## 1. Chạy backend
Yêu cầu Node.js 20+ và MongoDB local hoặc MongoDB Atlas.

```bash
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```
Windows PowerShell: `Copy-Item .env.example .env`.
Sửa `MONGODB_URI` trong `.env` nếu dùng Atlas. Website: http://localhost:3000
API: http://localhost:3000/api

Tài khoản demo sau seed:
- Admin: `admin@daycare.local` / `Admin123!`
- Nhân viên: `staff@daycare.local` / `Staff123!`
- Phụ huynh: `parent@daycare.local` / `Parent123!`

Đây là tài khoản dữ liệu mẫu, hãy đổi mật khẩu trước khi triển khai thật.

## 2. Chạy Android
```bash
cd mobile
npm install
npx expo start
```
- Android Emulator: cấu hình `API_URL` trong `mobile/src/config.js` thành `http://10.0.2.2:3000/api`.
- Điện thoại thật: dùng IP LAN của máy chạy backend, ví dụ `http://192.168.1.10:3000/api`; điện thoại và máy tính cùng Wi-Fi.
- Không dùng `localhost` trên điện thoại thật.
- Quét QR bằng Expo Go. SecureStore lưu token cục bộ.

## 3. Kiểm thử
Import `backend/postman/Daycare.postman_collection.json` vào Postman. API cần Bearer JWT; đăng nhập trước và copy token vào biến `token`.
Chạy `npm run seed` để tạo dữ liệu mẫu (chỉ chạy trên database demo; seed xóa dữ liệu nghiệp vụ/tài khoản của database đang cấu hình).

## 4. Lưu ý triển khai
- Thiết lập `NODE_ENV=production`, `JWT_SECRET` mạnh, `MONGODB_URI` riêng, HTTPS.
- Không commit `.env`, token, mật khẩu thật.
- Dùng HTTPS khi phát hành. Cookie website bật `secure` trong production.
- Dự án là nền tảng học tập; trước khi dùng tại cơ sở mầm non thật cần rà soát pháp lý, quyền riêng tư trẻ em, sao lưu, phân quyền và quy trình xác minh danh tính người đón.

## 5. Build APK
Cài EAS CLI và đăng nhập Expo:
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```
APK tải từ liên kết build do EAS cung cấp. Cần cấu hình `eas.json` và tài khoản Expo.
