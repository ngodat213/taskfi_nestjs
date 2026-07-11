import { Department } from '@/domain/model/department';
import { IDepartmentRepository } from '@/domain/repositories/departmentRepository.interface';
import { CreateDepartmentUseCase } from '@/usecases/department/create-department/create-department.usecase';

describe('CreateDepartmentUseCase', () => {
  let useCase: CreateDepartmentUseCase;
  let departmentRepoMock: jest.Mocked<IDepartmentRepository>;

  beforeEach(() => {
    departmentRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };
    useCase = new CreateDepartmentUseCase(departmentRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create a department successfully', async () => {
    const mockDept = new Department();
    mockDept.workspaceId = 'ws-1';
    mockDept.name = 'Engineering';
    mockDept.description = 'Tech department';

    departmentRepoMock.insert.mockResolvedValue(mockDept);

    const result = await useCase.execute(
      'ws-1',
      'Engineering',
      'Tech department',
    );

    expect(departmentRepoMock.insert).toHaveBeenCalledTimes(1);
    expect(departmentRepoMock.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        workspaceId: 'ws-1',
        name: 'Engineering',
        description: 'Tech department',
      }),
    );
    expect(result).toEqual(mockDept);
  });
});
