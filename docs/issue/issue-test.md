# Tài Liệu Test Cases Chi Tiết Module Issue - TaskFi NestJS

Tài liệu này liệt kê toàn bộ các kịch bản kiểm thử (Test Cases), bao gồm dữ liệu đầu vào (**Input**) và kết quả kỳ vọng (**Expected Output / Response / DB State**) cho phân hệ Quản lý Issue (Issue Management) của dự án **TaskFi NestJS**, tập trung chuyên sâu cho **TẠO ISSUE (`POST /api/v1/projects/:projectId/issues`)** và toàn bộ các API liên quan.

---

## 1. Bộ Test Cases Vét Cạn API Tạo Mới Issue (`POST /api/v1/projects/:projectId/issues`)

### 1.1. Nhóm Luồng Chuẩn (Happy Paths)

| ID | Tên Kịch Bản | Input / Tiền Điều Kiện | Output / Exception Kỳ Vọng | Ghi Chú / Trạng Thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **IS-01** | Tạo Issue độc lập thành công | `summary`: `"Fix bug"`<br>`type`: `"BUG"`<br>`status`: `"TODO"`<br>`priority`: `"HIGH"` | `201 Created`<br>Trả về DTO đầy đủ trường. | Sinh `issueKey` duy nhất (VD: `TASKFI-1`). Tăng `issue_count` +1. Phát Event `issue.created` tạo AuditLog. |
| **IS-02** | Tạo Subtask kèm Parent hợp lệ | `type`: `"SUBTASK"`<br>`status`: `"TODO"`<br>`parentId`: `"valid-story-id"` | `201 Created`<br>Trả về DTO chứa `parentId: "valid-story-id"`. | `valid-story-id` có `type` là `STORY`, `TASK`, hoặc `BUG`. |
| **IS-03** | Tạo Issue không truyền `reporterId` | Body request không chứa `reporterId` | `201 Created`<br>Payload response chứa `reporterId` = `user.id`. | Hệ thống tự động gán `reporterId` từ thông tin JWT Token của người gọi API. |
| **IS-04** | Tạo Issue kèm đầy đủ thông tin nâng cao | Thêm `description`, `assigneeId`, `dueDate`, `storyPoints`, `originalEstimateSeconds` | `201 Created`<br>Trả về DTO nguyên vẹn dữ liệu. | Mọi trường dữ liệu nâng cao được lưu chính xác vào MongoDB Document. |

---

### 1.2. Nhóm Quy Tắc Phân Cấp Issue (Hierarchy Rules)

| ID | Tên Kịch Bản | Input / Tiền Điều Kiện | Output / Exception Kỳ Vọng | Ghi Chú / Trạng Thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **IS-05** | Gắn Parent cho `EPIC` | `type`: `"EPIC"`<br>`parentId`: `"any-issue-id"` | `400 Bad Request`<br>```json\n{\n  "statusCode": 400,\n  "message": "issue.error.INVALID_PARENT_TYPE"\n}\n``` | EPIC là cấp cao nhất trong hệ thống, không được phép có Parent ID. |
| **IS-06** | Gắn Parent cho STORY/TASK/BUG nhưng Parent lại là `SUBTASK` | `type`: `"STORY"`<br>`parentId`: `"subtask-id"` | `400 Bad Request`<br>`issue.error.INVALID_PARENT_TYPE` | SUBTASK không thể làm Parent cho bất kỳ loại Issue nào. |
| **IS-07** | Tạo `SUBTASK` nhưng Parent lại là `EPIC` | `type`: `"SUBTASK"`<br>`parentId`: `"epic-id"` | `400 Bad Request`<br>`issue.error.INVALID_PARENT_TYPE` | Subtask chỉ chấp nhận Parent là `STORY`, `TASK`, hoặc `BUG`. |
| **IS-08** | Parent Issue không tồn tại | `parentId`: `"66a4f9999999999999999999"` | `404 Not Found`<br>`issue.error.PARENT_NOT_FOUND` | Khấu trừ không tìm thấy Parent ID trong Mongo Database. |
| **IS-09** | Parent thuộc Project khác | `projectId`: `"Project-A"`<br>`parentId`: thuộc `"Project-B"` | `400 Bad Request`<br>`issue.error.PARENT_BELONGS_TO_ANOTHER_PROJECT` | Parent và Child bắt buộc phải nằm trong cùng một Project. |

---

### 1.3. Nhóm Kiểm Tra Cấu Hình Workspace (Workspace Config Validation)

| ID | Tên Kịch Bản | Input / Tiền Điều Kiện | Output / Exception Kỳ Vọng | Ghi Chú / Trạng Thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **IS-10** | `type` không nằm trong `WorkspaceConfig` | `type`: `"UNSUPPORTED_TYPE"` | `400 Bad Request`<br>`issue.error.TYPE_NOT_CONFIGURED` | Chặn các loại Issue chưa được khai báo trong Cấu hình Workspace. |
| **IS-11** | `status` không nằm trong `WorkspaceConfig` | `status`: `"UNSUPPORTED_STATUS"` | `400 Bad Request`<br>`issue.error.STATUS_NOT_CONFIGURED` | Chặn các Trạng thái không hợp lệ. |
| **IS-12** | `assigneeId` không thuộc Workspace | `assigneeId`: `"external-user-id"` | `400 Bad Request`<br>`issue.error.ASSIGNEE_NOT_IN_WORKSPACE` | Người thực hiện bắt buộc phải là thành viên Active trong Workspace. |

---

### 1.4. Nhóm Validation Dữ Liệu Đầu Vào (DTO & Data Constraints)

| ID | Tên Kịch Bản | Input / Tiền Điều Kiện | Output / Exception Kỳ Vọng | Ghi Chú / Trạng Thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **IS-13** | Thiếu trường `summary` bắt buộc | Không gửi `summary` hoặc `summary: ""` | `400 Bad Request`<br>Validation Error: `summary should not be empty` | `class-validator` `IsNotEmpty` chặn tại tầng Controller DTO. |
| **IS-14** | `summary` vượt quá 255 ký tự | `summary`: `"A"...x256` | `400 Bad Request`<br>Message: `summary must be shorter than or equal to 255 characters` | Ràng buộc độ dài tiêu đề tối đa 255 ký tự. |
| **IS-15** | Format Mongo ID không hợp lệ | `assigneeId`: `"invalid-id-format"` | `400 Bad Request`<br>Validation Error: `assigneeId must be a mongodb id` | Kiểm tra định dạng Mongo ObjectId Validation. |
| **IS-16** | Logical Date Fail (`dueDate` < `startDate`) | `startDate`: `"2026-08-10"`, `dueDate`: `"2026-08-01"` | `400 Bad Request`<br>`issue.error.INVALID_DUE_DATE` | Ngày hết hạn không được phép nhỏ hơn ngày bắt đầu. |
| **IS-17** | `originalEstimateSeconds` là số âm | `originalEstimateSeconds`: `-3600` | `400 Bad Request`<br>Validation Error: `originalEstimateSeconds must not be less than 0` | Thời gian ước tính phải $\ge 0$. |

---

### 1.5. Nhóm Phân Quyền & Bảo Mật (Auth & Security)

| ID | Tên Kịch Bản | Input / Tiền Điều Kiện | Output / Exception Kỳ Vọng | Ghi Chú / Trạng Thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **IS-18** | Không truyền Token / JWT hết hạn | No Header `Authorization` | `401 Unauthorized`<br>Message: `Unauthorized` | `JwtAuthGuard` chặn ngay tại cửa ngõ API. |
| **IS-19** | User thiếu quyền `task:create` | Token hợp lệ nhưng Role không có bit `task:create` | `403 Forbidden`<br>`auth.error.INSUFFICIENT_PERMISSIONS` | `PermissionsGuard` chặn lại. |
| **IS-20** | Sanitize XSS trong `summary` / `description` | `summary`: `"<script>alert(1)</script>"` | `201 Created`<br>Payload response đã sanitize text. | Mã độc HTML/Script được encode/sanitize sạch sẽ, không cho phép thực thi Script. |

---

### 1.6. Nhóm Toàn Vẹn Dữ Liệu & Concurrency (System Integrity & Concurrency)

| ID | Tên Kịch Bản | Input / Tiền Điều Kiện | Output / Exception Kỳ Vọng | Ghi Chú / Trạng Thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **IS-21** | Project không tồn tại | `projectId`: `"non-existent-project-id"` | `404 Not Found`<br>`project.error.NOT_FOUND` | Không tạo Issue rác. |
| **IS-22** | Concurrent Requests (Đồng thời) | Gửi 50 requests `POST` cùng 1 thời điểm vào 1 Project | `201 Created` cho cả 50 requests | Sinh `issueKey` duy nhất, không đụng độ trùng lặp (`TASKFI-1` $\rightarrow$ `TASKFI-50`), `issue_count` tăng chính xác +50 nhờ Atomic Counter `findOneAndUpdate`. |
| **IS-23** | DB Transaction Rollback | Lưu Issue thành công nhưng AuditLog bị crash | `500 Internal Server Error` (khi chưa tách Queue) hoặc Rollback Transaction | Rollback toàn bộ: Issue không bị lưu rác vào DB và `issue_count` không bị tăng sai lệch. |
| **IS-24** | Async Side Effect (Push Notification) | Tạo Issue thành công có `assigneeId` | `201 Created` | Phát Event `issue.created` tới Background Worker gửi FCM Push Notification cho Assignee mà không treo Latency của client. |

---

## 2. Cập Nhật Issue (`PUT /api/v1/projects/:projectId/issues/:issueId`)

| ID | Tên Kịch Bản | Input / Tiền Điều Kiện | Output / Exception Kỳ Vọng | Ghi Chú / Trạng Thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **UP-01** | Update thành công (Status & Priority) | `status`: `"IN_PROGRESS"`, `priority`: `"URGENT"` | `200 OK`<br>Trả về DTO Issue đã cập nhật. | EventBus ghi 2 AuditLogs async. |
| **UP-02** | Status không có trong WorkspaceConfig | `status`: `"INVALID_STATUS"` | `400 Bad Request`<br>`issue.error.STATUS_NOT_CONFIGURED` | Giữ nguyên trạng thái DB cũ. |
| **UP-03** | Issue không tồn tại hoặc sai Project | `issueId`: `"invalid-id"` | `404 Not Found`<br>`issue.error.NOT_FOUND` | URL Project ID Mismatch Check. |
| **UP-04** | Trỏ Parent vào chính nó (Self-Parent) | `parentId`: `issueId` | `400 Bad Request`<br>`issue.error.CANNOT_PARENT_SELF` | Chặn vòng lặp đệ quy. |
| **UP-05** | Gỡ bỏ Parent (Unlink Parent) | `parentId`: `null` | `200 OK`<br>Set `parentId = null`. | Xóa liên kết parent trong Mongo Document. |
| **UP-06** | Vòng lặp Phân cấp ($A \rightarrow B \rightarrow A$) | `parentId`: `childIssueId` | `400 Bad Request`<br>`issue.error.CIRCULAR_PARENT_DEPENDENCY` | Traverse cây để detect circular loop. |
| **UP-07** | Đổi Type vi phạm ràng buộc Issue con | Đổi Story thành Subtask khi đang chứa con | `400 Bad Request`<br>`issue.error.CANNOT_CHANGE_TYPE_HAS_CHILDREN` | Subtask không được phép chứa công việc con. |
| **UP-08** | Gắn Parent từ Project khác | `parentId` thuộc Project B | `400 Bad Request`<br>`issue.error.PARENT_BELONGS_TO_ANOTHER_PROJECT` | Match `projectId` của Parent. |
| **UP-09** | Xung đột cập nhật đồng thời (Optimistic Locking) | Client gửi version cũ | `409 Conflict`<br>`issue.error.CONCURRENT_UPDATE` | Optimistic Lock check. |
| **UP-10** | Assignee ngoài Workspace | `assigneeId` không thuộc Workspace | `400 Bad Request`<br>`issue.error.ASSIGNEE_NOT_IN_WORKSPACE` | Check Workspace Member. |
| **UP-11** | Cập nhật Issue của Project khác qua URL Mismatch | `PUT /projects/PROJ_A/issues/ISSUE_PROJ_B` | `404 Not Found`<br>`issue.error.NOT_FOUND` | Chặn nhầm lẫn dự án. |
| **UP-12** | Partial Update (Chỉ gửi 1 field duy nhất) | Body: `{"priority": "LOW"}` | `200 OK` | Các trường còn lại giữ nguyên không bị clear/null. |
| **UP-13** | Đổi Assignee tự động trigger Notification Event | Thay đổi `assigneeId` từ User X sang User Y | `200 OK` | EventBus phát sự kiện gửi notification cho User Y ở background. |

---

## 3. Liên Kết Issue 2 Chiều (Issue Linking - `POST/DELETE /api/v1/issues/:issueId/links`)

| ID | Tên Kịch Bản | Input / Tiền Điều Kiện | Output / Exception Kỳ Vọng | Ghi Chú / Trạng Thái DB |
| :--- | :--- | :--- | :--- | :--- |
| **LK-01** | Tạo liên kết 2 chiều thành công (`blocks` $\leftrightarrow$ `is_blocked_by`) | `targetIssueId`: `"issue-B"`<br>`type`: `"blocks"` | `200 OK`<br>Dữ liệu `links` chứa mảng đối tượng liên kết. | **Issue A**: thêm link `{ targetIssueId: "B", type: "blocks" }`.<br>**Issue B**: thêm link `{ targetIssueId: "A", type: "is_blocked_by" }`. |
| **LK-02** | Tạo liên kết với chính nó (Self Linking) | `issueId`: `"issue-A"`<br>`targetIssueId`: `"issue-A"`<br>`type`: `"relates_to"` | `400 Bad Request`<br>`issue.error.CANNOT_LINK_SELF` | Chặn tự liên kết chính mình. |
| **LK-03** | Tạo liên kết tới Issue không tồn tại | `targetIssueId`: `"non-existent-id"`<br>`type`: `"relates_to"` | `404 Not Found`<br>`issue.error.NOT_FOUND` | Không tạo liên kết rác. |
| **LK-04** | Tạo liên kết đối xứng (`relates_to` $\leftrightarrow$ `relates_to`) | `targetIssueId`: `"issue-B"`<br>`type`: `"relates_to"` | `200 OK` | Cả A và B đều được thêm link loại `relates_to`. |
| **LK-05** | Xóa liên kết 2 chiều thành công | `DELETE /issues/issue-A/links/issue-B` | `200 OK`<br>Rút bớt link khỏi mảng `links`. | Đồng thời xóa link ở cả Issue A và Issue B khỏi database. |

---

## 4. Phân Trang & Lọc Issue (Pagination & Filtering - `GET /api/v1/projects/:projectId/issues`)

| ID | Tên Kịch Bản | Query Parameters | Output Kỳ Vọng |
| :--- | :--- | :--- | :--- |
| **LS-01** | Phân trang mặc định (Page 1, Limit 10) | Không truyền query params | `200 OK`<br>`page: 1`, `limit: 10`, `total: N`, `data: [...]` |
| **LS-02** | Tìm kiếm từ khóa theo tên/tóm tắt | `search=login` | `200 OK`<br>Trả về danh sách các Issue có `summary` chứa từ khóa `"login"` (Case-insensitive). |
| **LS-03** | Lọc theo Người thực hiện (Assignee) | `assigneeId=user-123` | `200 OK`<br>Trả về chỉ các Issue được phân công cho `user-123`. |
| **LS-04** | Lọc theo Trạng thái & Loại Issue | `status=TODO&type=BUG` | `200 OK`<br>Kết hợp điều kiện AND giữa `status` và `type`. |
| **LS-05** | Lọc danh sách Issue gốc (Chưa có Parent) | `hasParent=false` | `200 OK`<br>Chỉ trả về các Issue cấp cao (Epic, Story, Task) chưa bị lồng con. |
