import { NotFoundException } from '@nestjs/common';

import { Department } from '@/domain/model/department';
import { IDepartmentRepository } from '@/domain/repositories/departmentRepository.interface';
import { UpdateDepartmentUseCase } from '@/usecases/department/update-department/update-department.usecase';

describe('UpdateDepartmentUseCase', () => {
  let useCase: UpdateDepartmentUseCase;
  let departmentRepoMock: jest.Mocked<IDepartmentRepository>;

  beforeEach(() => {
    departmentRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };
    useCase = new UpdateDepartmentUseCase(departmentRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should update a department successfully', async () => {
    const mockDept = new Department();
    mockDept.id = 'dept-1';
    mockDept.name = 'Old Name';

    const updatedDept = new Department();
    updatedDept.id = 'dept-1';
    updatedDept.name = 'New Name';

    departmentRepoMock.findById.mockResolvedValue(mockDept);
    departmentRepoMock.update.mockResolvedValue(updatedDept);

    const result = await useCase.execute('dept-1', 'New Name');

    expect(departmentRepoMock.findById).toHaveBeenCalledWith('dept-1');
    expect(departmentRepoMock.update).toHaveBeenCalledWith('dept-1', {
      name: 'New Name',
    });
    expect(result).toEqual(updatedDept);
  });

  it('should throw NotFoundException if department does not exist', async () => {
    departmentRepoMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('dept-1', 'New Name')).rejects.toThrow(
      NotFoundException,
    );
  });
});
