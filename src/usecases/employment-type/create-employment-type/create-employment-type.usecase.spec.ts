import { EmploymentType } from '@/domain/model/employmentType';
import { IEmploymentTypeRepository } from '@/domain/repositories/employmentTypeRepository.interface';
import { CreateEmploymentTypeUseCase } from '@/usecases/employment-type/create-employment-type/create-employment-type.usecase';

describe('CreateEmploymentTypeUseCase', () => {
  let useCase: CreateEmploymentTypeUseCase;
  let employmentTypeRepoMock: jest.Mocked<IEmploymentTypeRepository>;

  beforeEach(() => {
    employmentTypeRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };
    useCase = new CreateEmploymentTypeUseCase(employmentTypeRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create an employment type successfully', async () => {
    const mockET = new EmploymentType();
    mockET.workspaceId = 'ws-1';
    mockET.name = 'Full-time';
    mockET.description = 'Full-time employee';

    employmentTypeRepoMock.insert.mockResolvedValue(mockET);

    const result = await useCase.execute(
      'ws-1',
      'Full-time',
      'Full-time employee',
    );

    expect(employmentTypeRepoMock.insert).toHaveBeenCalledTimes(1);
    expect(employmentTypeRepoMock.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        workspaceId: 'ws-1',
        name: 'Full-time',
        description: 'Full-time employee',
      }),
    );
    expect(result).toEqual(mockET);
  });
});
