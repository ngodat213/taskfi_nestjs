import { NotFoundException } from '@nestjs/common';

import { Issue } from '@/domain/model/issue';
import { IAuditLogRepository } from '@/domain/repositories/auditLogRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { DeleteIssueUseCase } from '@/usecases/issue/delete-issue/delete-issue.usecase';

describe('DeleteIssueUseCase', () => {
  let useCase: DeleteIssueUseCase;
  let issueRepoMock: jest.Mocked<IIssueRepository>;
  let auditLogRepoMock: jest.Mocked<IAuditLogRepository>;

  beforeEach(() => {
    issueRepoMock = {
      create: jest.fn(),
      findById: jest.fn(),
      findByProjectId: jest.fn(),
      getStatistics: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<IIssueRepository>;

    auditLogRepoMock = {
      insert: jest.fn(),
      findByIssueId: jest.fn(),
    };

    useCase = new DeleteIssueUseCase(issueRepoMock, auditLogRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully delete an issue', async () => {
    // Arrange
    const issueId = 'issue1';

    const issue = new Issue();
    issue.id = issueId;

    issueRepoMock.findById.mockResolvedValue(issue);

    // Act
    await useCase.execute(issueId, 'user1');

    // Assert
    expect(issueRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.findById).toHaveBeenCalledWith(issueId);

    expect(issueRepoMock.delete).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.delete).toHaveBeenCalledWith(issueId);

    expect(auditLogRepoMock.insert).toHaveBeenCalledTimes(1);
    const auditCall = auditLogRepoMock.insert.mock.calls[0][0];
    expect(auditCall.issueId).toBe(issueId);
    expect(auditCall.userId).toBe('user1');
    expect(auditCall.fieldChanged).toBe('issue.deleted');
  });

  it('should throw NotFoundException when issue is not found', async () => {
    // Arrange
    const issueId = 'issue1';

    issueRepoMock.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(useCase.execute(issueId, 'user1')).rejects.toThrow(
      NotFoundException,
    );

    expect(issueRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.delete).not.toHaveBeenCalled();
  });
});
