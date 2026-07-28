import { BadRequestException, NotFoundException } from '@nestjs/common';

import { AuditLog } from '@/domain/model/audit-log';
import { Issue } from '@/domain/model/issue';
import { Project } from '@/domain/model/project';
import { WorkspaceConfig } from '@/domain/model/workspace-config';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { INotificationRepository } from '@/domain/repositories/notificationRepository.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { ISystemConfigRepository } from '@/domain/repositories/systemConfigRepository.interface';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { CreateIssueUseCase } from '@/usecases/issue/create-issue/create-issue.usecase';

describe('CreateIssueUseCase', () => {
  let useCase: CreateIssueUseCase;
  let issueRepoMock: jest.Mocked<IIssueRepository>;
  let workspaceConfigRepoMock: jest.Mocked<IWorkspaceConfigRepository>;
  let projectRepoMock: jest.Mocked<IProjectRepository>;
  let auditLogRepoMock: jest.Mocked<IAuditLogRepository>;
  let workspaceMemberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let notificationRepoMock: jest.Mocked<INotificationRepository>;
  let systemConfigRepoMock: jest.Mocked<ISystemConfigRepository>;

  const mockProject = (): Project => {
    const project = new Project();
    project.id = 'proj1';
    project.workspaceId = 'ws1';
    project.key = 'PROJ';
    project.issueCount = 0;
    return project;
  };

  const mockConfig = (): WorkspaceConfig => {
    const config = new WorkspaceConfig();
    config.workspaceId = 'ws1';
    config.issueTypes = [
      { no: 1, name: 'EPIC' },
      { no: 2, name: 'STORY' },
      { no: 3, name: 'TASK' },
      { no: 4, name: 'BUG' },
      { no: 5, name: 'SUBTASK' },
    ];
    config.statuses = [
      { name: 'TODO', category: 'TODO' },
      { name: 'IN_PROGRESS', category: 'IN_PROGRESS' },
      { name: 'DONE', category: 'DONE' },
    ];
    return config;
  };

  beforeEach(() => {
    issueRepoMock = {
      create: jest.fn(),
      findById: jest.fn(),
      findIssueWithProjectAndConfig: jest.fn(),
      findByProjectId: jest.fn(),
      findChildrenByIssueId: jest.fn(),
      getStatistics: jest.fn(),
      update: jest.fn(),
      addLink: jest.fn(),
      removeLink: jest.fn(),
      delete: jest.fn(),
    };

    workspaceConfigRepoMock = {
      findByWorkspaceId: jest.fn(),
      createOrUpdate: jest.fn(),
    };

    projectRepoMock = {
      insert: jest.fn(),
      findByGroupId: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
      findById: jest.fn(),
      findByKey: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      incrementIssueCount: jest.fn(),
    };

    auditLogRepoMock = {
      insert: jest.fn(),
      findByIssueId: jest.fn(),
    };

    workspaceMemberRepoMock = {
      findByWorkspaceAndUser: jest.fn(),
      findByWorkspace: jest.fn(),
      findByUser: jest.fn(),
      insert: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      getMemberStats: jest.fn(),
    } as unknown as jest.Mocked<IWorkspaceMemberRepository>;

    notificationRepoMock = {
      insert: jest.fn(),
    } as unknown as jest.Mocked<INotificationRepository>;

    systemConfigRepoMock = {
      findByKey: jest.fn(),
      getConfig: jest.fn(),
      updateConfig: jest.fn(),
    } as unknown as jest.Mocked<ISystemConfigRepository>;

    useCase = new CreateIssueUseCase(
      issueRepoMock,
      workspaceConfigRepoMock,
      projectRepoMock,
      auditLogRepoMock,
      workspaceMemberRepoMock,
      notificationRepoMock,
      systemConfigRepoMock,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should throw NotFoundException if project is not found', async () => {
    projectRepoMock.findById.mockResolvedValue(null);

    await expect(
      useCase.execute('user1', 'proj1', {
        summary: 'Test',
        type: 'BUG',
        status: 'TODO',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw BadRequestException if issue type is not configured in workspace', async () => {
    projectRepoMock.findById.mockResolvedValue(mockProject());
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(mockConfig());

    await expect(
      useCase.execute('user1', 'proj1', {
        summary: 'Test summary',
        type: 'UNSUPPORTED_TYPE',
        status: 'TODO',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException if status is not configured in workspace', async () => {
    projectRepoMock.findById.mockResolvedValue(mockProject());
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(mockConfig());

    await expect(
      useCase.execute('user1', 'proj1', {
        summary: 'Test summary',
        type: 'BUG',
        status: 'UNSUPPORTED_STATUS',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException if parent issue is not found', async () => {
    projectRepoMock.findById.mockResolvedValue(mockProject());
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(mockConfig());
    issueRepoMock.findById.mockResolvedValue(null);

    await expect(
      useCase.execute('user1', 'proj1', {
        summary: 'Subtask summary',
        type: 'SUBTASK',
        status: 'TODO',
        parentId: 'fake-parent-id',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException if parent issue belongs to another project', async () => {
    projectRepoMock.findById.mockResolvedValue(mockProject());
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(mockConfig());

    const parentOtherProject = new Issue();
    parentOtherProject.id = 'parent1';
    parentOtherProject.projectId = 'proj-OTHER';
    parentOtherProject.type = 'STORY';
    issueRepoMock.findById.mockResolvedValue(parentOtherProject);

    await expect(
      useCase.execute('user1', 'proj1', {
        summary: 'Subtask summary',
        type: 'SUBTASK',
        status: 'TODO',
        parentId: 'parent1',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException if parent hierarchy is invalid (e.g. EPIC has a parent)', async () => {
    projectRepoMock.findById.mockResolvedValue(mockProject());
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(mockConfig());

    const parentEpic = new Issue();
    parentEpic.id = 'epic1';
    parentEpic.projectId = 'proj1';
    parentEpic.type = 'EPIC';
    issueRepoMock.findById.mockResolvedValue(parentEpic);

    await expect(
      useCase.execute('user1', 'proj1', {
        summary: 'Epic with parent',
        type: 'EPIC',
        status: 'TODO',
        parentId: 'epic1',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException if assignee is not in workspace', async () => {
    projectRepoMock.findById.mockResolvedValue(mockProject());
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(mockConfig());
    workspaceMemberRepoMock.findByWorkspaceAndUser.mockResolvedValue(null);

    await expect(
      useCase.execute('user1', 'proj1', {
        summary: 'Task summary',
        type: 'TASK',
        status: 'TODO',
        assigneeId: 'external-user-id',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('should create issue successfully and offload audit log and notification', async () => {
    const project = mockProject();
    const config = mockConfig();
    const createdIssue = new Issue();
    createdIssue.id = 'issue1';
    createdIssue.summary = 'Test summary';

    const mockMember = new WorkspaceMember();
    mockMember.userId = 'assignee1';

    projectRepoMock.findById.mockResolvedValue(project);
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(config);
    workspaceMemberRepoMock.findByWorkspaceAndUser.mockResolvedValue(
      mockMember,
    );
    projectRepoMock.incrementIssueCount.mockResolvedValue(1);
    issueRepoMock.create.mockResolvedValue(createdIssue);
    auditLogRepoMock.insert.mockResolvedValue(new AuditLog());

    const result = await useCase.execute('user1', 'proj1', {
      summary: 'Test summary',
      type: 'BUG',
      status: 'TODO',
      assigneeId: 'assignee1',
    });

    expect(result).toBe(createdIssue);
    expect(projectRepoMock.incrementIssueCount).toHaveBeenCalledWith('proj1');
  });
});
