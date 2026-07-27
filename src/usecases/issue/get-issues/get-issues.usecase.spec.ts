import { Issue } from '@/domain/model/issue';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { GetIssuesUseCase } from '@/usecases/issue/get-issues/get-issues.usecase';

describe('GetIssuesUseCase', () => {
  let useCase: GetIssuesUseCase;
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

    useCase = new GetIssuesUseCase(issueRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully return paginated issues', async () => {
    // Arrange
    const projectId = 'proj1';
    const page = 2;
    const limit = 10;
    const skip = 10; // (2 - 1) * 10
    const filters = { status: 'To Do' };

    const issue1 = new Issue();
    issue1.id = 'issue1';

    const issue2 = new Issue();
    issue2.id = 'issue2';

    issueRepoMock.findByProjectId.mockResolvedValue({
      data: [issue1, issue2],
      total: 12,
    });

    // Act
    const result = await useCase.execute(projectId, page, limit, filters);

    // Assert
    expect(result).toBeDefined();
    expect(result.data).toHaveLength(2);
    expect(result.total).toBe(12);
    expect(result.page).toBe(page);
    expect(result.limit).toBe(limit);
    expect(result.totalPages).toBe(2); // Math.ceil(12 / 10)

    expect(issueRepoMock.findByProjectId).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.findByProjectId).toHaveBeenCalledWith(
      projectId,
      skip,
      limit,
      filters,
    );
  });
});
