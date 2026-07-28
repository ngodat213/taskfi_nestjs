import { IssueMapper } from '@/infrastructure/mappers/issue.mapper';

describe('IssueMapper', () => {
  const defaultWorkspaceConfig = {
    workspaceId: 'ws_default',
    issueTypes: [
      { name: 'Epic', allowedParentTypes: [] },
      { name: 'Story', allowedParentTypes: ['Epic'] },
      { name: 'Task', allowedParentTypes: ['Epic'] },
      { name: 'Bug', allowedParentTypes: ['Epic'] },
      { name: 'Subtask', allowedParentTypes: ['Story', 'Task', 'Bug'] },
    ],
  };

  describe('toPrismaWhereInput', () => {
    it('should filter by EPIC type when childType is STORY, TASK, or BUG', () => {
      const result = IssueMapper.toPrismaWhereInput(
        'proj1',
        { childType: 'Task', hasParent: false },
        defaultWorkspaceConfig,
      );

      expect(result).toEqual({
        projectId: 'proj1',
        deletedAt: null,
        type: { in: ['Epic', 'EPIC', 'epic'] },
        parentId: null,
      });
    });

    it('should filter by STORY/TASK/BUG types when childType is SUBTASK', () => {
      const result = IssueMapper.toPrismaWhereInput(
        'proj1',
        { childType: 'Subtask', hasParent: false },
        defaultWorkspaceConfig,
      );

      expect(result).toEqual({
        projectId: 'proj1',
        deletedAt: null,
        type: {
          in: [
            'Story',
            'STORY',
            'story',
            'Task',
            'TASK',
            'task',
            'Bug',
            'BUG',
            'bug',
          ],
        },
        parentId: null,
      });
    });

    it('should set NONE for EPIC childType', () => {
      const result = IssueMapper.toPrismaWhereInput(
        'proj1',
        { childType: 'Epic', hasParent: false },
        defaultWorkspaceConfig,
      );

      expect(result).toEqual({
        projectId: 'proj1',
        deletedAt: null,
        type: 'NONE',
        parentId: null,
      });
    });

    it('should filter SUBTASK types for STORY, TASK, or BUG parentType', () => {
      const result = IssueMapper.toPrismaWhereInput(
        'proj1',
        { parentType: 'Story', hasParent: false },
        defaultWorkspaceConfig,
      );

      expect(result).toEqual({
        projectId: 'proj1',
        deletedAt: null,
        type: { in: ['Subtask', 'SUBTASK', 'subtask'] },
        parentId: null,
      });
    });

    it('should filter STORY, TASK, BUG types for EPIC parentType', () => {
      const result = IssueMapper.toPrismaWhereInput(
        'proj1',
        { parentType: 'Epic', hasParent: false },
        defaultWorkspaceConfig,
      );

      expect(result).toEqual({
        projectId: 'proj1',
        deletedAt: null,
        type: {
          in: [
            'Story',
            'STORY',
            'story',
            'Task',
            'TASK',
            'task',
            'Bug',
            'BUG',
            'bug',
          ],
        },
        parentId: null,
      });
    });

    it('should use allowedParentTypes from custom WorkspaceConfig dynamically', () => {
      const customWorkspaceConfig = {
        workspaceId: 'ws_custom',
        issueTypes: [
          { name: 'Feature', allowedParentTypes: ['Initiative'] },
          { name: 'Initiative', allowedParentTypes: [] },
        ],
      };

      const result = IssueMapper.toPrismaWhereInput(
        'proj1',
        { childType: 'Feature', hasParent: false },
        customWorkspaceConfig,
      );

      expect(result).toEqual({
        projectId: 'proj1',
        deletedAt: null,
        type: { in: ['Initiative', 'INITIATIVE', 'initiative'] },
        parentId: null,
      });
    });
  });
});
