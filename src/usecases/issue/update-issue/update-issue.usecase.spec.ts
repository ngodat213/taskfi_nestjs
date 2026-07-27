import { BadRequestException, NotFoundException } from '@nestjs/common';

import { Issue } from '@/domain/model/issue';
import { Project } from '@/domain/model/project';
import { WorkspaceConfig } from '@/domain/model/workspace-config';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { INotificationRepository } from '@/domain/repositories/notificationRepository.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { UpdateIssueDto } from '@/infrastructure/controllers/issue/dto/request/update-issue.dto';
import { UpdateIssueUseCase } from '@/usecases/issue/update-issue/update-issue.usecase';

describe('UpdateIssueUseCase', () => {
  let useCase: UpdateIssueUseCase;
  let issueRepoMock: jest.Mocked<IIssueRepository>;
  let auditLogRepoMock: jest.Mocked<IAuditLogRepository>;
  let workspaceMemberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let projectRepoMock: jest.Mocked<IProjectRepository>;
  let notificationRepoMock: jest.Mocked<INotificationRepository>;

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

    notificationRepoMock = {
      insert: jest.fn(),
    } as unknown as jest.Mocked<INotificationRepository>;

    useCase = new UpdateIssueUseCase(
      issueRepoMock,
      auditLogRepoMock,
      workspaceMemberRepoMock,
      projectRepoMock,
      notificationRepoMock,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully update an issue', async () => {
    const issueId = 'issue1';
    const projectId = 'proj1';
    const workspaceId = 'ws1';

    const existingIssue = new Issue();
    existingIssue.id = issueId;
    existingIssue.projectId = projectId;

    const project = new Project();
    project.id = projectId;
    project.workspaceId = workspaceId;

    const updateData: UpdateIssueDto = {
      summary: 'Updated Summary',
      type: 'BUG',
      status: 'IN_PROGRESS',
    };

    const updatedIssue = Object.assign(new Issue(), existingIssue, updateData);

    const config = new WorkspaceConfig();
    config.workspaceId = workspaceId;
    config.issueTypes = [{ name: 'BUG', icon: 'bug' }];
    config.statuses = [{ name: 'IN_PROGRESS', category: 'IN_PROGRESS' }];

    issueRepoMock.findById.mockResolvedValue(existingIssue);
    issueRepoMock.findIssueWithProjectAndConfig.mockResolvedValue({
      issue: existingIssue,
      project,
      config,
    });
    projectRepoMock.findById.mockResolvedValue(project);
    issueRepoMock.update.mockResolvedValue(updatedIssue);

    const result = await useCase.execute(issueId, updateData, 'user1');

    expect(result).toBeDefined();
    expect(result.summary).toBe('Updated Summary');
  });

  it('should throw NotFoundException when issue is not found', async () => {
    issueRepoMock.findById.mockResolvedValue(null);

    await expect(
      useCase.execute('nonexistent', { summary: 'Test' }, 'user1'),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw BadRequestException when issue repo update fails', async () => {
    const issueId = 'issue1';
    const existingIssue = new Issue();
    existingIssue.id = issueId;

    issueRepoMock.findById.mockResolvedValue(existingIssue);
    issueRepoMock.update.mockResolvedValue(null);

    await expect(
      useCase.execute(issueId, { summary: 'Test' }, 'user1'),
    ).rejects.toThrow(BadRequestException);

    expect(issueRepoMock.update).toHaveBeenCalledTimes(1);
  });
});
