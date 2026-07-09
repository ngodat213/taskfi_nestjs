import { DeleteIssueUseCase } from '@/usecases/issue/delete-issue/delete-issue.usecase';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { Issue } from '@/domain/model/issue';
import { NotFoundException } from '@nestjs/common';

describe('DeleteIssueUseCase', () => {
  let useCase: DeleteIssueUseCase;
  let issueRepoMock: jest.Mocked<IIssueRepository>;

  beforeEach(() => {
    issueRepoMock = {
      create: jest.fn(),
      findById: jest.fn(),
      findByProjectId: jest.fn(),
      getStatistics: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    useCase = new DeleteIssueUseCase(issueRepoMock);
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
    await useCase.execute(issueId);

    // Assert
    expect(issueRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.findById).toHaveBeenCalledWith(issueId);

    expect(issueRepoMock.delete).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.delete).toHaveBeenCalledWith(issueId);
  });

  it('should throw NotFoundException when issue is not found', async () => {
    // Arrange
    const issueId = 'issue1';

    issueRepoMock.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(useCase.execute(issueId)).rejects.toThrow(NotFoundException);

    expect(issueRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.delete).not.toHaveBeenCalled();
  });
});
