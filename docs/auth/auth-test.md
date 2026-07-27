# Tài liệu Test Cases Chi tiết Module Auth - TaskFi NestJS

Tài liệu này liệt kê toàn bộ các kịch bản kiểm thử (Test Cases), bao gồm dữ liệu đầu vào (**Input**) và kết quả kỳ vọng (**Expected Output / Response**) cho hệ thống Authentication & Authorization của dự án.

---

## 1. Đăng ký tài khoản (Sign Up - `POST /api/v1/auth/signup`)

| ID | Tên Kịch bản | Input | Output / Exception Kỳ vọng | Ghi chú / Trạng thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **SU-01** | Đăng ký thành công (User mới) | `email`: `"user1@example.com"`<br>`password`: `"Password123!"`<br>`full_name`: `"Nguyen Van A"` | `201 Created`<br>```json\n{\n  "status": "success",\n  "userId": "66a4f9...",\n  "email": "user1@example.com"\n}\n``` | Tạo User với `status: 'pending'`, `is_email_verified: false`. Sinh mã OTP `000000` (Dev). |
| **SU-02** | Đăng ký khi email đã tồn tại & đã verified | `email`: `"verified@example.com"`<br>`password`: `"Password123!"`<br>`full_name`: `"Nguyen Van A"` | `409 Conflict`<br>```json\n{\n  "statusCode": 409,\n  "message": "auth.error.USER_ALREADY_EXISTS"\n}\n``` | Không insert user mới. |
| **SU-03** | Đăng ký lại khi email đã tồn tại nhưng chưa verified | `email`: `"unverified@example.com"`<br>`password`: `"NewPassword123!"`<br>`full_name`: `"Nguyen Van B"` | `201 Created`<br>```json\n{\n  "status": "success",\n  "userId": "existing-id",\n  "email": "unverified@example.com"\n}\n``` | Cập nhật `password_hash`, `full_name` mới và tạo lại mã OTP `000000`. |
| **SU-04** | Đăng ký thiếu email bắt buộc | `password`: `"Password123!"`<br>`full_name`: `"Test"` | `400 Bad Request`<br>Validation Error: `email must be an email` | Class-validator chặn request. |
| **SU-05** | Sai định dạng Email | `email`: `"user@invalid-domain"`<br>`password`: `"Password123!"` | `400 Bad Request`<br>Message: `auth.error.INVALID_EMAIL_FORMAT` | Class-validator `isEmail` bắt lỗi. |
| **SU-06** | Mật khẩu quá ngắn (< 8 ký tự) | `email`: `"user@example.com"`<br>`password`: `"Pass1!"` | `400 Bad Request`<br>Message: `auth.error.PASSWORD_TOO_SHORT` | Class-validator `minLength` bắt lỗi. |
| **SU-07** | Mật khẩu thiếu chữ hoa | `email`: `"user@example.com"`<br>`password`: `"password123!"` | `400 Bad Request`<br>Message: `auth.error.PASSWORD_WEAK` | Class-validator `matches` regex bắt lỗi. |
| **SU-08** | Mật khẩu thiếu chữ thường | `email`: `"user@example.com"`<br>`password`: `"PASSWORD123!"` | `400 Bad Request`<br>Message: `auth.error.PASSWORD_WEAK` | Class-validator `matches` regex bắt lỗi. |
| **SU-09** | Mật khẩu thiếu chữ số | `email`: `"user@example.com"`<br>`password`: `"Password!!!"` | `400 Bad Request`<br>Message: `auth.error.PASSWORD_WEAK` | Class-validator `matches` regex bắt lỗi. |
| **SU-10** | Mật khẩu thiếu ký tự đặc biệt | `email`: `"user@example.com"`<br>`password`: `"Password123"` | `400 Bad Request`<br>Message: `auth.error.PASSWORD_WEAK` | Class-validator `matches` regex bắt lỗi. |
| **SU-11** | `full_name` chứa thẻ Script/HTML Injection | `email`: `"user@example.com"`<br>`password`: `"Password123!"`<br>`full_name`: `"<script>alert(1)</script>"` | `400 Bad Request`<br>Message: `auth.error.FULL_NAME_INVALID_CHARACTERS` | Regex `^[^<>]*$` chặn thẻ `<>`. |
| **SU-12** | `full_name` vượt quá 255 ký tự | `email`: `"user@example.com"`<br>`password`: `"Password123!"`<br>`full_name`: `"A"...x256` | `400 Bad Request`<br>Message: `auth.error.FULL_NAME_TOO_LONG` | Class-validator `maxLength` bắt lỗi. |
| **SU-13** | `full_name` chứa khoảng trắng dư thừa | `email`: `"user@example.com"`<br>`password`: `"Password123!"`<br>`full_name`: `"   John Doe   "` | `201 Created`<br>Payload processed: `full_name` = `"John Doe"` | `class-transformer` `Transform` tự động trim. |
| **SU-14** | Email dạng in hoa (Case Insensitivity) | `email`: `"USER1@EXAMPLE.COM"`<br>`password`: `"Password123!"` | `201 Created`<br>Payload processed: `email` = `"user1@example.com"` | `class-transformer` `Transform` tự động `toLowerCase()` tránh nhân bản record. |
| **SU-15** | Email chứa khoảng trắng thừa (Trim Input) | `email`: `"  user1@example.com  "`<br>`password`: `"Password123!"` | `201 Created`<br>Payload processed: `email` = `"user1@example.com"` | `class-transformer` `Transform` tự động `trim()`. |
| **RC-02** | Bấm Register 2 lần cùng lúc (Parallel Signup) | Gửi 2 request signup trùng email cùng lúc | 1 Request `201 Created`<br>1 Request `409 Conflict` | Unique index constraint trên field `email` của Mongo `users` collection. |

---

## 2. Xác thực Email bằng OTP (Verify Email - `POST /api/v1/auth/verify-email`)

| ID | Tên Kịch bản | Input | Output / Exception Kỳ vọng | Ghi chú / Trạng thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **VE-01** | Xác thực thành công | `email`: `"user1@example.com"`<br>`otp`: `"000000"` | `200 OK`<br>```json\n{\n  "status": "success",\n  "message": "auth.message.EMAIL_VERIFIED_SUCCESS"\n}\n``` | Đổi User `is_email_verified = true`, `status = 'active'`. Xóa OTP trong DB. |
| **VE-02** | Nhập sai mã OTP | `email`: `"user1@example.com"`<br>`otp`: `"999999"` | `400 Bad Request`<br>```json\n{\n  "statusCode": 400,\n  "message": "auth.error.INVALID_OTP"\n}\n``` | Phân biệt rõ lỗi mã OTP sai. |
| **VE-03** | Mã OTP đúng nhưng không thấy User trong DB | `email`: `"notfound@example.com"`<br>`otp`: `"000000"` | `400 Bad Request`<br>```json\n{\n  "statusCode": 400,\n  "message": "auth.error.USER_NOT_FOUND"\n}\n``` | Báo lỗi không tìm thấy người dùng. |
| **VE-04** | Mã OTP đã hết hạn (> 5 phút) | `email`: `"user1@example.com"`<br>`otp`: `"000000"` (quá 5 phút) | `400 Bad Request`<br>```json\n{\n  "statusCode": 400,\n  "message": "auth.error.EXPIRED_OTP"\n}\n``` | Tách biệt rõ ràng với `INVALID_OTP`. |
| **VE-05** | Xác thực cho Email đã verified rồi | `email`: `"verified@example.com"`<br>`otp`: `"000000"` | `400 Bad Request`<br>```json\n{\n  "statusCode": 400,\n  "message": "auth.error.EMAIL_ALREADY_VERIFIED"\n}\n``` | Tránh xử lý trùng lặp thừa. |
| **VE-06** | Tài khoản bị khóa / banned | `email`: `"blocked@example.com"`<br>`otp`: `"000000"` | `403 Forbidden`<br>```json\n{\n  "statusCode": 403,\n  "message": "auth.error.USER_BLOCKED"\n}\n``` | Chặn người dùng bị admin khoá. |
| **VE-07** | Định dạng OTP không hợp lệ | `email`: `"user1@example.com"`<br>`otp`: `"12345"` hoặc `"abc123"` | `400 Bad Request`<br>Message: `auth.error.INVALID_OTP_FORMAT` | Class-validator `Length` và `Matches` regex `^[0-9]{6}$` chặn ngay. |
| **RC-01** | Bấm Verify 2 lần cùng lúc (Parallel) | Gửi 2 request verify-email chính xác cùng thời điểm | 1 Request `200 OK`<br>1 Request `400 Bad Request` | Sử dụng atomic `findOneAndDelete` đảm bảo tính Transaction DB. |

---

## 3. Đăng nhập (Login - `POST /api/v1/auth/login`)

| ID | Tên Kịch bản | Input | Output / Exception Kỳ vọng | Ghi chú / Trạng thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **LG-01** | Đăng nhập thành công | `email`: `"user1@example.com"`<br>`password`: `"Password123!"` | `200 OK`<br>```json\n{\n  "token": "eyJhbGciOi...",\n  "refreshToken": "eyJhbGciOi..."\n}\n``` | Cập nhật `last_login_at = new Date()`. Cấp JWT chứa Payload Bitmask permissions (`wp`, `pp`). |
| **LG-02** | Email không tồn tại | `email`: `"fake@example.com"`<br>`password`: `"Password123!"` | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.INVALID_CREDENTIALS"\n}\n``` | Không cấp Token. |
| **LG-03** | Mật khẩu không chính xác | `email`: `"user1@example.com"`<br>`password`: `"WrongPass"` | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.INVALID_CREDENTIALS"\n}\n``` | So sánh Bcrypt thất bại. |
| **LG-04** | Tài khoản chưa xác thực Email | `email`: `"unverified@example.com"`<br>`password`: `"Password123!"` | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.EMAIL_NOT_VERIFIED"\n}\n``` | Yêu cầu phải verify email trước. |
| **LG-05** | Tài khoản bị khóa / banned / suspended | `email`: `"suspended@example.com"`<br>`password`: `"Password123!"` | `403 Forbidden`<br>```json\n{\n  "statusCode": 403,\n  "message": "auth.error.USER_BLOCKED"\n}\n``` | Kiểm tra `user.status` là `suspended`, `banned` hoặc `blocked`. |
| **LG-06** | Tài khoản đã bị xóa mềm (Soft Deleted) | `email`: `"deleted@example.com"`<br>`password`: `"Password123!"` | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.INVALID_CREDENTIALS"\n}\n``` | `findByEmail` tự động lọc bỏ record có `deletedAt != null`. |
| **LG-07** | Email dạng in hoa (Case Sensitivity) | `email`: `"USER1@EXAMPLE.COM"`<br>`password`: `"Password123!"` | `200 OK`<br>Trả về Token hợp lệ | `class-transformer` `Transform` tự động `toLowerCase()`. |
| **LG-08** | Email/Password chứa khoảng trắng dư thừa | `email`: `"  user1@example.com  "`<br>`password`: `"Password123!"` | `200 OK`<br>Trả về Token hợp lệ | `class-transformer` `Transform` tự động `trim()`. |
| **LG-09** | Thiếu email hoặc password / Sai format email | `email`: `""` hoặc `"invalid-email"` | `400 Bad Request`<br>Message Validation Error | Class-validator `isEmail` và `isNotEmpty` chặn request. |
| **LG-10** | Đăng nhập Đa thiết bị (Multi-device Login) | Login tài khoản A ở Device 1, sau đó Login tiếp ở Device 2 | `200 OK` cho cả 2 Device | Cả 2 Token đều active độc lập. Quản lý vô hiệu hóa theo từng token thông qua `TokenBlacklistRepository`. |

---

## 4. Làm mới Token (Refresh Token - `POST /api/v1/auth/refresh`)

| ID | Tên Kịch bản | Input | Output / Exception Kỳ vọng | Ghi chú / Trạng thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **RF-01** | Refresh thành công (Token Rotation) | `refreshToken`: `"<Valid_Refresh_Token>"` | `200 OK`<br>```json\n{\n  "token": "<New_Access_Token>",\n  "refreshToken": "<New_Refresh_Token>"\n}\n``` | Thu hồi Refresh Token cũ (thêm vào `TokenBlacklistRepository`). Cấp cặp Token mới. |
| **RF-02** | Refresh Token bị thu hồi (Blacklisted) | `refreshToken`: `"<Revoked_Refresh_Token>"` | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.REFRESH_TOKEN_REVOKED"\n}\n``` | Chặn truy cập từ token đã bị logout/rotate. |
| **RF-03** | Refresh Token hết hạn hoặc sai chữ ký | `refreshToken`: `"invalid.jwt.string"` | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.INVALID_REFRESH_TOKEN"\n}\n``` | JWT CheckToken thất bại. |
| **RF-04** | Thiếu Refresh Token trong body | `refreshToken`: `""` | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.REFRESH_TOKEN_MISSING"\n}\n``` | Thiếu đầu vào bắt buộc. |
| **RF-05** | Phát hiện tái sử dụng Token cũ (Reuse Attack) | Gửi lại `refreshToken` đã được rotate trước đó | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.TOKEN_REUSE_DETECTED"\n}\n``` | Đã bị cho vào Blacklist. Chặn truy cập ngay lập tức. |
| **RF-06** | User bị khóa tài khoản trước khi Refresh | `refreshToken` hợp lệ nhưng `user.status` = `'suspended'` / `'blocked'` | `403 Forbidden`<br>```json\n{\n  "statusCode": 403,\n  "message": "auth.error.ACCOUNT_SUSPENDED"\n}\n``` | Không cấp Token mới. Tự động vô hiệu hóa luôn Refresh Token hiện tại. |
| **RF-07** | Nhầm lẫn giữa Access Token và Refresh Token | Truyền `accessToken` vào field `refreshToken` | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.INVALID_REFRESH_TOKEN"\n}\n``` | Khác secret key chữ ký (`refresh_secret` vs `jwt_secret`) nên `checkToken` thất bại. |
| **RF-08** | Payload JWT chứa User không còn tồn tại | `refreshToken` đúng chữ ký nhưng User đã bị xóa khỏi DB | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.USER_NOT_FOUND"\n}\n``` | Xử lý an toàn khi user bị xóa cứng hoặc xóa mềm. |
| **RF-12** | Sát mép hết hạn (1s trước Expiration `T - 1s`) | Token hết hạn tại `T`, gửi request tại mốc `T - 1s` | `200 OK`<br>Cấp cặp Token mới | JWT `checkToken` thành công (`now < exp`), thực hiện rotate bình thường. |
| **RF-13** | Vừa đúng mốc Expiration Epoch (Chính xác mốc `T`) | Gửi request tại chính xác mốc `T` | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.INVALID_REFRESH_TOKEN"\n}\n``` | JWT `verify` ném `TokenExpiredError` (`now >= exp`). Mốc `T` bị tính là hết hạn. |
| **RF-14** | Vừa mới hết hạn (1s sau Expiration `T + 1s`) | Token hết hạn tại `T`, gửi request tại mốc `T + 1s` | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.INVALID_REFRESH_TOKEN"\n}\n``` | JWT `verify` ném `TokenExpiredError` (`now > exp`). Chặn hoàn toàn. |

---

## 5. Đăng xuất (Logout - `POST /api/v1/auth/logout`)

| ID | Tên Kịch bản | Input / Pre-condition | Output / Exception Kỳ vọng | Ghi chú / Trạng thái DB & Blacklist |
| :--- | :--- | :--- | :--- | :--- |
| **LO-01** | Đăng xuất thành công (Chỉ truyền Access Token) | Header: `Authorization: Bearer <Valid_Access_Token>` | `200 OK`<br>```json\n{\n  "status": "success",\n  "message": "auth.message.LOGOUT_SUCCESS"\n}\n``` | 1. Lưu `Access_Token` vào `TokenBlacklistRepository` với mốc `expiresAt = exp`.<br>2. Access Token bị từ chối ở các Request sau. |
| **LO-02** | Đăng xuất thành công (Thu hồi cả cặp Access & Refresh Token) | Header: `Authorization: Bearer <Valid_Access_Token>`<br>Body/Cookie: `refreshToken`: `"<Valid_Refresh_Token>"` | `200 OK`<br>```json\n{\n  "status": "success",\n  "message": "auth.message.LOGOUT_SUCCESS"\n}\n``` | 1. Blacklist `Access_Token`.<br>2. Blacklist `Refresh_Token` tương ứng trong CSDL/Cache. |
| **LO-03** | Đăng xuất khỏi TẤT CẢ thiết bị (Logout All Devices) | Header: `Authorization: Bearer <Valid_Access_Token>`<br>Body: `logoutAll`: `true` | `200 OK`<br>```json\n{\n  "status": "success",\n  "message": "auth.message.LOGOUT_ALL_SUCCESS"\n}\n``` | Vô hiệu hóa toàn bộ Session / Refresh Token active của `userId` đó trong hệ thống. |
| **LO-04** | Thiếu Header Authorization | Header Authorization rỗng hoặc không truyền | `401 Unauthorized`<br>Message: `"Unauthorized"` | Chặn ngay tại `JwtAuthGuard` Middleware. |
| **LO-05** | Sai định dạng Header (Thiếu tiền tố Bearer) | Authorization: `<Valid_Access_Token>` (thiếu chữ Bearer) | `401 Unauthorized`<br>Message: `"auth.error.INVALID_TOKEN_FORMAT"` | Chặn ở tầng parse token Header. |
| **LO-06** | Access Token không hợp lệ / Sai chữ ký | Authorization: `Bearer invalid.jwt.signature` | `401 Unauthorized`<br>Message: `"auth.error.INVALID_TOKEN"` | Chặn do JWT verify signature thất bại. |
| **LO-07** | Access Token đã HẾT HẠN (Expired Token) | Authorization: `Bearer <Expired_Access_Token>` | `401 Unauthorized`<br>Message: `"auth.error.TOKEN_EXPIRED"` | Token đã hết hạn không thể truy cập API Logout (Guard chặn từ đầu). |
| **LO-11** | Biên độ dài Header Token (Over-length Payload) | Chuỗi Bearer Token dài ngẫu nhiên > 8KB | `413 Payload Too Large` hoặc `400 Bad Request` | Tránh DoS / Overflow Memory ở tầng Gateway/WebServer. |
| **LO-12** | Sát mép thời gian hết hạn (1s trước khi Expire) | Gọi Logout khi Token chỉ còn 1 giây là hết hạn | `200 OK`<br>```json\n{\n  "status": "success"\n}\n``` | Hệ thống lưu Blacklist với `TTL = 1s`. Khi hết 1s, Cache tự xóa key để giải phóng dung lượng. |
| **LO-13** | Sự cố Service Cache / DB bị gián đoạn (Fault Tolerance) | Giả lập Redis / DB Blacklist bị ngắt kết nối hoặc Timeout | `500 Internal Server Error` hoặc `503 Service Unavailable` | Đảm bảo Graceful Degradation, có log warning security và không crash server. |

---

## 6. Gửi lại OTP Đăng ký (Resend Signup OTP - `POST /api/v1/auth/resend-signup-otp`)

| ID | Tên Kịch bản | Input / Pre-condition | Output / Exception Kỳ vọng | Ghi chú / Trạng thái DB & Redis |
| :--- | :--- | :--- | :--- | :--- |
| **RO-01** | Gửi lại OTP thành công | `email`: `"unverified@example.com"` | `200 OK`<br>```json\n{\n  "status": "success",\n  "message": "auth.message.NEW_OTP_SENT"\n}\n``` | 1. Vô hiệu hóa/ghi đè OTP cũ trong DB.<br>2. Sinh OTP mới (`000000` ở Dev).<br>3. Tăng `resendCount` lên +1. |
| **RO-02** | Spam Resend OTP (Cooldown - Biên dưới `59s`) | Gọi lại Resend ở giây thứ 59 kể từ lần trước | `429 Too Many Requests`<br>```json\n{\n  "statusCode": 429,\n  "message": "auth.error.TOO_MANY_REQUESTS_COOLDOWN"\n}\n``` | Chặn request. Giữ nguyên OTP hiện tại. |
| **RO-02b** | Resend OTP vừa hết Cooldown (Biên trên `61s`) | Gọi lại Resend ở giây thứ 61 kể từ lần trước | `200 OK`<br>```json\n{\n  "status": "success",\n  "message": "auth.message.NEW_OTP_SENT"\n}\n``` | Cooldown đã hết, cho phép tạo và gửi OTP mới thành công. |
| **RO-03** | Resend cho Email đã verified | `email`: `"verified@example.com"` | `400 Bad Request`<br>```json\n{\n  "statusCode": 400,\n  "message": "auth.error.EMAIL_ALREADY_VERIFIED"\n}\n``` | Không sinh OTP mới, không gửi Email. |
| **RO-04** | Đạt ngưỡng Quota trong ngày (Biên `5/5` lần) | Resend lần thứ 5 trong cùng 1 ngày | `200 OK`<br>```json\n{\n  "status": "success",\n  "message": "auth.message.NEW_OTP_SENT"\n}\n``` | Vẫn chấp nhận request cuối cùng trong hạn ngạch cho phép (`resendCount` = 5). |
| **RO-04b** | Vượt quá Quota trong ngày (Biên `6/5` lần) | Resend lần thứ 6 trong cùng 1 ngày | `429 Too Many Requests`<br>```json\n{\n  "statusCode": 429,\n  "message": "auth.error.DAILY_OTP_QUOTA_EXCEEDED"\n}\n``` | Chặn hoàn toàn không cho resend thêm trong 24h. |
| **RO-05** | Email không tồn tại trong hệ thống | `email`: `"notfound@example.com"` | `404 Not Found`<br>```json\n{\n  "statusCode": 404,\n  "message": "auth.error.USER_NOT_FOUND"\n}\n``` | Trả về lỗi không tìm thấy người dùng. |
| **RO-06** | Email của Tài khoản bị Banned / Suspended | `email`: `"banned@example.com"` | `403 Forbidden`<br>```json\n{\n  "statusCode": 403,\n  "message": "auth.error.USER_BLOCKED"\n}\n``` | Không cho phép gửi OTP đối với tài khoản đã bị khóa bởi Admin. |
| **RO-07** | Spam API từ nhiều IP khác nhau (IP Rate Limit) | Gửi > 30 requests/phút từ cùng 1 IP | `429 Too Many Requests` | Chặn ở tầng Web Application Firewall (WAF) hoặc Gateway để chống Bot Farm. |
| **RO-08** | Thiếu trường Email | Request Body: `{}` | `400 Bad Request`<br>Message Validation Error | Class-validator `isNotEmpty` và `isEmail` chặn ngay. |
| **RO-09** | Email sai định dạng | `email`: `"invalid-email-format"` | `400 Bad Request`<br>Message: `auth.error.INVALID_EMAIL_FORMAT` | Class-validator `isEmail` chặn ngay. |
| **RO-10** | Email chứa ký tự in hoa / Khoảng trắng | `email`: `" Unverified@Example.com "` | `200 OK`<br>Processed: `"unverified@example.com"` | `class-transformer` `Transform` tự động `trim()` và `toLowerCase()`. |

---

## 7. Quên & Đặt lại Mật khẩu (Forgot & Reset Password)

| ID | Tên Kịch bản | Input / Pre-condition | Output / Exception Kỳ vọng | Ghi chú / Trạng thái DB & Redis |
| :--- | :--- | :--- | :--- | :--- |
| **FP-01** | Quên Mật khẩu (Happy Path) | `email`: `"user1@example.com"` | `200 OK`<br>```json\n{\n  "status": "success",\n  "message": "auth.message.OTP_SENT"\n}\n``` | Tạo OTP type `forgot_password` (`000000` ở Dev). Chống Email Enumeration. |
| **FP-02** | Spam Request Quên Mật khẩu (Cooldown 60s) | Gọi API Forgot Password liên tục trong 60s | `429 Too Many Requests`<br>```json\n{\n  "statusCode": 429,\n  "message": "auth.error.TOO_MANY_REQUESTS_COOLDOWN"\n}\n``` | Chặn request spam gửi lại OTP quên mật khẩu nếu chưa qua 60s. |
| **RP-01** | Đặt lại mật khẩu thành công (Happy Path) | `email`: `"user1@example.com"`<br>`otp`: `"000000"`<br>`newPassword`: `"NewSecret123!"` | `200 OK`<br>```json\n{\n  "status": "success",\n  "message": "auth.message.PASSWORD_RESET_SUCCESS"\n}\n``` | 1. Hash password mới.<br>2. Xóa OTP trong DB.<br>3. Vô hiệu hóa toàn bộ Refresh Tokens/Sessions cũ trên mọi thiết bị. |
| **RP-02** | Đặt lại mật khẩu sai OTP / Hết hạn | `email`: `"user1@example.com"`<br>`otp`: `"123456"` hoặc quá 5 phút | `400 Bad Request`<br>```json\n{\n  "statusCode": 400,\n  "message": "auth.error.INVALID_OTP"\n}\n``` hoặc `EXPIRED_OTP` | Không cập nhật mật khẩu. |
| **RP-03** | Chống Tái sử dụng mã OTP (Replay Attack) | Dùng lại mã OTP vừa Reset Password thành công lần thứ 2 | `400 Bad Request`<br>```json\n{\n  "statusCode": 400,\n  "message": "auth.error.INVALID_OTP"\n}\n``` | Atomic `verifyAndRemove` đã xóa OTP ngay lần dùng đầu tiên. |
| **RP-04** | Kiểm tra An toàn Phiên Đăng nhập (Session Hijacking Check) | Dùng Token cũ của Thiết bị B gọi API sau khi Thiết bị A Reset Password | `401 Unauthorized`<br>```json\n{\n  "statusCode": 401,\n  "message": "auth.error.TOKEN_BLACKLISTED"\n}\n``` | Bắt buộc văng khỏi tài khoản ở mọi thiết bị. |
| **RP-05** | Vô hiệu hóa Mật khẩu Cũ (Old Password Invalidation) | 1. Login bằng Mật khẩu CŨ<br>2. Login bằng Mật khẩu MỚI | 1. `401 Unauthorized` (`INVALID_CREDENTIALS`)<br>2. `200 OK` (Cấp Token mới) | Đã hash và thay thế `password_hash` mới trong CSDL. |

---

## 8. Quản lý Profile & Tài khoản (Protected Endpoints)

| ID | API Endpoint | Input | Output / Exception Kỳ vọng | Ghi chú / Trạng thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **ME-01** | `GET /api/v1/auth/me` | Bearer Token hợp lệ | `200 OK`<br>```json\n{\n  "id": "66a4f9...",\n  "email": "user1@example.com",\n  "full_name": "Nguyen Van A",\n  "global_role": "user",\n  "status": "active"\n}\n``` | Đã bảo mật ẩn `password_hash`. |
| **FCM-01**| `POST /api/v1/auth/fcm-token` | `token`: `"fcm_device_token_string"` | `200 OK`<br>```json\n{\n  "status": "success"\n}\n``` | Thêm token mới vào mảng `fcm_tokens` của user nếu chưa có. |
| **DEL-01**| `DELETE /api/v1/auth/account` | Bearer Token hợp lệ | `200 OK`<br>```json\n{\n  "status": "success"\n}\n``` | Xóa tài khoản người dùng khỏi CSDL. |
