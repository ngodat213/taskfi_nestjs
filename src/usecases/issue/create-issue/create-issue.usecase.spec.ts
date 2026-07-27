import { NotFoundException } from '@nestjs/common';

import { AuditLog } from '@/domain/model/audit-log';
import { Issue } from '@/domain/model/issue';
import { Project } from '@/domain/model/project';
import { WorkspaceConfig } from '@/domain/model/workspace-config';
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

  it('should create issue successfully', async () => {
    const project = new Project();
    project.id = 'proj1';
    project.workspaceId = 'ws1';
    project.key = 'PROJ';
    project.issueCount = 0;

    const config = new WorkspaceConfig();
    config.workspaceId = 'ws1';
    config.issueTypes = [{ name: 'BUG', icon: 'bug' }];
    config.statuses = [{ name: 'TODO', category: 'TODO' }];

    const createdIssue = new Issue();
    createdIssue.id = 'issue1';

    projectRepoMock.findById.mockResolvedValue(project);
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(config);
    projectRepoMock.incrementIssueCount.mockResolvedValue(1);
    issueRepoMock.create.mockResolvedValue(createdIssue);
    auditLogRepoMock.insert.mockResolvedValue(new AuditLog());

    const result = await useCase.execute('user1', 'proj1', {
      summary: 'Test summary',
      type: 'BUG',
      status: 'TODO',
    });

    expect(result).toBe(createdIssue);
    expect(projectRepoMock.incrementIssueCount).toHaveBeenCalledWith('proj1');
  });
});
