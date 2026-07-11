import { GetEmploymentTypesUseCase } from '@/usecases/employment-type/get-employment-types/get-employment-types.usecase';
import { IEmploymentTypeRepository } from '@/domain/repositories/employmentTypeRepository.interface';
import { EmploymentType } from '@/domain/model/employmentType';

describe('GetEmploymentTypesUseCase', () => {
  let useCase: GetEmploymentTypesUseCase;
  let employmentTypeRepoMock: jest.Mocked<IEmploymentTypeRepository>;

  beforeEach(() => {
    employmentTypeRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };
    useCase = new GetEmploymentTypesUseCase(employmentTypeRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return a list of employment types', async () => {
    const mockET = new EmploymentType();
    mockET.workspaceId = 'ws-1';
    mockET.name = 'Full-time';

    employmentTypeRepoMock.findByWorkspaceId.mockResolvedValue([mockET]);

    const result = await useCase.execute('ws-1', 'Full');

    expect(employmentTypeRepoMock.findByWorkspaceId).toHaveBeenCalledTimes(1);
    expect(employmentTypeRepoMock.findByWorkspaceId).toHaveBeenCalledWith(
      'ws-1',
      'Full',
    );
    expect(result).toEqual([mockET]);
  });
});
