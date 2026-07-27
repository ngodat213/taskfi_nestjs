# Tài Liệu Kiến Trúc & Luồng Quản Lý Issue (Issue Flow) - TaskFi NestJS

Tài liệu này mô tả chi tiết kiến trúc, các sơ đồ Mermaid (Sequence & Architecture Diagrams), quy tắc phân cấp Issue (Issue Hierarchy Rules), cơ chế liên kết hai chiều (Bidirectional Issue Linking), kiểm tra cấu hình Workspace (`WorkspaceConfig`), kiến trúc xử lý bất đồng bộ (Async EventBus / Queue) và danh sách API của phân hệ **Issue Management** trong dự án **TaskFi NestJS**.

---

## 1. Tổng Quan Kiến Trúc (Architecture Overview)

Phân hệ Quản lý Issue được thiết kế theo chuẩn **Clean Architecture** kết hợp với các kỹ thuật tối ưu hiệu năng (Caching, Atomic Operation, Event-Driven Background Workers):

- **Infrastructure Layer**:
  - `IssueController` (`/api/v1/projects/:projectId/issues`, `/api/v1/issues/:issueId/*`): Tiếp nhận REST API requests, kiểm tra và validate DTOs.
  - `JwtAuthGuard` & `PermissionsGuard`: Kiểm tra JWT Token và phân quyền Bitmask động (`task:create`, `task:update`, `task:delete`, `comment:create`).
- **Use Cases Layer**: Chứa toàn bộ các nghiệp vụ xử lý Issue độc lập (`src/usecases/issue/*`):
  - `CreateIssueUseCase`, `UpdateIssueUseCase`, `GetIssueUseCase`, `GetIssuesUseCase`, `DeleteIssueUseCase`, `GetIssueStatsUseCase`, `GetIssueChildrenUseCase`, `LinkIssueUseCase`, `UnlinkIssueUseCase`, `AddCommentUseCases`, `GetCommentsUseCases`, `GetActivitiesUseCases`.
- **Domain & Persistence Layer**:
  - `IssueRepository`: Thao tác với MongoDB `issues` collection, xử lý sinh `issueKey` nguyên tử (Atomic Counter), ánh xạ 2 chiều Issue Link.
  - `WorkspaceConfigRepository` & **Redis/In-Memory Cache**: Kiểm tra tính hợp lệ của `type` và `status` theo từng Workspace mà không tốn I/O DB nối tiếp.
  - `EventBus / EventEmitter2`: Phát sự kiện `issue.created`, `issue.updated` bất đồng bộ.
  - `AuditLogWorker`: Xử lý ghi log vết thay đổi (Audit Trail) ở background.
  - `NotificationWorker`: Xử lý gửi tin nhắn đẩy FCM Push Notification cho Assignee ở background.

```mermaid
graph TD
    Client[Client App / Frontend]

    subgraph Infrastructure Layer
        Controller[IssueController]
        JwtGuard[JwtAuthGuard]
        PermGuard[PermissionsGuard / Bitmask Check]
    end

    subgraph UseCases Layer
        CreateIssueUC[CreateIssueUseCase]
        UpdateIssueUC[UpdateIssueUseCase]
        GetIssuesUC[GetIssuesUseCase]
        LinkIssueUC[LinkIssueUseCase]
        UnlinkIssueUC[UnlinkIssueUseCase]
        AddCommentUC[AddCommentUseCases]
    end

    subgraph Cache & Event Infrastructure
        Cache[(Redis / Node Cache)]
        EventBus[EventBus / EventEmitter2]
        AuditWorker[AuditLog Worker]
        FCMWorker[FCM Push Notification Worker]
    end

    subgraph Domain & Persistence
        IssueRepo[(Issue Repository / Mongo)]
        WorkspaceConfigRepo[(Workspace Config Repository)]
        AuditLogRepo[(Audit Log Repository)]
    end

    Client --> JwtGuard --> PermGuard --> Controller
    Controller --> CreateIssueUC
    CreateIssueUC --> Cache
    CreateIssueUC --> IssueRepo
    CreateIssueUC --> EventBus
    EventBus --> AuditWorker --> AuditLogRepo
    EventBus --> FCMWorker
```

---

## 2. Quy Tắc Phân Cấp Issue (Issue Hierarchy Rules)

Hệ thống quy định nghiêm ngặt phân cấp mối quan hệ Cha - Con (Parent - Child) giữa các loại Issue:

```mermaid
graph TD
    EPIC["EPIC (Cấp 1)"] --> STORY["STORY (Cấp 2)"]
    EPIC --> TASK["TASK (Cấp 2)"]
    EPIC --> BUG["BUG (Cấp 2)"]
    
    STORY --> SUBTASK["SUBTASK (Cấp 3)"]
    TASK --> SUBTASK
    BUG --> SUBTASK
```

### Bảng Ràng Buộc Phân Cấp Parent - Child:

| Loại Issue (Child) | Parent Hợp Lệ | Hành Vi Chặn (Invalid Parent) |
| :--- | :--- | :--- |
| **`EPIC`** | **Không được phép có Parent** | Gắn `parentId` cho EPIC $\rightarrow$ `400 Bad Request` (`issue.error.INVALID_PARENT_TYPE`) |
| **`STORY`** | `EPIC` | Parent phải là `EPIC`. Parent là `SUBTASK` $\rightarrow$ `400 Bad Request` |
| **`TASK`** | `EPIC` | Parent phải là `EPIC`. Parent là `SUBTASK` $\rightarrow$ `400 Bad Request` |
| **`BUG`** | `EPIC` | Parent phải là `EPIC`. Parent là `SUBTASK` $\rightarrow$ `400 Bad Request` |
| **`SUBTASK`** | `STORY`, `TASK`, `BUG` | Parent phải là Story/Task/Bug. Parent là `EPIC` $\rightarrow$ `400 Bad Request` |

---

## 3. Luồng Xử Lý Chi Tiết (Sequence Diagrams)

### 3.1. Luồng Tạo Mới Issue Tối Ưu High-Performance (`POST /projects/:projectId/issues`)

Luồng xử lý được thiết kế tối ưu chống **Race Condition** (Atomic Counter `issueKey`), tích hợp **Cache Config**, **MongoDB Transaction Session** và **Background Event Driven System**:

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Ctrl as IssueController
    participant UC as CreateIssueUseCase
    participant Cache as Redis / Cache System
    participant IssueRepo as IssueRepository
    participant EventBus as Event / Queue System

    User->>Ctrl: POST /projects/:projectId/issues (CreateIssueDto)
    Ctrl->>UC: execute(userId, projectId, data)

    par Truy vấn Project & Workspace Config
        UC->>IssueRepo: findProjectWithWorkspace(projectId)
        UC->>Cache: getWorkspaceConfig(workspaceId)
    end

    alt Project không tồn tại
        IssueRepo-->>UC: null
        UC-->>User: 404 Not Found (project.error.NOT_FOUND)
    end

    UC->>UC: Validate `data.type` & `data.status` với Cache Config

    opt Có parentId
        UC->>IssueRepo: findById(parentId)
        UC->>UC: Validate parent type & parent.projectId == projectId
        alt Parent thuộc Project khác
            UC-->>User: 400 Bad Request (issue.error.PARENT_BELONGS_TO_ANOTHER_PROJECT)
        end
    end

    Note over UC,IssueRepo: Bắt đầu MongoDB Transaction Session (Atomic Operation)
    rect rgb(240, 248, 255)
        UC->>IssueRepo: getNextIssueKeyAndCreate(projectId, issueData)
        Note over IssueRepo: Atomic findOneAndUpdate (Counter) + Insert Issue Document
        IssueRepo-->>UC: createdIssue
    end
    Note over UC,IssueRepo: Commit Transaction

    UC->>EventBus: emit('issue.created', { createdIssue, userId })
    Note over EventBus: Background Workers tự xử lý song song:<br/>1. Insert AuditLog<br/>2. Gửi FCM Push Notification cho Assignee

    UC-->>Ctrl: Issue Domain Model
    Ctrl-->>User: 201 Created (IssueResponseDto)
```

#### ⚡ Bảng So Sánh Hiệu Năng Luồng Tạo Issue:

| Tiêu Chí | Thiết Kế Truyền Thống | Thiết Kế Tối Ưu Hiện Tại |
| :--- | :--- | :--- |
| **Số lần Query DB (I/O)** | 5 – 6 DB calls (Sequential) | **1 – 2 DB calls** (Nhờ Cache & Parallel Query) |
| **Độ trễ Response (Latency)** | ~150ms - 300ms | **~30ms - 50ms** |
| **An toàn Concurrency (Race Condition)** | ❌ Dễ đụng độ trùng `issueKey` | **✅ An toàn tuyệt đối** (Atomic `findOneAndUpdate`) |
| **Xử lý sự cố (Data Consistency)** | ❌ Rủi ro dữ liệu mồ côi | **✅ Đảm bảo nhờ Mongo Session Transaction Rollback** |
| **Tính mở rộng (Scalability)** | Bị nghẽn do AuditLog/FCM đồng bộ | **✅ Tách biệt hoàn toàn nhờ Background Event System** |

---

### 3.2. Luồng Cập Nhật Issue (`PUT /projects/:projectId/issues/:issueId`)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Ctrl as IssueController
    participant UC as UpdateIssueUseCase
    participant IssueRepo as IssueRepository
    participant Cache as Redis / Cache System
    participant EventBus as Event System

    User->>Ctrl: PUT /projects/:projectId/issues/:issueId (UpdateIssueDto)
    Ctrl->>UC: execute(projectId, issueId, updateData, userId)
    
    UC->>IssueRepo: findById(issueId)
    alt Issue không tồn tại HOẶC issue.projectId != projectId
        IssueRepo-->>UC: null / Mismatch
        UC-->>User: 404 Not Found (issue.error.NOT_FOUND)
    end

    opt Có cập nhật Type hoặc Status
        UC->>Cache: Validate type & status với WorkspaceConfig
    end

    opt Đổi Type sang SUBTASK khi đang chứa Issue con
        UC->>IssueRepo: findChildrenByIssueId(issueId)
        alt Đang chứa Issue con
            UC-->>User: 400 Bad Request (issue.error.CANNOT_CHANGE_TYPE_HAS_CHILDREN)
        end
    end

    opt Có cập nhật parentId (Khác parentId hiện tại)
        UC->>UC: Check issueId != updateData.parentId (Chặn Self-Parent)
        opt updateData.parentId != null
            UC->>IssueRepo: findById(updateData.parentId)
            alt Parent thuộc Project khác
                UC-->>User: 400 Bad Request (issue.error.PARENT_BELONGS_TO_ANOTHER_PROJECT)
            end
            UC->>UC: Validate Parent Type & Check Vòng lặp Phân cấp (Circular Loop)
            alt Vòng lặp Phân cấp (A -> B -> A)
                UC-->>User: 400 Bad Request (issue.error.CIRCULAR_PARENT_DEPENDENCY)
            end
        end
    end

    UC->>IssueRepo: updateWithVersion(issueId, updateData, currentVersion)
    alt Version Mismatch (Optimistic Lock Fail)
        IssueRepo-->>UC: VersionConflictError
        UC-->>User: 409 Conflict (issue.error.CONCURRENT_UPDATE)
    end

    IssueRepo-->>UC: updatedIssue

    UC->>EventBus: emit('issue.updated', { issueId, oldIssue, updatedIssue, userId })
    Note over EventBus: Async Workers:<br/>1. Thao tác Diff Engine & Insert AuditLog<br/>2. Gửi Push Notification (khi đổi Assignee/Status)

    UC-->>Ctrl: updatedIssue
    Ctrl-->>User: 200 OK (IssueResponseDto)
```

---

### 3.3. Luồng Liên Kết Issue 2 Chiều (Bidirectional Issue Linking)

Khi liên kết **Issue A** tới **Issue B** với loại liên kết (link type), hệ thống tự động sinh liên kết nghịch đảo tương ứng trên **Issue B**:

| Loại Liên Kết (A $\rightarrow$ B) | Loại Liên Kết Nghịch Đảo (B $\rightarrow$ A) |
| :--- | :--- |
| `blocks` | `is_blocked_by` |
| `is_blocked_by` | `blocks` |
| `relates_to` | `relates_to` |
| `duplicates` | `is_duplicated_by` |
| `is_duplicated_by` | `duplicates` |
| `causes` | `is_caused_by` |
| `is_caused_by` | `causes` |
| `clones` | `is_cloned_by` |
| `is_cloned_by` | `clones` |

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Ctrl as IssueController
    participant UC as LinkIssueUseCase
    participant IssueRepo as IssueRepository

    User->>Ctrl: POST /issues/:issueId/links (targetIssueId, type)
    Ctrl->>UC: execute(issueId, targetIssueId, type, userId)
    
    alt issueId == targetIssueId
        UC-->>User: 400 Bad Request (issue.error.CANNOT_LINK_SELF)
    end

    UC->>IssueRepo: addLink(issueId, targetIssueId, type)
    UC->>IssueRepo: addLink(targetIssueId, issueId, reciprocalType)
    IssueRepo-->>UC: success
    UC-->>Ctrl: updatedIssue
    Ctrl-->>User: 200 OK (IssueResponseDto)
```

---

### 3.4. Luồng Lấy Danh Sách Issue Phân Trang & Lọc (`GET /projects/:projectId/issues`)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Ctrl as IssueController
    participant UC as GetIssuesUseCase
    participant IssueRepo as IssueRepository

    User->>Ctrl: GET /projects/:projectId/issues?page=1&limit=10&search=...&status=...
    Ctrl->>UC: execute(projectId, page, limit, filters)
    UC->>IssueRepo: findByProjectId(projectId, page, limit, filters)
    Note over IssueRepo: MongoDB Compound Query & Pagination (skip/limit)
    IssueRepo-->>UC: { data: Issue[], total: number }
    UC-->>Ctrl: PaginatedIssues
    Ctrl-->>User: 200 OK (PaginationDto<IssueResponseDto>)
```

---

### 3.5. Luồng Lấy Thống Kê Issue (`GET /projects/:projectId/issues/statistics`)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Ctrl as IssueController
    participant UC as GetIssueStatsUseCase
    participant IssueRepo as IssueRepository

    User->>Ctrl: GET /projects/:projectId/issues/statistics?teamId=...
    Ctrl->>UC: execute(projectId, filters)
    UC->>IssueRepo: getStatistics(projectId, filters)
    Note over IssueRepo: Aggregation Pipeline ($group theo status/type/priority)
    IssueRepo-->>UC: IssueStatsResult
    UC-->>Ctrl: IssueStatsResponseDto
    Ctrl-->>User: 200 OK (IssueStatsResponseDto)
```

---

### 3.6. Luồng Lấy Chi Tiết Issue (`GET /projects/:projectId/issues/:issueId`)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Ctrl as IssueController
    participant UC as GetIssueUseCase
    participant IssueRepo as IssueRepository

    User->>Ctrl: GET /projects/:projectId/issues/:issueId
    Ctrl->>UC: execute(issueId)
    UC->>IssueRepo: findById(issueId)
    alt Issue không tồn tại
        IssueRepo-->>UC: null
        UC-->>User: 404 Not Found (issue.error.NOT_FOUND)
    end
    IssueRepo-->>UC: issue
    UC-->>Ctrl: issue
    Ctrl-->>User: 200 OK (IssueResponseDto)
```

---

### 3.7. Luồng Lấy Danh Sách Issue Con / Subtasks (`GET /projects/:projectId/issues/:issueId/children`)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Ctrl as IssueController
    participant UC as GetIssueChildrenUseCase
    participant IssueRepo as IssueRepository

    User->>Ctrl: GET /projects/:projectId/issues/:issueId/children
    Ctrl->>UC: execute(issueId)
    UC->>IssueRepo: findChildrenByIssueId(issueId)
    IssueRepo-->>UC: childrenIssues[]
    UC-->>Ctrl: childrenIssues[]
    Ctrl-->>User: 200 OK (IssueResponseDto[])
```

---

### 3.8. Luồng Xóa Issue (`DELETE /projects/:projectId/issues/:issueId`)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Ctrl as IssueController
    participant UC as DeleteIssueUseCase
    participant IssueRepo as IssueRepository
    participant EventBus as Event System

    User->>Ctrl: DELETE /projects/:projectId/issues/:issueId
    Ctrl->>UC: execute(issueId, userId)
    UC->>IssueRepo: findById(issueId)
    alt Issue không tồn tại
        IssueRepo-->>UC: null
        UC-->>User: 404 Not Found (issue.error.NOT_FOUND)
    end
    UC->>IssueRepo: delete(issueId)
    IssueRepo-->>UC: success
    UC->>EventBus: emit('issue.deleted', { issueId, userId })
    Note over EventBus: Async Worker ghi AuditLog vết xóa
    UC-->>Ctrl: void
    Ctrl-->>User: 200 OK / 204 No Content
```

---

### 3.9. Luồng Gỡ Liên Kết Issue 2 Chiều (`DELETE /issues/:issueId/links/:targetIssueId`)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Ctrl as IssueController
    participant UC as UnlinkIssueUseCase
    participant IssueRepo as IssueRepository

    User->>Ctrl: DELETE /issues/:issueId/links/:targetIssueId
    Ctrl->>UC: execute(issueId, targetIssueId, userId)
    UC->>IssueRepo: removeLink(issueId, targetIssueId)
    UC->>IssueRepo: removeLink(targetIssueId, issueId)
    IssueRepo-->>UC: updatedIssue
    UC-->>Ctrl: updatedIssue
    Ctrl-->>User: 200 OK (IssueResponseDto)
```

---

### 3.10. Luồng Thêm Bình Luận (`POST /issues/:issueId/comments`)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Ctrl as IssueController
    participant UC as AddCommentUseCase
    participant CommentRepo as CommentRepository
    participant EventBus as Event System

    User->>Ctrl: POST /issues/:issueId/comments (body)
    Ctrl->>UC: execute(issueId, userId, body)
    UC->>CommentRepo: insert(comment)
    CommentRepo-->>UC: createdComment
    UC->>EventBus: emit('comment.created', { createdComment })
    Note over EventBus: Async Worker gửi FCM Push Notification cho Assignee/Reporter
    UC-->>Ctrl: createdComment
    Ctrl-->>User: 201 Created (Comment)
```

---

### 3.11. Luồng Lấy Danh Sách Bình Luận (`GET /issues/:issueId/comments`)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Ctrl as IssueController
    participant UC as GetCommentsUseCase
    participant CommentRepo as CommentRepository

    User->>Ctrl: GET /issues/:issueId/comments
    Ctrl->>UC: execute(issueId)
    UC->>CommentRepo: findByIssueId(issueId)
    CommentRepo-->>UC: comments[]
    UC-->>Ctrl: comments[]
    Ctrl-->>User: 200 OK (Comment[])
```

---

### 3.12. Luồng Lấy Lịch Sử Thay Đổi / Audit Logs (`GET /issues/:issueId/activities`)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant Ctrl as IssueController
    participant UC as GetActivitiesUseCase
    participant AuditLogRepo as AuditLogRepository

    User->>Ctrl: GET /issues/:issueId/activities
    Ctrl->>UC: execute(issueId)
    UC->>AuditLogRepo: findByIssueId(issueId)
    AuditLogRepo-->>UC: auditLogs[]
    UC-->>Ctrl: auditLogs[]
    Ctrl-->>User: 200 OK (AuditLog[])
```

---

## 4. Danh Sách APIs Module Issue

| Method | Endpoint | Description | Perm Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/projects/:projectId/issues` | Tạo Issue mới trong Dự án (Atomic Key) | `task:create` |
| `GET` | `/api/v1/projects/:projectId/issues` | Lấy danh sách Issue (Phân trang & Lọc) | Logged in |
| `GET` | `/api/v1/projects/:projectId/issues/statistics` | Lấy thống kê Issue theo Status/Type/Priority | Logged in |
| `GET` | `/api/v1/projects/:projectId/issues/:issueId` | Lấy thông tin chi tiết một Issue | Logged in |
| `GET` | `/api/v1/projects/:projectId/issues/:issueId/children` | Lấy danh sách Subtasks (Issue con) | Logged in |
| `PUT` | `/api/v1/projects/:projectId/issues/:issueId` | Cập nhật thông tin Issue | `task:update` |
| `DELETE` | `/api/v1/projects/:projectId/issues/:issueId` | Xóa một Issue | `task:delete` |
| `POST` | `/api/v1/issues/:issueId/links` | Tạo liên kết 2 chiều giữa 2 Issues | `task:update` |
| `DELETE` | `/api/v1/issues/:issueId/links/:targetIssueId` | Xóa liên kết 2 chiều giữa 2 Issues | `task:update` |
| `POST` | `/api/v1/issues/:issueId/comments` | Thêm bình luận vào Issue | `comment:create` |
| `GET` | `/api/v1/issues/:issueId/comments` | Lấy danh sách bình luận của Issue | Logged in |
| `GET` | `/api/v1/issues/:issueId/activities` | Lấy vết lịch sử thay đổi (Audit Logs) | Logged in |

---

## 5. Cấu Trúc Phản Hồi Lỗi Chuẩn (Standardized API Error Response Schema)

Toàn bộ các API khi gặp ngoại lệ sẽ trả về JSON chuẩn chứa thuộc tính **`errorKey`** (mã lỗi kỹ thuật dạng hằng số) song song với `message` (chuỗi văn bản đã được bản dịch i18n). Điều này giúp Frontend phân loại chính xác vị trí trường lỗi trên UI mà không bị phụ thuộc vào ngôn ngữ hiển thị:

```json
{
  "success": false,
  "statusCode": 400,
  "errorCode": "Bad Request",
  "errorKey": "issue.error.TYPE_NOT_CONFIGURED",
  "message": "Loại vấn đề chưa được cấu hình cho không gian làm việc này"
}
```

### Bảng Mã Lỗi `errorKey` Phân Hệ Issue (Đầy Đủ 100% Mã Lỗi):

| `errorKey` | Trạng Thái HTTP | Nội Dung Thông Báo Dịch (i18n) | Ý Nghĩa & Vị Trí Hiển Thị Phía Client (Frontend) |
| :--- | :--- | :--- | :--- |
| `issue.error.NOT_FOUND` | `404 Not Found` | Không tìm thấy vấn đề | Issue ID không tồn tại trong DB hoặc Mismatch Project ID trên URL. |
| `issue.error.TYPE_NOT_CONFIGURED` | `400 Bad Request` | Loại vấn đề chưa được cấu hình cho không gian làm việc này | Loại Issue không có trong `WorkspaceConfig`. Hiển thị Tooltip tại ô chọn `Type`. |
| `issue.error.STATUS_NOT_CONFIGURED` | `400 Bad Request` | Trạng thái chưa được cấu hình cho không gian làm việc này | Trạng thái không có trong `WorkspaceConfig`. Hiển thị Tooltip tại ô chọn `Status`. |
| `issue.error.INVALID_PARENT_TYPE` | `400 Bad Request` | Loại vấn đề cha không hợp lệ | Vi phạm quy tắc phân cấp Cha-Con (VD: Epic có Parent). Hiển thị Tooltip tại ô `Parent Task`. |
| `issue.error.PARENT_NOT_FOUND` | `404 Not Found` | Không tìm thấy công việc cha | `parentId` truyền lên không tồn tại. Hiển thị Tooltip tại ô `Parent Task`. |
| `issue.error.PARENT_BELONGS_TO_ANOTHER_PROJECT` | `400 Bad Request` | Công việc cha phải thuộc cùng một dự án | Parent và Child nằm ở 2 dự án khác nhau. Hiển thị Tooltip tại ô `Parent Task`. |
| `issue.error.CANNOT_PARENT_SELF` | `400 Bad Request` | Không thể đặt công việc làm cha của chính nó | Chọn chính mình làm Parent. Hiển thị Tooltip tại ô `Parent Task`. |
| `issue.error.CIRCULAR_PARENT_DEPENDENCY` | `400 Bad Request` | Không thể gán phụ thuộc vòng lặp giữa các công việc | Vòng lặp phân cấp $A \rightarrow B \rightarrow A$. Hiển thị Tooltip tại ô `Parent Task`. |
| `issue.error.CANNOT_CHANGE_TYPE_HAS_CHILDREN` | `400 Bad Request` | Không thể thay đổi loại công việc sang Subtask khi đang có công việc con | Đổi Story sang Subtask khi chứa Issue con. Hiển thị Tooltip tại ô `Type`. |
| `issue.error.ASSIGNEE_NOT_IN_WORKSPACE` | `400 Bad Request` | Người được giao không thuộc không gian làm việc này | Assignee không nằm trong danh sách Workspace Members. Hiển thị Tooltip tại ô `Assignee`. |
| `issue.error.ASSIGNEE_NOT_IN_PROJECT` | `400 Bad Request` | Người được giao không thuộc dự án này | Assignee chưa được add vào Project. Hiển thị Tooltip tại ô `Assignee`. |
| `issue.error.INVALID_DUE_DATE` | `400 Bad Request` | Ngày hết hạn không được nhỏ hơn ngày bắt đầu | `dueDate` nhỏ hơn ngày hiện tại / start date. Hiển thị Tooltip tại ô `Due Date`. |
| `issue.error.CANNOT_LINK_SELF` | `400 Bad Request` | Không thể tự liên kết công việc với chính nó | Đặt liên kết tự trỏ tới chính mình. Hiển thị Tooltip tại Issue Linking UI. |
| `issue.error.TARGET_NOT_FOUND` | `404 Not Found` | Không tìm thấy công việc đích để liên kết | Target Issue ID trong đợt link 2 chiều không tồn tại. Hiển thị Toast thông báo. |
| `issue.error.CONCURRENT_UPDATE` | `409 Conflict` | Dữ liệu đã bị thay đổi bởi người dùng khác. Vui lòng thử lại | Trùng lặp cập nhật đồng thời (Optimistic Lock). Hiển thị Toast yêu cầu Reload. |
| `issue.error.UPDATE_FAILED` | `400 Bad Request` | Cập nhật vấn đề thất bại | Thao tác ghi DB bị lỗi hoặc không có bản ghi nào bị ảnh hưởng. Hiển thị Toast thông báo. |
| `validation_error` | `400 Bad Request` | Validation failed | Dữ liệu DTO vi phạm ràng buộc `class-validator` (Chi tiết trong `validationErrors`). |

---

## 6. Hướng Dẫn Frontend Tích Hợp API Workspace Config

Phân hệ Issue hỗ trợ tính năng tùy chỉnh linh hoạt **Statuses** và **Issue Types** cho từng Workspace. Frontend **tuyệt đối không hardcode enum cứng**, mà cần lấy dữ liệu từ API Workspace Config để map lên giao diện.

### 6.1. Endpoints Workspace Config

| Method | Endpoint | Mô Tả | Quyền Yêu Cầu |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/workspaces/:workspaceId/config` | Lấy danh sách Statuses & IssueTypes động của Workspace | Yêu cầu Đăng nhập |
| `PUT` | `/api/v1/workspaces/:workspaceId/config` | Cập nhật danh sách Statuses & IssueTypes của Workspace | `workspace:update` |

### 6.2. Dữ Liệu Response Mẫu (`GET /api/v1/workspaces/:workspaceId/config`)

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Success",
  "data": {
    "workspaceId": "66a4f9999999999999999999",
    "statuses": [
      { "id": "st_1", "key": "TODO", "name": "To Do", "category": "TODO", "color": "#64748b", "isDefault": true, "no": 1 },
      { "id": "st_2", "key": "IN_PROGRESS", "name": "In Progress", "category": "IN_PROGRESS", "color": "#3b82f6", "isDefault": false, "no": 2 },
      { "id": "st_3", "key": "IN_REVIEW", "name": "In Review", "category": "IN_PROGRESS", "color": "#f59e0b", "isDefault": false, "no": 3 },
      { "id": "st_4", "key": "DONE", "name": "Done", "category": "DONE", "color": "#10b981", "isDefault": false, "no": 4 }
    ],
    "issueTypes": [
      { "id": "it_1", "key": "epic", "name": "Epic", "icon": "lightning", "isDefault": false, "no": 1 },
      { "id": "it_2", "key": "story", "name": "Story", "icon": "bookmark", "isDefault": true, "no": 2 },
      { "id": "it_3", "key": "task", "name": "Task", "icon": "check-square", "isDefault": false, "no": 3 },
      { "id": "it_4", "key": "bug", "name": "Bug", "icon": "bug", "isDefault": false, "no": 4 },
      { "id": "it_5", "key": "subtask", "name": "Subtask", "icon": "arrow-down-right", "isSubtask": true, "isDefault": false, "no": 5 }
    ],
    "priorities": [
      { "id": "pr_1", "key": "critical", "name": "Critical", "color": "#ef4444", "icon": "warning-circle", "isDefault": false, "no": 1 },
      { "id": "pr_2", "key": "high", "name": "High", "color": "#f97316", "icon": "caret-up", "isDefault": false, "no": 2 },
      { "id": "pr_3", "key": "medium", "name": "Medium", "color": "#f59e0b", "icon": "equals", "isDefault": true, "no": 3 },
      { "id": "pr_4", "key": "low", "name": "Low", "color": "#3b82f6", "icon": "caret-down", "isDefault": false, "no": 4 }
    ],
    "linkTypes": [
      { "type": "blocks", "inverseType": "is_blocked_by", "inwardLabel": "is blocked by", "outwardLabel": "blocks" },
      { "type": "relates_to", "inverseType": "relates_to", "inwardLabel": "relates to", "outwardLabel": "relates to" },
      { "type": "causes", "inverseType": "is_caused_by", "inwardLabel": "is caused by", "outwardLabel": "causes" },
      { "type": "duplicates", "inverseType": "is_duplicated_by", "inwardLabel": "is duplicated by", "outwardLabel": "duplicates" }
    ],
    "createdAt": "2026-07-27T00:00:00.000Z",
    "updatedAt": "2026-07-27T00:00:00.000Z"
  }
}
```

### 6.3. Quy Tắc Ánh Xạ Phía Frontend (Next.js / React App)

1. **Giao Diện Render Động 100% (Không Hardcode Enum)**:
   - Loại bỏ enum cứng cho `IssueStatus`, `IssueType`, `IssuePriority`, `IssueLinkType`.
   - Lấy danh mục động trực tiếp từ `useWorkspaceConfig(workspaceId)`.
2. **Cờ Mặc Định (`isDefault` & `isSubtask`)**:
   - Khi mở Modal Tạo Issue mới, FE tự động chọn Status có `isDefault: true` (ví dụ `To Do`) và Priority có `isDefault: true` (ví dụ `Medium`).
   - Khi chọn tạo Subtask, FE tự động chọn Issue Type có `isSubtask: true`.
3. **Ánh Xạ Trực Tiếp Vào Dropdowns UI**:
   ```tsx
   const { data: config } = useWorkspaceConfig(activeWorkspaceId);

   // Priority Options
   const priorityOptions = (config?.priorities || []).map((p) => ({
     value: p.name,
     label: p.name,
     color: p.color,
     icon: p.icon,
   }));

   // Link Type Options
   const linkOptions = (config?.linkTypes || []).map((l) => ({
     value: l.type,
     label: l.outwardLabel,
     inwardLabel: l.inwardLabel,
   }));
   ```

---

## 7. Hướng Dẫn Tích Hợp Phân Hệ Linked Issues (Liên Kết Công Việc 2 Chiều)

Phân hệ Linked Issues hỗ trợ tạo và hủy liên kết 2 chiều tự động (**Bidirectional Link**) giữa 2 công việc bất kỳ trong hệ thống theo chuẩn Clean Architecture (tương tự mô hình Issue Linking của Jira).

### 7.1. Quy Tắc Ánh Xạ Loại Liên Kết 2 Chiều (Inverse Link Mapping)

Khi tạo 1 liên kết từ **Issue A** tới **Issue B** với loại `type`, Backend sẽ tự động tính toán loại liên kết đảo ngược `inverseType` và lưu đồng thời vào DB cho cả 2 Issue:

| Loại Liên Kết (Source Type) | Loại Liên Kết Đảo Ngược (Target Inverse Type) | Ý Nghĩa Nghiệp Vụ |
| :--- | :--- | :--- |
| `blocks` | `is_blocked_by` | Issue A chặn tiến độ của Issue B |
| `is_blocked_by` | `blocks` | Issue A bị chặn tiến độ bởi Issue B |
| `relates_to` | `relates_to` | Issue A liên quan đến Issue B (2 chiều đối xứng) |
| `causes` | `is_caused_by` | Issue A là nguyên nhân gây ra Issue B |
| `is_caused_by` | `causes` | Issue A bị gây ra bởi Issue B |
| `duplicates` | `is_duplicated_by` | Issue A trùng lặp nội dung với Issue B |
| `is_duplicated_by` | `duplicates` | Issue A được phát hiện bị trùng lặp bởi Issue B |
| `clones` | `is_cloned_by` | Issue A nhân bản nội dung từ Issue B |
| `is_cloned_by` | `clones` | Issue A được nhân bản thành Issue B |

---

### 7.2. Danh Sách Endpoints Linked Issues

| Method | Endpoint | Description | Quyền Yêu Cầu |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/issues/:issueId/links` | Tạo liên kết 2 chiều giữa `:issueId` và `targetIssueId` | Quyền `task:update` |
| `DELETE` | `/api/v1/issues/:issueId/links/:targetIssueId` | Hủy liên kết 2 chiều giữa `:issueId` và `:targetIssueId` | Quyền `task:update` |

---

### 7.3. Request Payload Mẫu (`POST /api/v1/issues/:issueId/links`)

```json
{
  "targetIssueId": "66a4f9999999999999999999",
  "type": "blocks"
}
```

#### Quy Trình Xử Lý Phía Backend (`LinkIssueUseCase`):
1. **Kiểm Tra Ràng Buộc Rõ Ràng**:
   - `CANNOT_LINK_SELF`: Không cho phép tự liên kết Issue với chính nó (`sourceIssueId === targetIssueId`).
   - `NOT_FOUND` / `TARGET_NOT_FOUND`: Kiểm tra sự tồn tại của cả Source Issue và Target Issue.
2. **Thực Thi Ghi Đã Chiều Đồng Thời (`Promise.all`)**:
   - Gán `links: [{ targetIssueId: B, type: "blocks" }]` vào Issue A.
   - Gán `links: [{ targetIssueId: A, type: "is_blocked_by" }]` vào Issue B.
3. **Tự Động Ghi Audit Logs Cho Cả 2 Issue**:
   - Tạo Audit Log ghi lại lịch sử thay đổi `links` cho cả Issue A và Issue B.

---

### 7.4. Hướng Dẫn Code Frontend Tích Hợp (React / Next.js)

#### 1. Khai báo API Services (`issue-link.service.ts`)
```typescript
import { api } from '@/lib/api';

export const issueLinkService = {
  // Tạo liên kết 2 chiều
  async createLink(sourceIssueId: string, targetIssueId: string, type: string) {
    const res = await api.post(`/issues/${sourceIssueId}/links`, {
      targetIssueId,
      type,
    });
    return res.data.data;
  },

  // Hủy liên kết 2 chiều
  async removeLink(sourceIssueId: string, targetIssueId: string) {
    const res = await api.delete(`/issues/${sourceIssueId}/links/${targetIssueId}`);
    return res.data.data;
  },
};
```

#### 2. Tích hợp Custom Mutation Hook (`use-issue-link.ts`)
```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { issueLinkService } from '@/services/issue-link.service';

export function useCreateIssueLink(sourceIssueId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ targetIssueId, type }: { targetIssueId: string; type: string }) =>
      issueLinkService.createLink(sourceIssueId, targetIssueId, type),
    onSuccess: () => {
      // Invalidate cache để UI tự động refetch dữ liệu mới nhất
      queryClient.invalidateQueries({ queryKey: ['issue', sourceIssueId] });
      queryClient.invalidateQueries({ queryKey: ['issues'] });
    },
  });
}
```


