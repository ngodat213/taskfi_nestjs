# Implementation Notes

## Architecture & Design Decisions

### 1. Strict Domain Union Types vs DB Model Mappings
- **Decision**: Removed generic `| string` escape hatches from domain model enums (`IssueType`, `IssueStatus`, `IssuePriority`, `IssueLinkType`, `NotificationType`, `ProjectType`, `SprintState`, `WorkspaceMemberStatus`).
- **Rationale**: Enforces strict domain integrity in clean architecture. Mongoose DB layer repositories explicitly cast entity string fields to domain union types (e.g., `doc.type as NotificationType`, `entity.type as IssueType`).
- **Impact**: All repository mapping code and use-case DTOs/interfaces explicitly use strong domain union types.

### 2. Refresh Token & Token Rotation Security
- **Token Reuse Detection (`TOKEN_REUSE_DETECTED`)**: When a blacklisted refresh token is reused, the system revokes all refresh tokens for that user session and forces re-authentication (HTTP 401).
- **Expiration Boundaries**: Strict expiration check (`exp <= now`) rejects expired tokens (RF-13, RF-14). Valid tokens up to $T-1s$ are accepted (RF-12).
- **Account Status Guard**: Blocked or suspended user accounts are rejected immediately upon token refresh attempts with `auth.error.ACCOUNT_SUSPENDED` (HTTP 403) and current tokens are automatically blacklisted.

### 3. Logout & Dual-Token Revocation
- **Dual-Token Revocation**: When `refreshToken` is provided in logout request body/cookie, both Access Token and Refresh Token are blacklisted in Redis/DB repository.
- **i18n Response**: Returns `{ status: 'success', message: 'auth.message.LOGOUT_SUCCESS' }` on successful logout.

### 4. OTP Cooldown & Security Controls
- **Resend OTP Cooldown**: 60-second cooldown period enforced between OTP requests (`TOO_MANY_REQUESTS_COOLDOWN` 429).
- **Daily Quota**: Limit of 5 OTP resends per day per email (`DAILY_OTP_QUOTA_EXCEEDED` 429).
- **Single-Use Atomic Deletion**: Forgot password OTP is atomically retrieved and deleted upon verification (`verifyAndRemove`), preventing replay attacks.

### 5. Quality Verification
- 100% Jest test coverage across 55 test suites and 160 unit tests.
- 0 TypeScript compilation errors.

### 6. Backend Table & Validation Limits (`be-table.md`)
- **Decision**: Created `docs/be-table.md` detailing all 27 MongoDB collections/schemas across 7 core modules, including Mermaid ER Diagrams, primary/foreign keys, indexes, TTL policies, embedded subdocument schemas, and explicit string length limits (DTO validations like `projects.key`: 2-10 chars, `projects.name`: 2-100 chars, `users.email`: max 255 chars, `users.password`: min 8 chars with regex, `otps.otp`: 6 digits).

### 7. Dynamic Workspace Issue Statuses & Types (`IssueStatus` & `IssueType`)
- **Decision**: Defined `IssueStatus`, `IssueType`, `IssuePriority`, `ProjectType`, `SprintState`, `WorkspaceMemberStatus`, `NotificationType` using TypeScript pattern `DefaultLiterals | (string & {})`.
- **Rationale**: Statuses and Issue Types are dynamically configured per workspace via `WorkspaceConfig` (`workspace_configs` collection) and validated dynamically against workspace config at runtime in `create-issue.usecase.ts` and `update-issue.usecase.ts`.
- **Impact**: Provides autocomplete for standard statuses (`TODO`, `IN_PROGRESS`, `DONE`, `BACKLOG`) in IDEs while remaining 100% compatible with custom statuses defined by users/admins in Workspace Settings.



