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
import {
  CreateIssueData,
  CreateIssueUseCase,
} from '@/usecases/issue/create-issue/create-issue.usecase';

describe('CreateIssueUseCase', () => {
  let useCase: CreateIssueUseCase;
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

    useCase = new CreateIssueUseCase(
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

  it('should successfully create an issue when data is valid', async () => {
    // Arrange
    const userId = 'user1';
    const projectId = 'proj1';
    const workspaceId = 'ws1';
    const data: CreateIssueData = {
      summary: 'Test Issue',
      type: 'Bug',
      status: 'To Do',
    };

    const project = new Project();
    project.id = projectId;
    project.workspaceId = workspaceId;
    project.key = 'TASK';

    const config = new WorkspaceConfig();
    config.workspaceId = workspaceId;
    config.issueTypes = [{ name: 'Bug', icon: 'bug-icon' }];
    config.statuses = [{ name: 'To Do', color: 'gray', category: 'TO_DO' }];

    projectRepoMock.findById.mockResolvedValue(project);
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(config);
    projectRepoMock.incrementIssueCount.mockResolvedValue(1);

    const createdIssue = new Issue();
    createdIssue.id = 'issue1';
    createdIssue.issueKey = 'TASK-1';
    issueRepoMock.create.mockResolvedValue(createdIssue);

    // Act
    const result = await useCase.execute(userId, projectId, data);

    // Assert
    expect(result).toBeDefined();
    expect(result.id).toBe('issue1');
    expect(result.issueKey).toBe('TASK-1');

    expect(projectRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(projectRepoMock.findById).toHaveBeenCalledWith(projectId);

    expect(workspaceConfigRepoMock.findByWorkspaceId).toHaveBeenCalledTimes(1);
    expect(workspaceConfigRepoMock.findByWorkspaceId).toHaveBeenCalledWith(
      workspaceId,
    );

    expect(projectRepoMock.incrementIssueCount).toHaveBeenCalledTimes(1);
    expect(projectRepoMock.incrementIssueCount).toHaveBeenCalledWith(projectId);

    expect(issueRepoMock.create).toHaveBeenCalledTimes(1);
    const insertCall = issueRepoMock.create.mock.calls[0][0];
    expect(insertCall.projectId).toBe(projectId);
    expect(insertCall.reporterId).toBe(userId);
    expect(insertCall.issueKey).toBe('TASK-1');
    expect(insertCall.summary).toBe(data.summary);
    expect(insertCall.type).toBe(data.type);
    expect(insertCall.status).toBe(data.status);

    expect(auditLogRepoMock.insert).toHaveBeenCalledTimes(1);
    const auditCall = auditLogRepoMock.insert.mock.calls[0][0];
    expect(auditCall.issueId).toBe('issue1');
    expect(auditCall.userId).toBe(userId);
    expect(auditCall.fieldChanged).toBe('issue.created');
  });

  it('should throw NotFoundException when project is not found', async () => {
    // Arrange
    const userId = 'user1';
    const projectId = 'proj1';
    const data: CreateIssueData = {
      summary: 'Test',
      type: 'Bug',
      status: 'To Do',
    };

    projectRepoMock.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(useCase.execute(userId, projectId, data)).rejects.toThrow(
      NotFoundException,
    );

    expect(projectRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(workspaceConfigRepoMock.findByWorkspaceId).not.toHaveBeenCalled();
    expect(issueRepoMock.create).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when workspace config is not found', async () => {
    // Arrange
    const userId = 'user1';
    const projectId = 'proj1';
    const workspaceId = 'ws1';
    const data: CreateIssueData = {
      summary: 'Test',
      type: 'Bug',
      status: 'To Do',
    };

    const project = new Project();
    project.id = projectId;
    project.workspaceId = workspaceId;

    projectRepoMock.findById.mockResolvedValue(project);
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(null);

    // Act & Assert
    await expect(useCase.execute(userId, projectId, data)).rejects.toThrow(
      BadRequestException,
    );

    expect(projectRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(workspaceConfigRepoMock.findByWorkspaceId).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.create).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when issue type is not configured', async () => {
    // Arrange
    const userId = 'user1';
    const projectId = 'proj1';
    const workspaceId = 'ws1';
    const data: CreateIssueData = {
      summary: 'Test',
      type: 'Feature',
      status: 'To Do',
    };

    const project = new Project();
    project.id = projectId;
    project.workspaceId = workspaceId;

    const config = new WorkspaceConfig();
    config.workspaceId = workspaceId;
    config.issueTypes = [{ name: 'Bug', icon: 'bug-icon' }]; // 'Feature' is missing

    projectRepoMock.findById.mockResolvedValue(project);
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(config);

    // Act & Assert
    await expect(useCase.execute(userId, projectId, data)).rejects.toThrow(
      BadRequestException,
    );

    expect(projectRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(workspaceConfigRepoMock.findByWorkspaceId).toHaveBeenCalledTimes(1);
    expect(projectRepoMock.incrementIssueCount).not.toHaveBeenCalled();
    expect(issueRepoMock.create).not.toHaveBeenCalled();
  });

  it('should throw BadRequestException when status is not configured', async () => {
    // Arrange
    const userId = 'user1';
    const projectId = 'proj1';
    const workspaceId = 'ws1';
    const data: CreateIssueData = {
      summary: 'Test',
      type: 'Bug',
      status: 'Done',
    };

    const project = new Project();
    project.id = projectId;
    project.workspaceId = workspaceId;

    const config = new WorkspaceConfig();
    config.workspaceId = workspaceId;
    config.issueTypes = [{ name: 'Bug', icon: 'bug-icon' }];
    config.statuses = [{ name: 'To Do', color: 'gray', category: 'TO_DO' }]; // 'Done' is missing

    projectRepoMock.findById.mockResolvedValue(project);
    workspaceConfigRepoMock.findByWorkspaceId.mockResolvedValue(config);

    // Act & Assert
    await expect(useCase.execute(userId, projectId, data)).rejects.toThrow(
      BadRequestException,
    );

    expect(projectRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(workspaceConfigRepoMock.findByWorkspaceId).toHaveBeenCalledTimes(1);
    expect(projectRepoMock.incrementIssueCount).not.toHaveBeenCalled();
    expect(issueRepoMock.create).not.toHaveBeenCalled();
  });
});
