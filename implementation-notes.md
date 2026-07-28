# Implementation Notes

### 36. Zero-Hardcode Dynamic Issue Hierarchy (`WorkspaceConfig`)
- **Cấu hình Mặc định (`create-workspace.usecase.ts`)**:
  - `Epic`: `allowedParentTypes: []` (Epic không có parent).
  - `Story` / `Task` / `Bug`: `allowedParentTypes: ['Epic']` (Parent chỉ có thể là Epic).
  - `Subtask`: `allowedParentTypes: ['Story', 'Task', 'Bug']`, `isSubtask: true` (Parent có thể là Story, Task hoặc Bug).
- **Zero-Hardcode Query Engine (`issue.mapper.ts` & `issue-sql.repository.ts`)**:
  - Loại bỏ hoàn toàn 100% các câu lệnh kiểm tra if/else và chuỗi tên type hardcoded (`['Story', 'Task', 'Bug']` hay `['Subtask']`).
  - Hàm `getParentsForType` chỉ đọc `typeConfig.allowedParentTypes` từ `WorkspaceConfig` lưu trong Database.
  - Hàm `getChildrenForType` tự động quét các issue type có `allowedParentTypes` chứa parent type tương ứng.
  - Hoàn toàn tương thích và linh hoạt với bất kỳ Issue Type tùy chỉnh nào (VD: `Initiative`, `Feature`, `Milestone`, `Nhiệm vụ con`) mà Admin cấu hình trong Workspace Settings.

### 37. Clean & Readable Senior Code Refactoring for `IssueSqlRepositoryImpl`
- **Tối ưu hóa Codebase ([issue-sql.repository.ts](file:///Users/datngovantien/Projects/backend/nestjs/taskfi_nestjs/src/infrastructure/repositories/issue/issue-sql.repository.ts))**:
  - Đơn giản hóa toàn bộ các câu lệnh kiểm tra, sử dụng guard clause tự nhiên (`if (!id || !id.trim()) return null;`), loại bỏ việc lồng ghép câu lệnh quá phức tạp.
  - Viết code TypeScript chuẩn Senior NestJS: rõ ràng, minh bạch, dễ đọc, dễ bảo trì nhưng vẫn đảm bảo chống rò rỉ dữ liệu, phòng vệ lỗi crash SQL và tối ưu I/O.
### 38. Unit & Integration Test Suite for `UserSqlRepository` ([user-sql.repository.spec.ts](file:///Users/datngovantien/Projects/backend/nestjs/taskfi_nestjs/src/infrastructure/repositories/user/user-sql.repository.spec.ts))
- **Chi tiết kiểm thử (14/14 Test Cases Passing)**:
  - `insert`: Thêm mới user với đầy đủ thuộc tính, kiểm tra giá trị mặc định (`status: 'active'`, `isEmailVerified: false`, `globalRole: 'user'`) và serialize JSON `fcmTokens`.
  - `findAll`: Lấy danh sách active user (`deletedAt = null`) và chuyển sang Domain Model.
  - `findById` & `findByEmail`: Tìm kiếm theo ID và Email, trả về `null` khi không tìm thấy hoặc đã bị Soft Delete.
  - `findByIds`: Lọc danh sách user theo mảng IDs và xử lý mảng rỗng `[]`.
  - `update`: Cập nhật thông tin user tồn tại và trả về `null` nếu không tìm thấy.
  - `removeTeamFromUsers` & `deleteById`: Thực hiện Soft Delete (`deletedAt = new Date()`) trả về `true`.
- **Tổng kết Hệ thống Test**: 57/57 Test Suites PASS (241/241 unit & integration tests).
