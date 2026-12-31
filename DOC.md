# DOC.md – Thiết kế hệ thống DAYCARE

## 1. Phạm vi nghiệp vụ
- Hồ sơ trẻ: thông tin cơ bản, lớp, ghi chú dị ứng/y tế (chỉ người có quyền mới xem).
- Người được phép đón: họ tên, quan hệ, số điện thoại, giấy tờ định danh dạng tham chiếu, trạng thái duyệt.
- Nhật ký sinh hoạt: ngày, bữa ăn, giấc ngủ, hoạt động, sức khỏe, ghi chú.
- Bàn giao: trẻ, người đón, nhân viên giao, thời điểm, trạng thái và xác nhận của phụ huynh.
- Tài khoản: admin, staff, parent; phụ huynh được liên kết với một hoặc nhiều trẻ.

## 2. Mô hình dữ liệu (MongoDB collections)
1. `users`: name, email, passwordHash, role, children[].
2. `children`: fullName, dateOfBirth, className, parentIds[], notes, active.
3. `pickupauthorizations`: childId, parentId, fullName, relationship, phone, idReference, status, validFrom, validTo.
4. `dailylogs`: childId, date, meals, nap, activities, health, note, createdBy.
5. `handovers`: childId, authorizationId, parentId, staffId, direction, occurredAt, note, parentConfirmedAt.

Tối thiểu 3 collection nghiệp vụ không tính tài khoản: dự án có 4.

## 3. Phân quyền
- Admin/staff: truy cập nghiệp vụ theo vai trò.
- Parent: chỉ truy cập trẻ có `parentIds` chứa user ID hoặc `users.children` chứa child ID; chỉ đăng ký người đón cho trẻ của mình; chỉ xác nhận bàn giao liên quan trẻ của mình.
- Backend luôn kiểm tra quyền; không tin childId/parentId do client gửi.

## 4. API Contract
Header bảo vệ: `Authorization: Bearer <JWT>`. JSON UTF-8.
Lỗi chung: `400` dữ liệu sai; `401` chưa đăng nhập/token sai; `403` không đủ quyền; `404` không tìm thấy/không thuộc quyền; `500` lỗi máy chủ.

| Method | Endpoint | Vai trò | Chức năng |
|---|---|---|---|
| POST | `/api/auth/login` | public | Đăng nhập, trả token |
| GET | `/api/auth/me` | all | Tài khoản hiện tại |
| GET | `/api/dashboard` | all | Thống kê theo quyền |
| GET | `/api/children` | all | Danh sách trẻ theo quyền; tìm `q`, lọc `className` |
| POST | `/api/children` | admin, staff | Tạo hồ sơ |
| GET | `/api/children/:id` | all | Chi tiết trẻ theo quyền |
| PUT | `/api/children/:id` | admin, staff | Sửa hồ sơ |
| DELETE | `/api/children/:id` | admin | Xóa hồ sơ |
| GET | `/api/authorizations` | all | Danh sách người đón theo quyền |
| POST | `/api/authorizations` | parent, admin, staff | Đăng ký người đón |
| GET | `/api/authorizations/:id` | all | Chi tiết đăng ký |
| PUT | `/api/authorizations/:id` | parent(owner), admin, staff | Sửa thông tin; phụ huynh chỉ bản ghi pending |
| PATCH | `/api/authorizations/:id/status` | admin, staff | Duyệt/từ chối |
| DELETE | `/api/authorizations/:id` | parent(owner), admin | Hủy đăng ký |
| GET | `/api/daily-logs` | all | Nhật ký; lọc childId/date |
| POST | `/api/daily-logs` | admin, staff | Tạo nhật ký |
| GET | `/api/daily-logs/:id` | all | Chi tiết nhật ký |
| PUT | `/api/daily-logs/:id` | admin, staff | Sửa nhật ký |
| DELETE | `/api/daily-logs/:id` | admin | Xóa nhật ký |
| GET | `/api/handovers` | all | Lịch sử bàn giao |
| POST | `/api/handovers` | admin, staff | Ghi nhận giao/đón |
| GET | `/api/handovers/:id` | all | Chi tiết bàn giao |
| PATCH | `/api/handovers/:id/confirm` | parent(owner) | Phụ huynh xác nhận |
| GET | `/api/users` | admin | Danh sách tài khoản |

## 5. Luồng dữ liệu
Website / Android → HTTPS Express REST API → middleware xác thực & phân quyền → Controller → Mongoose Model → MongoDB. Android không kết nối trực tiếp MongoDB.

## 6. Kịch bản kiểm thử nghiệm thu
1. Đăng nhập website và Android cùng tài khoản, quyền giống nhau.
2. Staff tạo hồ sơ trẻ trên website; parent được liên kết nhìn thấy trên Android.
3. Parent tạo đăng ký người đón; staff duyệt; danh sách hai nền tảng cập nhật.
4. Staff tạo nhật ký; parent xem nhật ký của trẻ mình.
5. Staff ghi nhận bàn giao; parent xác nhận; website xem trạng thái xác nhận.
6. Gửi thiếu `fullName` khi POST: nhận 400.
7. ID không tồn tại: nhận 404.
8. Parent A gọi dữ liệu trẻ Parent B: nhận 404/403, không lộ dữ liệu.
9. Tắt mạng Android: app hiển thị thông báo lỗi, không crash.

## 7. Thiết bị Android
Expo SecureStore dùng lưu JWT cục bộ. Đây là tính năng lưu trữ an toàn phù hợp yêu cầu tính năng thiết bị.
