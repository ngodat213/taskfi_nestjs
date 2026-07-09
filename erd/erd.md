# Database Entity Relationship Diagram (ERD)

Dưới đây là sơ đồ thực thể liên kết (ERD) cho cấu trúc cơ sở dữ liệu của dự án Taskfi, được xây dựng dựa trên các Mongoose schemas (`src/infrastructure/schemas`).

```mermaid
erDiagram
    WORKSPACE ||--o{ WORKSPACE_MEMBER : "has"
    WORKSPACE ||--|| WORKSPACE_CONFIG : "has configuration"
    WORKSPACE ||--o{ PROJECT : "contains"
    WORKSPACE ||--o{ TEAM : "has"
    
    USER ||--o{ WORKSPACE_MEMBER : "participates as"
    USER ||--o{ TEAM : "belongs to"
    USER ||--o{ ISSUE : "assigned / reported"
    USER ||--o{ COMMENT : "writes"
    USER ||--o{ WORKLOG : "logs time"
    USER ||--o{ AUDIT_LOG : "performs action"
    USER ||--o{ MEDIA : "uploads"
    
    ROLE ||--o{ WORKSPACE_MEMBER : "defines permissions for"
    
    TEAM ||--o{ PROJECT : "assigned to"
    TEAM ||--o{ ISSUE : "handles"
    
    PROJECT ||--o{ ISSUE : "contains"
    PROJECT ||--o{ BOARD : "has"
    PROJECT ||--o{ SPRINT : "has"
    
    
    SPRINT ||--o{ ISSUE : "includes"
    
    
    ISSUE ||--o{ COMMENT : "has"
    ISSUE ||--o{ WORKLOG : "tracks"
    ISSUE ||--o{ ISSUE : "links to (parent/child/related)"
    
    WORKSPACE {
        ObjectId _id PK
        string name
        string logo_url
        Date createdAt
        Date updatedAt
        Date deletedAt
    }
    
    WORKSPACE_CONFIG {
        ObjectId _id PK
        ObjectId workspace_id FK
        Object[] statuses
        Object[] issue_types
        Date createdAt
        Date updatedAt
    }
    
    USER {
        ObjectId _id PK
        ObjectId team_id FK
        string email
        string password_hash
        string full_name
        string avatar_url
        boolean is_email_verified
        string status
        string global_role
        string[] fcm_tokens
        Date last_login_at
        Date createdAt
        Date updatedAt
        Date deletedAt
    }
    
    WORKSPACE_MEMBER {
        ObjectId _id PK
        ObjectId workspace_id FK
        ObjectId user_id FK
        ObjectId role_id FK
        Date createdAt
        Date updatedAt
        Date deletedAt
    }
    
    ROLE {
        ObjectId _id PK
        ObjectId workspace_id FK
        string name
        string description
        string[] permissions
        Date createdAt
        Date updatedAt
        Date deletedAt
    }
    
    TEAM {
        ObjectId _id PK
        ObjectId workspace_id FK
        string name
        string description
        ObjectId lead_id FK
        Date createdAt
        Date updatedAt
        Date deletedAt
    }
    
    PROJECT {
        ObjectId _id PK
        ObjectId workspace_id FK
        string name
        string key
        string description
        ObjectId lead_id FK
        ObjectId[] team_ids FK
        Date createdAt
        Date updatedAt
        Date deletedAt
    }
    
    ISSUE {
        ObjectId _id PK
        ObjectId project_id FK
        ObjectId team_id FK
        string key
        string title
        string description
        string type
        string status
        ObjectId reporter_id FK
        ObjectId assignee_id FK
        ObjectId sprint_id FK
        ObjectId parent_id FK
        string priority
        number story_point
        Date createdAt
        Date updatedAt
        Date deletedAt
    }
    
    
    SPRINT {
        ObjectId _id PK
        ObjectId project_id FK
        string name
        string goal
        Date start_date
        Date end_date
        string status
        Date createdAt
        Date updatedAt
        Date deletedAt
    }
    
    BOARD {
        ObjectId _id PK
        ObjectId project_id FK
        string name
        string type
        Object[] columns
        Date createdAt
        Date updatedAt
        Date deletedAt
    }
    
    COMMENT {
        ObjectId _id PK
        ObjectId issue_id FK
        ObjectId user_id FK
        string content
        Date createdAt
        Date updatedAt
        Date deletedAt
    }
    
    WORKLOG {
        ObjectId _id PK
        ObjectId issue_id FK
        ObjectId user_id FK
        number time_spent_seconds
        string comment
        Date started_at
        Date createdAt
        Date updatedAt
        Date deletedAt
    }
    
    AUDIT_LOG {
        ObjectId _id PK
        ObjectId workspace_id FK
        ObjectId user_id FK
        string action
        string entity_type
        ObjectId entity_id
        Date createdAt
        Date updatedAt
        Date deletedAt
    }
```

## Các Mối Quan Hệ Chính:
1. **Workspace & Users**: Người dùng (User) tham gia vào Workspace thông qua bảng trung gian `WORKSPACE_MEMBER` với một `ROLE` (Quyền) nhất định.
2. **Projects & Teams**: Một Workspace có nhiều Project và Team. Các Team được gán vào làm việc trong các Project.
3. **Issues (Công việc)**: Các Issue thuộc về một Project và có thể nằm trong một Sprint, được gán cho User (Assignee), thuộc một Team, có Loại công việc (Type) và Trạng thái (Status) cụ thể (lưu dưới dạng chuỗi Enum).
4. **Boards & Sprints**: Dùng để quản lý tiến độ các Issue trong Project.
5. **Worklog & Comments**: User có thể ghi nhận thời gian làm việc (Worklog) và bình luận (Comment) trên từng Issue.
