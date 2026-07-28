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
    existingIssue.type = 'BUG';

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
    config.issueTypes = [{ no: 1, name: 'BUG' }];
    config.statuses = [{ no: 1, name: 'IN_PROGRESS', category: 'IN_PROGRESS' }];

    issueRepoMock.findById.mockResolvedValue(existingIssue);
    issueRepoMock.findIssueWithProjectAndConfig.mockResolvedValue({
      issue: existingIssue,
      project,
      config,
    });
    projectRepoMock.findById.mockResolvedValue(project);
    issueRepoMock.update.mockResolvedValue(updatedIssue);

    const result = await useCase.execute(
      issueId,
      updateData,
      'user1',
      projectId,
    );

    expect(result).toBeDefined();
    expect(result.summary).toBe('Updated Summary');
  });

  it('should throw NotFoundException when issue is not found', async () => {
    issueRepoMock.findById.mockResolvedValue(null);

    await expect(
      useCase.execute('nonexistent', { summary: 'Test' }, 'user1'),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw NotFoundException when issue belongs to another project (URL Mismatch UP-11)', async () => {
    const existingIssue = new Issue();
    existingIssue.id = 'issue1';
    existingIssue.projectId = 'proj-A';
    issueRepoMock.findById.mockResolvedValue(existingIssue);

    await expect(
      useCase.execute('issue1', { summary: 'Test' }, 'user1', 'proj-B'),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw BadRequestException when trying to parent self (UP-04)', async () => {
    const existingIssue = new Issue();
    existingIssue.id = 'issue1';
    existingIssue.projectId = 'proj1';
    existingIssue.type = 'STORY';
    issueRepoMock.findById.mockResolvedValue(existingIssue);

    await expect(
      useCase.execute('issue1', { parentId: 'issue1' }, 'user1', 'proj1'),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException on circular parent dependency (UP-06)', async () => {
    const existingIssue = new Issue();
    existingIssue.id = 'issueA';
    existingIssue.projectId = 'proj1';
    existingIssue.type = 'STORY';

    const parentIssueB = new Issue();
    parentIssueB.id = 'issueB';
    parentIssueB.projectId = 'proj1';
    parentIssueB.type = 'EPIC';
    parentIssueB.parentId = 'issueA';

    issueRepoMock.findById.mockImplementation((id: string) => {
      if (id === 'issueA') {
        return Promise.resolve(existingIssue);
      }
      if (id === 'issueB') {
        return Promise.resolve(parentIssueB);
      }
      return Promise.resolve(null);
    });

    await expect(
      useCase.execute('issueA', { parentId: 'issueB' }, 'user1', 'proj1'),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException when changing type to SUBTASK while having children (UP-07)', async () => {
    const existingIssue = new Issue();
    existingIssue.id = 'issue1';
    existingIssue.projectId = 'proj1';
    existingIssue.type = 'STORY';

    const config = new WorkspaceConfig();
    config.issueTypes = [{ no: 1, name: 'SUBTASK' }];

    issueRepoMock.findIssueWithProjectAndConfig.mockResolvedValue({
      issue: existingIssue,
      project: new Project(),
      config,
    });
    issueRepoMock.findById.mockResolvedValue(existingIssue);
    issueRepoMock.findChildrenByIssueId.mockResolvedValue([new Issue()]);

    await expect(
      useCase.execute('issue1', { type: 'SUBTASK' }, 'user1', 'proj1'),
    ).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException when parent belongs to another project (UP-08)', async () => {
    const existingIssue = new Issue();
    existingIssue.id = 'issue1';
    existingIssue.projectId = 'proj1';
    existingIssue.type = 'STORY';

    const parentIssue = new Issue();
    parentIssue.id = 'parentOtherProj';
    parentIssue.projectId = 'proj-OTHER';
    parentIssue.type = 'EPIC';

    issueRepoMock.findById.mockImplementation((id: string) => {
      if (id === 'issue1') {
        return Promise.resolve(existingIssue);
      }
      if (id === 'parentOtherProj') {
        return Promise.resolve(parentIssue);
      }
      return Promise.resolve(null);
    });

    await expect(
      useCase.execute(
        'issue1',
        { parentId: 'parentOtherProj' },
        'user1',
        'proj1',
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
