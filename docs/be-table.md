# Danh Sách Database Schemas / Tables (TaskFi Backend)

Tài liệu này tổng hợp toàn bộ **27 Collections (Tables)** trong cơ sở dữ liệu MongoDB của hệ thống backend **TaskFi NestJS**, bao gồm cấu trúc bảng, kiểu dữ liệu, các ràng buộc (Constraints), chỉ mục (Indexes) và mối quan hệ (Relationships) giữa các collections.

---

## 1. Sơ Đồ Tổng Quan Mối Quan Hệ (ER Diagram)

```mermaid
erDiagram
    users ||--o{ workspace_members : "tham gia"
    users ||--o{ group_members : "thuộc"
    users ||--o{ project_members : "thuộc"
    users ||--o{ issues : "tạo / được phân công"
    
    workspaces ||--o{ workspace_members : "chứa"
    workspaces ||--o{ workspace_configs : "cấu hình"
    workspaces ||--o{ groups : "chứa"
    workspaces ||--o{ projects : "quản lý"
    workspaces ||--o{ departments : "phân khu"
    workspaces ||--o{ employment_types : "loại hình"
    workspaces ||--o{ roles : "định nghĩa vai trò"
    workspaces ||--o{ teams : "chứa nhóm"

    groups ||--o{ group_members : "chứa"
    groups ||--o{ projects : "phân loại"

    projects ||--o{ project_members : "chứa"
    projects ||--o{ boards : "có"
    projects ||--o{ issues : "chứa"
    projects ||--o{ retro_sessions : "tổ chức"

    boards ||--o{ sprints : "chứa"
    sprints ||--o{ issues : "chứa"

    issues ||--o{ comments : "có"
    issues ||--o{ worklogs : "ghi chép"
    issues ||--o{ audit_logs : "lịch sử thay đổi"

    retro_sessions ||--o{ retro_items : "chứa"
    retro_items ||--o{ retro_comments : "có"
    retro_items ||--o{ retro_votes : "nhận bình chọn"
```

---

## 2. Chi Tiết Các Collections Bảng Theo Phân Hệ

### Phân Hệ 1: Xác Thực & Người Dùng (Authentication & Identity)

#### 1. `users` (UserEntity)
Quản lý thông tin tài khoản người dùng hệ thống.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | Mã định danh duy nhất của người dùng |
| `team_id` | `ObjectId` | Optional, Index | `ref: TeamEntity` |
| `username` | `String` | Optional, Unique, Sparse | Tên đăng nhập duy nhất |
| `email` | `String` | Required, Unique, Index | Email chính chủ đăng nhập |
| `password_hash` | `String` | Optional | Mật khẩu đã hash (Argon2 / bcrypt) |
| `is_email_verified`| `Boolean` | Default: `false` | Trạng thái xác minh email |
| `sso_provider` | `String` | Optional | Đơn vị SSO (Google, Github, ...) |
| `sso_id` | `String` | Optional | Mã ID SSO |
| `full_name` | `String` | Optional | Họ và tên đầy đủ |
| `display_name` | `String` | Optional | Tên hiển thị |
| `avatar_public_id` | `String` | Optional | Cloudinary Public ID ảnh đại diện |
| `job_title` | `String` | Optional | Chức danh công việc |
| `department` | `String` | Optional | Tên phòng ban |
| `timezone` | `String` | Optional | Múi giờ |
| `locale` | `String` | Optional | Ngôn ngữ ưu tiên |
| `mfa_enabled` | `Boolean` | Default: `false` | Bật/tắt xác thực 2 lớp |
| `mfa_secret` | `String` | Optional | Mã Secret TOTP MFA |
| `status` | `String` | Default: `'active'`, Enum | `'active'`, `'suspended'`, `'pending'`, `'blocked'`, `'banned'` |
| `preferences` | `Object` | Optional | Cấu hình cá nhân người dùng |
| `global_role` | `String` | Default: `'user'`, Enum | `'superadmin'`, `'user'` |
| `fcm_tokens` | `String[]` | Default: `[]` | Danh sách FCM Push Token |
| `last_login_at` | `Date` | Optional | Thời điểm đăng nhập cuối cùng |
| `createdAt` | `Date` | Automatic (timestamps) | Ngày tạo |
| `updatedAt` | `Date` | Automatic (timestamps) | Ngày cập nhật |
| `deletedAt` | `Date` | Optional | Soft delete |

---

#### 2. `otps` (OtpEntity)
Lưu trữ mã OTP xác minh Email Đăng ký / Quên mật khẩu có thời gian sống (TTL).

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `email` | `String` | Required, Index | Email nhận OTP |
| `otp` | `String` | Required | Mã OTP 6 chữ số |
| `type` | `String` | Required, Enum | `'signup'`, `'forgot_password'` |
| `resendCount` | `Number` | Default: `1` | Số lần đã bấm resend trong ngày |
| `lastSentAt` | `Date` | Default: `Date.now` | Thời điểm gửi OTP gần nhất |
| `createdAt` | `Date` | **TTL Index (300s)**, Default: `Date.now` | Tự động xóa document sau 5 phút |

---

#### 3. `token_blacklists` (TokenBlacklistEntity)
Danh sách đen vĩnh viễn / tạm thời thu hồi JWT Token đã Logout / Compromised.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `token` | `String` | Required, Unique, Index | Chuỗi JWT Token bị vô hiệu hóa |
| `expiresAt` | `Date` | Required, **TTL Index (expires: 0)** | Tự động xóa bản ghi khi token hết hạn |

---

### Phân Hệ 2: Quản Lý Workspace (Workspace Management)

#### 4. `workspaces` (WorkspaceEntity)
Không gian làm việc tổ chức tối cao.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `name` | `String` | Required | Tên Workspace |
| `ownerId` | `String` | Required, Ref | `ref: UserEntity` (Mã chủ sở hữu) |
| `description` | `String` | Optional | Mô tả workspace |
| `logo_public_id` | `String` | Optional | Logo public ID |
| `createdAt` | `Date` | Automatic (timestamps) | Ngày tạo |
| `updatedAt` | `Date` | Automatic (timestamps) | Ngày cập nhật |
| `deletedAt` | `Date` | Optional | Soft delete |

---

#### 5. `workspace_members` (WorkspaceMemberEntity)
Thành viên thuộc Workspace kèm vai trò và thông tin cá nhân trong Workspace.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `workspace_id` | `ObjectId` | Required, Index | `ref: WorkspaceEntity` |
| `user_id` | `ObjectId` | Required, Index | `ref: UserEntity` |
| `role_id` | `ObjectId` | Required | `ref: RoleEntity` |
| `jobTitle` | `String` | Optional | Chức danh |
| `username` | `String` | Optional | Username nội bộ workspace |
| `phone` | `String` | Optional | Số điện thoại |
| `location` | `String` | Optional | Địa điểm làm việc |
| `department_id` | `ObjectId` | Optional | `ref: DepartmentEntity` |
| `employment_type_id` | `ObjectId` | Optional | `ref: EmploymentTypeEntity` |
| `skills` | `String` | Optional | Kỹ năng |
| `personalNote` | `String` | Optional | Ghi chú cá nhân |
| `status` | `String` | Default: `'pending'`, Enum | `'pending'`, `'active'`, `'rejected'` |
| `createdAt` | `Date` | Automatic (timestamps) | |
| `updatedAt` | `Date` | Automatic (timestamps) | |
| `deletedAt` | `Date` | Optional | |

> **Unique Index**: `{ workspace_id: 1, user_id: 1 }` (Đảm bảo mỗi user chỉ có 1 bản ghi trong 1 workspace).

---

#### 6. `workspace_configs` (WorkspaceConfigEntity)
Cấu hình tùy chỉnh các trạng thái Task và Loại Task cho từng Workspace.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `workspace_id` | `ObjectId` | Required, Unique | `ref: WorkspaceEntity` |
| `statuses` | `StatusConfig[]` | Default: `[]` | Embed subdocument danh sách trạng thái |
| `issue_types` | `IssueTypeConfig[]`| Default: `[]` | Embed subdocument danh sách loại Issue |

**Sub-documents:**
- `StatusConfig`: `{ name: string, color?: string, category: string }` (`TODO`, `IN_PROGRESS`, `DONE`)
- `IssueTypeConfig`: `{ name: string, icon?: string }` (`EPIC`, `STORY`, `TASK`, `BUG`)

---

#### 7. `roles` (RoleEntity)
Quản lý quyền hạn và vai trò trong Workspace hoặc Dự án.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `workspace_id` | `ObjectId` | Required, Index | `ref: WorkspaceEntity` |
| `name` | `String` | Required | Tên vai trò (Owner, Admin, Member, ...) |
| `scope` | `String` | Default: `'workspace'`, Enum | `'workspace'`, `'project'` |
| `description` | `String` | Optional | |
| `permissions` | `String[]` | Default: `[]` | Mảng mã quyền hạn |

> **Unique Index**: `{ workspace_id: 1, name: 1 }`.

---

#### 8. `departments` (DepartmentEntity)
Quản lý phòng ban thuộc Workspace.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `workspace_id` | `ObjectId` | Required, Index | `ref: WorkspaceEntity` |
| `name` | `String` | Required | Tên phòng ban (Engineering, Product, ...) |
| `description` | `String` | Optional | |
| `createdAt` | `Date` | Automatic (timestamps) | |
| `updatedAt` | `Date` | Automatic (timestamps) | |
| `deletedAt` | `Date` | Optional | Soft delete |

---

#### 9. `employment_types` (EmploymentTypeEntity)
Loại hình hợp đồng lao động (Full-time, Part-time, Contractor, ...).

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `workspace_id` | `ObjectId` | Required | `ref: WorkspaceEntity` |
| `name` | `String` | Required | Tên loại hình công việc |
| `description` | `String` | Optional | |
| `deletedAt` | `Date` | Default: `null` | Soft delete |

> **Unique Index**: `{ workspace_id: 1, name: 1 }`.

---

### Phân Hệ 3: Nhóm Nâng Cao (Groups & Group Members)

#### 10. `groups` (GroupEntity)
Tổ chức Nhóm (Group / Business Unit) thuộc Workspace.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `workspace_id` | `ObjectId` | Required, Index | `ref: Workspace` |
| `name` | `String` | Required | Tên Nhóm |
| `description` | `String` | Optional | |
| `logo_public_id` | `String` | Optional | Logo group |
| `deleted_at` | `Date` | Optional | Soft delete |

> **Unique Index**: `{ workspace_id: 1, name: 1 }`.

---

#### 11. `group_members` (GroupMemberEntity)
Thành viên thuộc Nhóm.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `group_id` | `ObjectId` | Required, Index | `ref: GroupEntity` |
| `user_id` | `ObjectId` | Required, Index | `ref: UserEntity` |
| `role_id` | `ObjectId` | Required | `ref: RoleEntity` |
| `deletedAt` | `Date` | Default: `null` | |

> **Unique Index**: `{ group_id: 1, user_id: 1 }`.

---

### Phân Hệ 4: Dự Án & Team (Projects & Teams)

#### 12. `projects` (ProjectEntity)
Dự án thực thi phần mềm/công việc.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `workspace_id` | `ObjectId` | Required, Index | `ref: WorkspaceEntity` |
| `group_id` | `ObjectId` | Required, Index | `ref: Group` |
| `key` | `String` | Required, Unique | Mã Project Key (VD: `TASKFI`) |
| `name` | `String` | Required | Tên dự án |
| `project_type` | `String` | Optional | Loại hình dự án (SOFTWARE, BUSINESS) |
| `description` | `String` | Optional | |
| `logo_public_id` | `String` | Optional | |
| `lead_id` | `ObjectId` | Optional | `ref: UserEntity` (Project Lead) |
| `team_ids` | `ObjectId[]` | Default: `[]` | `ref: TeamEntity` |
| `issue_count` | `Number` | Default: `0` | Tổng số lượng Issue đã sinh ra |
| `deletedAt` | `Date` | Optional | Soft delete |

---

#### 13. `project_members` (ProjectMemberEntity)
Thành viên có quyền truy cập vào Dự án.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `project_id` | `ObjectId` | Required, Index | `ref: ProjectEntity` |
| `user_id` | `ObjectId` | Required, Index | `ref: UserEntity` |
| `role_id` | `ObjectId` | Required | `ref: RoleEntity` |
| `deletedAt` | `Date` | Default: `null` | Soft delete |

> **Unique Index**: `{ project_id: 1, user_id: 1 }`.

---

#### 14. `teams` (TeamEntity)
Đội ngũ làm việc trực tiếp trong Workspace.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `workspace_id` | `ObjectId` | Required, Index | `ref: WorkspaceEntity` |
| `name` | `String` | Required | Tên Team |
| `description` | `String` | Optional | |
| `lead_id` | `ObjectId` | Optional | `ref: UserEntity` |
| `deletedAt` | `Date` | Optional | Soft delete |

---

### Phân Hệ 5: Quản Lý Công Việc & Agile (Board, Sprint, Issue, Logs)

#### 15. `boards` (BoardEntity)
Bảng Agile Scrum/Kanban của Dự án.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `project_id` | `ObjectId` | Required, Index | `ref: ProjectEntity` |
| `name` | `String` | Required | Tên bảng |
| `type` | `String` | Enum | `'scrum'`, `'kanban'` |
| `filter_query` | `String` | Optional | Truy vấn lọc issue |
| `columns` | `Column[]` | Default: `[]` | Cột trong bảng (`name`, `order_index`, `statuses`) |

---

#### 16. `sprints` (SprintEntity)
Sprint theo dõi tiến độ công việc trong Scrum Board.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `board_id` | `ObjectId` | Required, Index | `ref: BoardEntity` |
| `name` | `String` | Required | Tên Sprint |
| `goal` | `String` | Optional | Mục tiêu Sprint |
| `start_date` | `Date` | Optional | Ngày bắt đầu |
| `end_date` | `Date` | Optional | Ngày kết thúc |
| `state` | `String` | Default: `'future'`, Enum | `'future'`, `'active'`, `'closed'` |

---

#### 17. `issues` (IssueEntity)
Core Table - Quản lý chi tiết Task/Bug/Story/Epic.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `project_id` | `ObjectId` | Required, Index | `ref: ProjectEntity` |
| `team_id` | `ObjectId` | Optional, Index | `ref: TeamEntity` |
| `issue_key` | `String` | Required, Unique | Mã Issue (VD: `TASKFI-123`) |
| `type` | `String` | Required | Loại Issue (EPIC, STORY, TASK, BUG) |
| `parent_id` | `ObjectId` | Optional | `ref: IssueEntity` (Issue cha) |
| `sprint_id` | `ObjectId` | Optional, Index | `ref: SprintEntity` |
| `summary` | `String` | Required | Tiêu đề tóm tắt |
| `description` | `String` | Optional | Mô tả chi tiết |
| `status` | `String` | Required | Trạng thái (TODO, IN_PROGRESS, DONE) |
| `reporter_id` | `ObjectId` | Required | `ref: UserEntity` (Người báo cáo) |
| `assignee_id` | `ObjectId` | Optional | `ref: UserEntity` (Người thực hiện) |
| `priority` | `String` | Optional | Độ ưu tiên (LOW, MEDIUM, HIGH, URGENT) |
| `story_points` | `Number` | Optional | Điểm Story Point |
| `original_estimate_seconds` | `Number` | Optional | Ước tính ban đầu (giây) |
| `remaining_estimate_seconds`| `Number` | Optional | Ước tính còn lại (giây) |
| `time_spent_seconds` | `Number` | Default: `0` | Tổng thời gian đã làm (giây) |
| `custom_fields` | `Map<Mixed>` | Optional | Trường dữ liệu mở rộng |
| `due_date` | `Date` | Optional | Hạn hoàn thành |
| `links` | `IssueLink[]` | Default: `[]` | Liên kết Issue (`target_issue_id`, `type`) |
| `attachments` | `Attachment[]` | Default: `[]` | Tệp đính kèm (`uploader_id`, `file_url`, `file_size`) |
| `deletedAt` | `Date` | Optional | Soft delete |

---

#### 18. `comments` (CommentEntity)
Bình luận trên Issue.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `issue_id` | `ObjectId` | Required, Index | `ref: IssueEntity` |
| `user_id` | `ObjectId` | Required | `ref: UserEntity` |
| `body` | `String` | Required | Nội dung bình luận |

---

#### 19. `worklogs` (WorklogEntity)
Nhật ký ghi nhận thời gian làm việc (Time tracking) của Issue.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `issue_id` | `ObjectId` | Required, Index | `ref: IssueEntity` |
| `user_id` | `ObjectId` | Required | `ref: UserEntity` |
| `time_spent_seconds` | `Number` | Required | Số giây đã dành ra |
| `comment` | `String` | Optional | Ghi chú công việc đã làm |
| `started_at` | `Date` | Optional | Thời điểm bắt đầu |

---

#### 20. `audit_logs` (AuditLogEntity)
Lịch sử vết thay đổi thuộc tính của Issue (Audit trail).

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `issue_id` | `ObjectId` | Required, Index | `ref: IssueEntity` |
| `user_id` | `ObjectId` | Required | `ref: UserEntity` |
| `field_changed` | `String` | Required | Tên trường bị thay đổi (VD: `status`) |
| `old_value` | `String` | Optional | Giá trị cũ |
| `new_value` | `String` | Optional | Giá trị mới |

---

### Phân Hệ 6: Họp Cải Tiến Retrospective (Retrospective Module)

#### 21. `retro_sessions` (RetroSessionEntity)
Phiên họp Retrospective sau mỗi Sprint.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `project_id` | `ObjectId` | Required, Index | `ref: ProjectEntity` |
| `sprint_id` | `ObjectId` | Optional, Index | `ref: SprintEntity` |
| `sprint_name` | `String` | Required | Tên Sprint tương ứng |
| `title` | `String` | Optional | Tiêu đề phiên Retro |
| `date` | `Date` | Default: `Date.now` | Ngày tổ chức |
| `sentiment_score` | `Number` | Default: `5.0` | Điểm chỉ số cảm xúc chung |
| `total_points_completed` | `Number` | Default: `0` | Tổng story point đã xong |
| `total_points_planned` | `Number` | Default: `0` | Tổng story point dự kiến |
| `status` | `String` | Default: `'IN_PROGRESS'`, Enum | `'DRAFT'`, `'IN_PROGRESS'`, `'COMPLETED'` |
| `created_by_id` | `ObjectId` | Required | `ref: UserEntity` |

---

#### 22. `retro_items` (RetroItemEntity)
Ý kiến đóng góp trong buổi Retro.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `session_id` | `ObjectId` | Required, Index | `ref: RetroSessionEntity` |
| `category` | `String` | Required, Enum | `'WENT_WELL'`, `'TO_IMPROVE'`, `'ACTION_ITEM'` |
| `title` | `String` | Required | Tiêu đề ý kiến / Action item |
| `description` | `String` | Optional | Chi tiết |
| `tags` | `String[]` | Default: `[]` | Thẻ phân loại |
| `votes_count` | `Number` | Default: `0` | Tổng số phiếu bình chọn |
| `completed` | `Boolean` | Default: `false` | Đã hoàn thành (Action item) |
| `assignee_id` | `ObjectId` | Optional | `ref: UserEntity` |
| `due_date` | `Date` | Optional | Hạn chót hành động |
| `created_by_id` | `ObjectId` | Required | `ref: UserEntity` |

---

#### 23. `retro_comments` (RetroCommentEntity)
Bình luận thảo luận trên từng Retro Item.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `item_id` | `ObjectId` | Required, Index | `ref: RetroItemEntity` |
| `content` | `String` | Required | Nội dung trao đổi |
| `author_id` | `ObjectId` | Required | `ref: UserEntity` |

---

#### 24. `retro_votes` (RetroVoteEntity)
Phiếu bình chọn cho Retro Item.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `item_id` | `ObjectId` | Required, Index | `ref: RetroItemEntity` |
| `user_id` | `ObjectId` | Required, Index | `ref: UserEntity` |

> **Unique Index**: `{ item_id: 1, user_id: 1 }` (Mỗi user chỉ vote 1 lần per item).

---

### Phân Hệ 7: Hạ Tầng Hệ Thống & Truyền Thông (Media, Notification, Config)

#### 25. `media_assets` (MediaAsset)
Quản lý tập tin hình ảnh/tài liệu upload lên Cloudinary.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `publicId` | `String` | Required, Unique, Index | Public ID trên Cloudinary |
| `url` | `String` | Required | Đường dẫn URL file |
| `resourceType` | `String` | Required | Loại tài nguyên (`image`, `video`, `raw`) |
| `format` | `String` | Required | Định dạng file (png, jpg, pdf, ...) |
| `width` | `Number` | Required | Chiều rộng |
| `height` | `Number` | Required | Chiều cao |
| `bytes` | `Number` | Required | Kích thước file (bytes) |
| `duration` | `Number` | Optional | Thời lượng (nếu là video/audio) |
| `folder` | `String` | Optional | Thư mục lưu trữ |
| `uploadedBy` | `ObjectId` | Required | `ref: UserEntity` |
| `status` | `String` | Default: `'PENDING'`, Enum | `'PENDING'`, `'USED'` |

---

#### 26. `notifications` (NotificationEntity)
Thông báo hệ thống gửi đến người dùng.

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `user_id` | `ObjectId` | Required, Index | `ref: UserEntity` (Người nhận) |
| `type` | `String` | Required | Loại thông báo |
| `title` | `String` | Required | Tiêu đề |
| `message` | `String` | Required | Nội dung thông báo |
| `reference_id` | `String` | Optional | ID đối tượng tham chiếu (Issue ID, Project ID...) |
| `is_read` | `Boolean` | Default: `false` | Trạng thái đã đọc |

---

#### 27. `system_configs` (SystemConfigEntity)
Cấu hình động cấp toàn bộ hệ thống (System-wide Key-Value).

| Tên Trường DB | Kiểu Dữ Liệu | Ràng Buộc / Mặc Định | Tham Chiếu / Ghi Chú |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | |
| `key` | `String` | Required, Unique, Index | Khóa cấu hình duy nhất |
| `value` | `Mixed (Object)` | Required | Giá trị cấu hình (Object/Record) |
| `description` | `String` | Optional | Mô tả công dụng cấu hình |

---

## 3. Tổng Kết Các Chỉ Mục Đặc Biệt (Indexes & TTL)

1. **TTL (Time-To-Live) Indexes**:
   - `otps`: Tự động hết hạn sau 300 giây dựa trên `createdAt`.
   - `token_blacklists`: Tự động tự hủy dựa trên mốc thời gian `expiresAt`.

2. **Compound Unique Indexes**:
   - `workspace_members`: `{ workspace_id: 1, user_id: 1 }`
   - `group_members`: `{ group_id: 1, user_id: 1 }`
   - `project_members`: `{ project_id: 1, user_id: 1 }`
   - `groups`: `{ workspace_id: 1, name: 1 }`
   - `roles`: `{ workspace_id: 1, name: 1 }`
   - `employment_types`: `{ workspace_id: 1, name: 1 }`
   - `retro_votes`: `{ item_id: 1, user_id: 1 }`

3. **Unique Keys**:
   - `users.email`, `users.username` (sparse)
   - `projects.key`
   - `issues.issue_key`
   - `media_assets.publicId`
   - `system_configs.key`

---

## 4. Giới Hạn Chuỗi Ký Tự & Qui Tắc Validation (String Length Limits & Validation Rules)

Dưới đây là chi tiết các quy định về giới hạn độ dài chuỗi ký tự (String Length Limits) và ràng buộc Validation ở tầng DTO Controller:

| Phân Hệ / Field | Quy Tắc Độ Dài (Min / Max) | Regex / Định Dạng | Ghi Chú Validation DTO |
| :--- | :--- | :--- | :--- |
| **`users.email`** | Max 255 ký tự | `@IsEmail()` | Chuyển thành chữ thường (`lowercase`) & trim |
| **`users.password`** | Min 8 ký tự | `/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/` | Bắt buộc chứa chữ hoa, chữ thường, số, ký tự đặc biệt |
| **`users.full_name`** | Max 100 - 255 ký tự | `/^[^<>]*$/` | Chống XSS, tự động trim khoảng trắng thừa |
| **`otps.otp`** | Đúng 6 ký tự (`Length(6, 6)`) | `/^[0-9]{6}$/` | Mã OTP gồm 6 chữ số từ 0-9 |
| **`projects.key`** | Min 2, Max 10 ký tự | `/^[a-zA-Z0-9]+$/` | Chỉ bao gồm chữ cái & số (VD: `TASKFI`), tự động viết hoa |
| **`projects.name`** | Min 2, Max 100 ký tự | Không áp dụng | Tên dự án |
| **`projects.project_type`** | Max 20 ký tự | String (`SOFTWARE`, `BUSINESS`) | Loại hình dự án |
| **`projects.description`** | Max 500 ký tự | Text tự do | Mô tả ngắn dự án |
| **`departments.name`** | Max 100 ký tự | Text | Tên phòng ban |
| **`departments.description`** | Max 500 ký tự | Text | Mô tả phòng ban |

> **Lưu ý ở tầng MongoDB Schema (BSON Document)**:
> MongoDB không giới hạn cứng kích thước cho trường `String` cá lẻ trừ khi khai báo trong DTO. Kích thước tối đa cho toàn bộ 1 Document là **16 MB**. Các trường chuỗi dài như `issue.description`, `comment.body`, `retro_item.description` cho phép lưu trữ văn bản giàu (Rich Text / Markdown) miễn là tổng dung lượng document $< 16\text{ MB}$.

