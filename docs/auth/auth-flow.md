# Tài liệu Kiến trúc & Luồng Xác thực (Auth Flow) - TaskFi NestJS

Tài liệu này mô tả chi tiết kiến trúc, các sơ đồ Mermaid (Sequence & Architecture Diagrams), cấu trúc Token Payload, cơ chế phân quyền Bitmask Permissions và danh sách API của hệ thống Authentication & Authorization trong dự án **TaskFi NestJS**.

---

## 1. Tổng quan Kiến trúc Auth (Architecture Overview)

Hệ thống Authenticate & Authorize của dự án được thiết kế theo các nguyên tắc **Clean Architecture** (Domain - UseCases - Infrastructure):

- **Infrastructure Layer**:
  - `AuthController` (`/api/v1/auth`): Tiếp nhận và xử lý REST API requests, mapping DTOs (áp dụng `Transform` trim/lowercase email & validate OTP 6 chữ số).
  - `JwtAuthGuard` & `JwtStrategy`: Kiểm tra tính hợp lệ của JWT Header (`Bearer <token>`), verify chữ ký, expiration và đối soát danh sách token bị vô hiệu hóa trong **Token Blacklist**.
  - `PermissionsGuard`: Phân quyền động dựa trên phép toán Bitwise (`HAS_PERMISSION = (userMask & requiredMask) === requiredMask`).
- **Use Cases Layer**: Chứa toàn bộ nghiệp vụ auth độc lập (`src/usecases/auth/*`).
- **Domain & Repositories Layer**:
  - `UserRepository`: Lưu trữ và quản lý thông tin người dùng (`pending`, `active`, `is_email_verified`, `global_role`, `status`).
  - `OtpRepository`: Quản lý lưu trữ và xác minh OTP 6 chữ số cho Đăng ký & Quên mật khẩu, hỗ trợ atomic delete (`findOneAndDelete`), phân biệt OTP hết hạn vs sai mã, theo dõi cooldown & quota.
  - `TokenBlacklistRepository`: Lưu trữ danh sách token đã logout hoặc bị thu hồi sau refresh token rotation.
  - `WorkspaceMemberRepository`, `ProjectMemberRepository`, `RoleRepository`: Phục vụ truy xuất role và tính toán Bitmask Permissions.

```mermaid
graph TD
    Client[Client App / Frontend]

    subgraph Infrastructure Layer
        Controller[AuthController /api/v1/auth]
        JwtGuard[JwtAuthGuard & Passport Strategy]
        PermGuard[PermissionsGuard / Bitmask Check]
    end

    subgraph UseCases Layer
        SignupUC[SignupUseCases]
        VerifyEmailUC[VerifyEmailUseCases]
        ResendOtpUC[ResendSignupOtpUseCases]
        LoginUC[LoginUseCases]
        RefreshUC[RefreshTokenUseCases]
        LogoutUC[LogoutUseCases]
        ForgotUC[ForgotPasswordUseCases]
        ResetUC[ResetPasswordUseCases]
        MeUC[GetCurrentUserUseCases]
    end

    subgraph Domain & Persistence
        UserRepo[(User Repository / Mongo)]
        OtpRepo[(OTP Repository / Mongo)]
        BlacklistRepo[(Token Blacklist Repo)]
        RoleRepo[(Role Repository)]
    end

    Client -->|HTTP Request| Controller
    Client -->|Protected Request| JwtGuard
    JwtGuard --> PermGuard
    PermGuard --> Controller

    Controller --> SignupUC
    Controller --> VerifyEmailUC
    Controller --> ResendOtpUC
    Controller --> LoginUC
    Controller --> RefreshUC
    Controller --> LogoutUC
    Controller --> ForgotUC
    Controller --> ResetUC
    Controller --> MeUC

    LoginUC --> UserRepo
    LoginUC --> RoleRepo
    RefreshUC --> BlacklistRepo
    RefreshUC --> UserRepo
    LogoutUC --> BlacklistRepo
    SignupUC --> OtpRepo
    VerifyEmailUC --> OtpRepo
    ResendOtpUC --> OtpRepo
```

---

## 2. Sơ đồ các Luồng xác thực (Sequence Diagrams)

### Flow 1: Đăng ký tài khoản (Sign Up & Email Verification)

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Controller as AuthController
    participant SignupUC as SignupUseCases
    participant VerifyUC as VerifyEmailUseCases
    participant UserRepo as UserRepository
    participant OtpRepo as OtpRepository

    %% Đăng ký
    Client->>Controller: POST /auth/signup (email, password, full_name)
    Controller->>SignupUC: execute(dto)
    SignupUC->>UserRepo: findByEmail(email)
    alt User đã tồn tại & Verified
        UserRepo-->>SignupUC: User object (is_email_verified = true)
        SignupUC-->>Client: 409 Conflict (USER_ALREADY_EXISTS)
    else User mới hoặc chưa Verified
        SignupUC->>UserRepo: insert/update user (status='pending', verified=false)
        SignupUC->>OtpRepo: insert(email, otp=6 digits, 'signup')
        SignupUC-->>Controller: { status: 'success', userId, email }
        Controller-->>Client: 201 Created
    end

    %% Verify Email
    Client->>Controller: POST /auth/verify-email (email, otp)
    Controller->>VerifyUC: execute(email, otp)
    VerifyUC->>UserRepo: findByEmail(email)
    alt Email đã verified trước đó
        VerifyUC-->>Client: 400 Bad Request (EMAIL_ALREADY_VERIFIED)
    else Tài khoản bị khóa / banned
        VerifyUC-->>Client: 403 Forbidden (USER_BLOCKED)
    else Tài khoản chưa verified & Active
        VerifyUC->>OtpRepo: verifyAndRemove(email, otp, 'signup')
        alt OTP Sai
            OtpRepo-->>VerifyUC: 'INVALID_OTP'
            VerifyUC-->>Client: 400 Bad Request (INVALID_OTP)
        else OTP Hết hạn (> 5 phút)
            OtpRepo-->>VerifyUC: 'EXPIRED_OTP'
            VerifyUC-->>Client: 400 Bad Request (EXPIRED_OTP)
        else OTP Đúng (Atomic claim)
            OtpRepo-->>VerifyUC: 'VALID'
            VerifyUC->>UserRepo: update(user.id, { is_email_verified: true, status: 'active' })
            VerifyUC-->>Controller: { status: 'success', message }
            Controller-->>Client: 200 OK
        end
    end
```

---

### Flow 2: Đăng nhập (Login & Cấp phát JWT Bitmask Tokens)

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Controller as AuthController
    participant LoginUC as LoginUseCases
    participant UserRepo as UserRepository
    participant WsRepo as WorkspaceMemberRepo
    participant ProjRepo as ProjectMemberRepo
    participant RoleRepo as RoleRepository
    participant JwtService as JwtService

    Client->>Controller: POST /auth/login (email, password)
    Controller->>LoginUC: execute(email, password)
    LoginUC->>UserRepo: findByEmail(email)
    
    alt User không tồn tại / Soft deleted / Sai password
        LoginUC-->>Client: 401 Unauthorized (INVALID_CREDENTIALS)
    else Chưa xác thực Email
        LoginUC-->>Client: 401 Unauthorized (EMAIL_NOT_VERIFIED)
    else Tài khoản bị khóa (suspended / banned / blocked)
        LoginUC-->>Client: 403 Forbidden (USER_BLOCKED)
    else Thông tin đăng nhập hợp lệ
        LoginUC->>UserRepo: update last_login_at
        LoginUC->>WsRepo: findByUser(userId)
        LoginUC->>ProjRepo: findByUser(userId)
        
        Note over LoginUC, RoleRepo: Tính toán Bitmask Permissions cho từng Workspace & Project
        LoginUC->>RoleRepo: findById(roleId) -> permissionsToBitmask()
        
        Note over LoginUC: Payload = { userId, email, roles, wp: { [wsId]: mask }, pp: { [projId]: mask } }
        
        LoginUC->>JwtService: createToken(payload, JWT_SECRET, '1h')
        JwtService-->>LoginUC: access_token
        
        LoginUC->>JwtService: createToken(payload, JWT_REFRESH_SECRET, '7d')
        JwtService-->>LoginUC: refresh_token
        
        LoginUC-->>Controller: { token, refreshToken }
        Controller-->>Client: 200 OK (Tokens)
    end
```

---

### Flow 3: Xác thực Requests (JWT Auth Guard & Blacklist Check)

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant JwtGuard as JwtAuthGuard
    participant JwtStrategy as JwtStrategy (Passport)
    participant BlacklistRepo as TokenBlacklistRepository
    participant Controller as Protected Controller

    Client->>JwtGuard: GET /auth/me (Header: Authorization: Bearer <token>)
    JwtGuard->>JwtStrategy: validateRequest()
    JwtStrategy->>JwtStrategy: Decode & Verify Token Signature & Expire
    
    alt Token hết hạn / Chữ ký không hợp lệ
        JwtStrategy-->>Client: 401 Unauthorized (INVALID_TOKEN)
    else Token hợp lệ về mặt kỹ thuật
        JwtStrategy->>BlacklistRepo: isBlacklisted(token)
        alt Token đã nằm trong Blacklist (Đã logout/rotate)
            BlacklistRepo-->>JwtStrategy: true
            JwtStrategy-->>Client: 401 Unauthorized (TOKEN_BLACKLISTED)
        else Token sạch (Active)
            BlacklistRepo-->>JwtStrategy: false
            JwtStrategy->>JwtStrategy: Build req.user = { id, email, exp, token, wp, pp }
            JwtStrategy-->>Controller: req.user attached
            Controller-->>Client: 200 OK Response Data
        end
    end
```

---

### Flow 4: Làm mới Token (Refresh Token Rotation & Security Mitigation)

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Controller as AuthController
    participant RefreshUC as RefreshTokenUseCases
    participant BlacklistRepo as TokenBlacklistRepository
    participant UserRepo as UserRepository
    participant JwtService as JwtService

    Client->>Controller: POST /auth/refresh (refreshToken)
    Controller->>RefreshUC: execute(refreshToken)
    
    RefreshUC->>BlacklistRepo: isBlacklisted(refreshToken)
    alt Refresh Token tái sử dụng / đã bị thu hồi (Reuse Attack)
        BlacklistRepo-->>RefreshUC: true
        RefreshUC-->>Client: 401 Unauthorized (TOKEN_REUSE_DETECTED)
    else Refresh Token chưa nằm trong Blacklist
        RefreshUC->>JwtService: checkToken(refreshToken, JWT_REFRESH_SECRET)
        alt Chữ ký / secret sai (Hoặc truyền nhầm Access Token)
            JwtService-->>RefreshUC: Error
            RefreshUC-->>Client: 401 Unauthorized (INVALID_REFRESH_TOKEN)
        else Token hợp lệ kỹ thuật
            RefreshUC->>UserRepo: findByEmail(payload.email)
            alt User không tồn tại / đã xóa khỏi DB
                RefreshUC-->>Client: 401 Unauthorized (USER_NOT_FOUND)
            else User bị khóa / suspended / blocked
                RefreshUC->>BlacklistRepo: insert(refreshToken, expiresAt) -> Thu hồi ngay
                RefreshUC-->>Client: 403 Forbidden (ACCOUNT_SUSPENDED)
            else User Active
                Note over RefreshUC: Tính toán lại Bitmask Permissions (wp, pp) mới nhất từ DB
                RefreshUC->>JwtService: createToken -> newAccessToken
                RefreshUC->>JwtService: createToken -> newRefreshToken
                
                Note over RefreshUC, BlacklistRepo: Refresh Token Rotation (Blacklist token cũ)
                RefreshUC->>BlacklistRepo: insert(oldRefreshToken, expiresAt)
                
                RefreshUC-->>Controller: { token: newAccessToken, refreshToken: newRefreshToken }
                Controller-->>Client: 200 OK
            end
        end
    end
```

---

### Flow 5: Gửi lại OTP Đăng ký (Resend Signup OTP - Rate Limiting & Quota)

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Controller as AuthController
    participant ResendUC as ResendSignupOtpUseCases
    participant UserRepo as UserRepository
    participant OtpRepo as OtpRepository

    Client->>Controller: POST /auth/resend-signup-otp (email)
    Controller->>ResendUC: execute(email)
    ResendUC->>UserRepo: findByEmail(email)
    alt User không tồn tại
        ResendUC-->>Client: 404 Not Found (USER_NOT_FOUND)
    else User đã Verified
        ResendUC-->>Client: 400 Bad Request (EMAIL_ALREADY_VERIFIED)
    else User bị Khóa / Blocked
        ResendUC-->>Client: 403 Forbidden (USER_BLOCKED)
    else User chưa Verified & Active
        ResendUC->>OtpRepo: findByEmailAndType(email, 'signup')
        opt OTP gửi gần nhất < 60s (Cooldown)
            ResendUC-->>Client: 429 Too Many Requests (TOO_MANY_REQUESTS_COOLDOWN)
        end
        opt Số lần resend trong ngày >= 5 (Daily Quota)
            ResendUC-->>Client: 429 Too Many Requests (DAILY_OTP_QUOTA_EXCEEDED)
        end
        ResendUC->>OtpRepo: insert(email, otp, 'signup', resendCount+1)
        ResendUC-->>Controller: { status: 'success', message: 'NEW_OTP_SENT' }
        Controller-->>Client: 200 OK
    end
```

---

### Flow 6: Quên & Đặt lại mật khẩu (Forgot & Reset Password)

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Controller as AuthController
    participant ForgotUC as ForgotPasswordUseCases
    participant ResetUC as ResetPasswordUseCases
    participant OtpRepo as OtpRepository
    participant UserRepo as UserRepository

    %% Forgot Password
    Client->>Controller: POST /auth/forgot-password (email)
    Controller->>ForgotUC: execute(email)
    ForgotUC->>UserRepo: findByEmail(email)
    opt User tồn tại
        ForgotUC->>OtpRepo: insert(email, otp=6 digits, 'forgot_password')
    end
    ForgotUC-->>Controller: { status: 'success', message: 'OTP_SENT' }
    Controller-->>Client: 200 OK

    %% Reset Password
    Client->>Controller: POST /auth/reset-password (email, otp, newPassword)
    Controller->>ResetUC: execute(email, otp, newPassword)
    ResetUC->>UserRepo: findByEmail(email)
    alt User bị khóa / blocked
        ResetUC-->>Client: 403 Forbidden (USER_BLOCKED)
    else User Active
        ResetUC->>OtpRepo: verifyAndRemove(email, otp, 'forgot_password')
        alt OTP sai
            OtpRepo-->>ResetUC: 'INVALID_OTP'
            ResetUC-->>Client: 400 Bad Request (INVALID_OTP)
        else OTP Hết hạn (> 5 phút)
            OtpRepo-->>ResetUC: 'EXPIRED_OTP'
            ResetUC-->>Client: 400 Bad Request (EXPIRED_OTP)
        else OTP đúng
            ResetUC->>UserRepo: update(user.id, { password_hash: hash(newPassword) })
            ResetUC-->>Controller: { status: 'success', message }
            Controller-->>Client: 200 OK
        end
    end
```

---

## 3. Cấu trúc Payload & Cơ chế Bitmask Permissions

### Cấu trúc JWT Payload:
```json
{
  "userId": "66a4f9128...",
  "email": "user@example.com",
  "roles": ["user"],
  "wp": {
    "workspace_id_1": 15,
    "workspace_id_2": 3
  },
  "pp": {
    "project_id_1": 63,
    "project_id_2": 7
  },
  "iat": 1722043200,
  "exp": 1722046800
}
```

* **`wp` (Workspace Permissions)**: Mảng ánh xạ `workspaceId -> bitmask number`.
* **`pp` (Project Permissions)**: Mảng ánh xạ `projectId -> bitmask number`.
* **Cơ chế Kiểm tra**: `PermissionsGuard` kiểm tra quyền bằng phép toán bitwise `(userBitmask & requiredBitmask) === requiredBitmask`, giúp kiểm tra quyền hạn cực kỳ nhanh tại RAM mà không cần truy vấn CSDL nhiều lần trong từng request.

---

## 4. Danh sách các REST API Endpoints Summary

| Method | Endpoint | Protection | Mô tả |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Public | Đăng ký tài khoản mới, khởi tạo OTP xác thực email |
| `POST` | `/api/v1/auth/verify-email` | Public | Xác minh địa chỉ email bằng mã OTP |
| `POST` | `/api/v1/auth/resend-signup-otp` | Public | Gửi lại mã OTP xác minh tài khoản (Rate Limit: Cooldown 60s, Quota 5/ngày) |
| `POST` | `/api/v1/auth/login` | Public | Đăng nhập bằng Email/Password, trả về Access Token + Refresh Token |
| `POST` | `/api/v1/auth/refresh` | Public | Đổi Access Token mới & Rotate Refresh Token (Phát hiện Reuse Attack & User Suspended) |
| `POST` | `/api/v1/auth/logout` | `JwtAuthGuard` | Đăng xuất và đưa token hiện tại vào Blacklist |
| `POST` | `/api/v1/auth/forgot-password`| Public | Yêu cầu mã OTP khôi phục mật khẩu |
| `POST` | `/api/v1/auth/reset-password` | Public | Đặt lại mật khẩu mới cùng mã OTP |
| `GET` | `/api/v1/auth/me` | `JwtAuthGuard` | Truy xuất thông tin profile của user hiện tại |
| `PUT` | `/api/v1/auth/me` | `JwtAuthGuard` | Cập nhật họ tên và avatar của user |
| `POST` | `/api/v1/auth/fcm-token` | `JwtAuthGuard` | Đăng ký Push Notification FCM Token |
| `DELETE`| `/api/v1/auth/account` | `JwtAuthGuard` | Xóa vĩnh viễn tài khoản người dùng |
