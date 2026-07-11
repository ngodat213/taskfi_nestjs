import { BadRequestException, NotFoundException } from '@nestjs/common';

import { Issue } from '@/domain/model/issue';
import { Project } from '@/domain/model/project';
import { WorkspaceConfig } from '@/domain/model/workspace-config';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { INotificationRepository } from '@/domain/repositories/notificationRepository.interface';
import { IProjectMemberRepository } from '@/domain/repositories/projectMemberRepository.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { UpdateIssueUseCase } from '@/usecases/issue/update-issue/update-issue.usecase';

describe('UpdateIssueUseCase', () => {
  let useCase: UpdateIssueUseCase;
  let issueRepoMock: jest.Mocked<IIssueRepository>;
  let workspaceConfigRepoMock: jest.Mocked<IWorkspaceConfigRepository>;
  let projectRepoMock: jest.Mocked<IProjectRepository>;
  let auditLogRepoMock: jest.Mocked<IAuditLogRepository>;
  let projectMemberRepoMock: jest.Mocked<IProjectMemberRepository>;
  let notificationRepoMock: jest.Mocked<INotificationRepository>;

  beforeEach(() => {
    issueRepoMock = {
      create: jest.fn(),
      findById: jest.fn(),
      findByProjectId: jest.fn(),
      getStatistics: jest.fn(),
      update: jest.fn(),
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
    projectMemberRepoMock = {
      findByProjectAndUser: jest.fn(),
      insert: jest.fn(),
      findByProjectId: jest.fn(),
      findById: jest.fn(),
      deleteById: jest.fn(),
      updateRole: jest.fn(),
      deleteByProjectId: jest.fn(),
    };

    notificationRepoMock = {
      insert: jest.fn(),
    } as unknown as jest.Mocked<INotificationRepository>;

    useCase = new UpdateIssueUseCase(
      issueRepoMock,
      workspaceConfigRepoMock,
      projectRepoMock,
      auditLogRepoMock,
      projectMemberRepoMock,
      notificationRepoMock,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully update an issue', async () => {
    // Arrange
    const issueId = 'issue1';
    const projectId = 'proj1';
    const workspaceId = 'ws1';

    const existingIssue = new Issue();
    existingIssue.id = issueId;
    existingIssue.projectId = projectId;

    const project = new Project();
    project.id = projectId;
    project.workspaceId = workspaceId;

    const config = new WorkspaceConfig();
    config.workspaceId = workspaceId;
    config.issueTypes = [{ name: 'Bug', icon: 'bug' }];
    config.statuses = [
      { name: 'In Progress', color: 'blue', category: 'IN_PROGRESS' },
    ];

    const updateData: Partial<Issue> = {
      summary: 'Updated Summary',
      type: 'Bug',
      status: 'In Progress',
    };

    const updatedIssue = { ...existingIssue, ...updateData };

    issueRepoMock.findById.mockResolvedValue(existingIssue);
    projectRepoMock.findById.mockResolvedValue(project);
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(config);
    issueRepoMock.update.mockResolvedValue(updatedIssue);

    // Act
    const result = await useCase.execute(issueId, updateData, 'user1');

    // Assert
    expect(result).toBeDefined();
    expect(result.summary).toBe('Updated Summary');

    expect(issueRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.findById).toHaveBeenCalledWith(issueId);

    expect(projectRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(projectRepoMock.findById).toHaveBeenCalledWith(projectId);

    expect(workspaceConfigRepoMock.findByWorkspaceId).toHaveBeenCalledTimes(1);
    expect(workspaceConfigRepoMock.findByWorkspaceId).toHaveBeenCalledWith(
      workspaceId,
    );

    expect(issueRepoMock.update).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.update).toHaveBeenCalledWith(issueId, updateData);
  });

  it('should skip config validation if type and status are not updated', async () => {
    // Arrange
    const issueId = 'issue1';

    const existingIssue = new Issue();
    existingIssue.id = issueId;
    existingIssue.projectId = 'proj1';

    const updateData: Partial<Issue> = {
      summary: 'Only summary changed',
    };

    issueRepoMock.findById.mockResolvedValue(existingIssue);
    issueRepoMock.update.mockResolvedValue({
      ...existingIssue,
      ...updateData,
    });

    // Act
    await useCase.execute(issueId, updateData, 'user1');

    // Assert
    expect(projectRepoMock.findById).not.toHaveBeenCalled();
    expect(workspaceConfigRepoMock.findByWorkspaceId).not.toHaveBeenCalled();
    expect(issueRepoMock.update).toHaveBeenCalledWith(issueId, updateData);
  });

  it('should throw NotFoundException when issue is not found', async () => {
    // Arrange
    const issueId = 'issue1';
    issueRepoMock.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(
      useCase.execute(issueId, { summary: 'New' }, 'user1'),
    ).rejects.toThrow(NotFoundException);

    expect(issueRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.update).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when type is not configured', async () => {
    // Arrange
    const issueId = 'issue1';
    const projectId = 'proj1';
    const workspaceId = 'ws1';

    const existingIssue = new Issue();
    existingIssue.id = issueId;
    existingIssue.projectId = projectId;

    const project = new Project();
    project.id = projectId;
    project.workspaceId = workspaceId;

    const config = new WorkspaceConfig();
    config.workspaceId = workspaceId;
    config.issueTypes = [{ name: 'Bug', icon: 'bug' }];

    const updateData: Partial<Issue> = { type: 'Feature' }; // Not configured

    issueRepoMock.findById.mockResolvedValue(existingIssue);
    projectRepoMock.findById.mockResolvedValue(project);
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(config);

    // Act & Assert
    await expect(useCase.execute(issueId, updateData, 'user1')).rejects.toThrow(
      BadRequestException,
    );

    expect(issueRepoMock.update).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when status is not configured', async () => {
    // Arrange
    const issueId = 'issue1';
    const projectId = 'proj1';
    const workspaceId = 'ws1';

    const existingIssue = new Issue();
    existingIssue.id = issueId;
    existingIssue.projectId = projectId;

    const project = new Project();
    project.id = projectId;
    project.workspaceId = workspaceId;

    const config = new WorkspaceConfig();
    config.workspaceId = workspaceId;
    config.statuses = [{ name: 'To Do', color: 'gray', category: 'TO_DO' }];

    const updateData: Partial<Issue> = { status: 'Done' }; // Not configured

    issueRepoMock.findById.mockResolvedValue(existingIssue);
    projectRepoMock.findById.mockResolvedValue(project);
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(config);

    // Act & Assert
    await expect(useCase.execute(issueId, updateData, 'user1')).rejects.toThrow(
      BadRequestException,
    );

    expect(issueRepoMock.update).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when issue repo update fails', async () => {
    // Arrange
    const issueId = 'issue1';
    const existingIssue = new Issue();
    existingIssue.id = issueId;

    issueRepoMock.findById.mockResolvedValue(existingIssue);
    issueRepoMock.update.mockResolvedValue(null);

    // Act & Assert
    await expect(
      useCase.execute(issueId, { summary: 'Test' }, 'user1'),
    ).rejects.toThrow(BadRequestException);

    expect(issueRepoMock.update).toHaveBeenCalledTimes(1);
  });
});
