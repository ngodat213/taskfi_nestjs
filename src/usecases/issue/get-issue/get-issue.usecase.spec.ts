import { NotFoundException } from '@nestjs/common';

import { Issue } from '@/domain/model/issue';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { GetIssueUseCase } from '@/usecases/issue/get-issue/get-issue.usecase';

describe('GetIssueUseCase', () => {
  let useCase: GetIssueUseCase;
  let issueRepoMock: jest.Mocked<IIssueRepository>;

  beforeEach(() => {
    issueRepoMock = {
      create: jest.fn(),
      findById: jest.fn(),
      findByProjectId: jest.fn(),
      getStatistics: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<IIssueRepository>;

    useCase = new GetIssueUseCase(issueRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully return an issue', async () => {
    // Arrange
    const issueId = 'issue1';

    const issue = new Issue();
    issue.id = issueId;
    issue.summary = 'Test Issue';

    issueRepoMock.findById.mockResolvedValue(issue);

    // Act
    const result = await useCase.execute(issueId);

    // Assert
    expect(result).toBeDefined();
    expect(result.id).toBe(issueId);
    expect(result.summary).toBe('Test Issue');

    expect(issueRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.findById).toHaveBeenCalledWith(issueId);
  });

  it('should throw NotFoundException when issue is not found', async () => {
    // Arrange
    const issueId = 'issue1';

    issueRepoMock.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(useCase.execute(issueId)).rejects.toThrow(NotFoundException);

    expect(issueRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.findById).toHaveBeenCalledWith(issueId);
  });
});
