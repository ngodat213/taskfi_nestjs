import { NotFoundException } from '@nestjs/common';

import { Department } from '@/domain/model/department';
import { IDepartmentRepository } from '@/domain/repositories/departmentRepository.interface';
import { DeleteDepartmentUseCase } from '@/usecases/department/delete-department/delete-department.usecase';

describe('DeleteDepartmentUseCase', () => {
  let useCase: DeleteDepartmentUseCase;
  let departmentRepoMock: jest.Mocked<IDepartmentRepository>;

  beforeEach(() => {
    departmentRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };
    useCase = new DeleteDepartmentUseCase(departmentRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should delete a department successfully', async () => {
    const mockDept = new Department();
    mockDept.id = 'dept-1';

    departmentRepoMock.findById.mockResolvedValue(mockDept);

    await useCase.execute('dept-1');

    expect(departmentRepoMock.findById).toHaveBeenCalledWith('dept-1');
    expect(departmentRepoMock.deleteById).toHaveBeenCalledWith('dept-1');
  });

  it('should throw NotFoundException if department does not exist', async () => {
    departmentRepoMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('dept-1')).rejects.toThrow(NotFoundException);
  });
});
