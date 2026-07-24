# Implementation Notes - System Config, Issue Hierarchy & Group Members Enhancement

## Summary of Changes

### 1. System Configuration Module (`SystemConfig`)
- Added domain model `SystemConfig` and repository interface `ISystemConfigRepository`.
- Implemented `SystemConfigSchema` (Mongoose) and `SystemConfigRepository`.
- Added use cases for retrieving and updating system configurations.
- Created `SystemConfigController` with proper route definitions and permission guards.

### 2. Group & Group Member Management
- Refactored `Group` domain model and split DTOs into structured `common/`, `create-group/`, and `update-group/`.
- Introduced `GroupMember` model, schema, repository interface, and repository implementation to handle group memberships cleanly.
- Updated `GroupController` and use cases (`create-group`, `update-group`, `get-groups`) to support explicit group member management.

### 3. Issue Hierarchy & Parent-Child Relationships
- Defined `ISSUE_HIERARCHY` constants (`EPIC` -> `STORY`/`TASK`/`BUG` -> `SUBTASK`).
- Updated `Issue` model and schema to track `parentId`, `hierarchyLevel`, and child relations.
- Enhanced `IssueRepository` with recursive/tree lookup helpers and child issue querying (`get-issue-children`).
- Updated `create-issue` and `update-issue` use cases to enforce valid parent-child hierarchy rules.

### 4. Auth & User Profile Improvements
- Added `update-profile` usecase and DTOs to allow authenticated users to update their profile metadata.
- Optimized `PermissionsGuard` with `PERMISSIONS_MASK` for efficient bitwise/masked permission checking.
- Updated `JwtStrategy` to populate user context including active permissions.

### 5. Architectural & Quality Tradeoffs
- **DTO Splitting**: Migrated monolithic DTOs into organized subfolders (`common`, `create-*`, `update-*`) for better maintainability.
- **Repository Isolation**: Decoupled Mongoose schemas from core domain interfaces using Clean Architecture mapper patterns.
- **Git Cleanliness**: Excluded transient local testing scripts (`fix-*.js`, `test-*.js`, `patch_*.js`, `mongo_dump/`) from version control.
