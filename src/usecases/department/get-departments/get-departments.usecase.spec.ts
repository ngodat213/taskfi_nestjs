import { GetDepartmentsUseCase } from '@/usecases/department/get-departments/get-departments.usecase';
import { IDepartmentRepository } from '@/domain/repositories/departmentRepository.interface';
import { Department } from '@/domain/model/department';

describe('GetDepartmentsUseCase', () => {
  let useCase: GetDepartmentsUseCase;
  let departmentRepoMock: jest.Mocked<IDepartmentRepository>;

  beforeEach(() => {
    departmentRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };
    useCase = new GetDepartmentsUseCase(departmentRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return a list of departments', async () => {
    const mockDept = new Department();
    mockDept.workspaceId = 'ws-1';
    mockDept.name = 'Engineering';

    departmentRepoMock.findByWorkspaceId.mockResolvedValue([mockDept]);

    const result = await useCase.execute('ws-1', 'Eng');

    expect(departmentRepoMock.findByWorkspaceId).toHaveBeenCalledTimes(1);
    expect(departmentRepoMock.findByWorkspaceId).toHaveBeenCalledWith(
      'ws-1',
      'Eng',
    );
    expect(result).toEqual([mockDept]);
  });
});
