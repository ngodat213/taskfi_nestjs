import { Test, TestingModule } from '@nestjs/testing';

import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { GetIssueStatsUseCase } from '@/usecases/issue/get-issue-stats/get-issue-stats.usecase';

describe('GetIssueStatsUseCase', () => {
  let useCase: GetIssueStatsUseCase;
  let issueRepository: jest.Mocked<IIssueRepository>;

  beforeEach(async () => {
    issueRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByProjectId: jest.fn(),
      getStatistics: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<IIssueRepository>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetIssueStatsUseCase,
        {
          provide: 'IIssueRepository',
          useValue: issueRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetIssueStatsUseCase>(GetIssueStatsUseCase);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should successfully return issue statistics when called with valid parameters', async () => {
    // Arrange
    const projectId = 'proj-123';
    const filters = { search: 'bug', status: 'To Do' };
    const mockStats = {
      types: { Bug: 5, Task: 2 },
      statuses: { 'To Do': 3, 'In Progress': 4 },
      priorities: { High: 2, Low: 5 },
    };

    issueRepository.getStatistics.mockResolvedValue(mockStats);

    // Act
    const result = await useCase.execute(projectId, filters);

    // Assert
    expect(result).toBeDefined();
    expect(result).toEqual(mockStats);

    expect(issueRepository.getStatistics).toHaveBeenCalledTimes(1);
    expect(issueRepository.getStatistics).toHaveBeenCalledWith(
      projectId,
      filters,
    );
  });
});
