import { NotFoundException } from '@nestjs/common';

import { EmploymentType } from '@/domain/model/employmentType';
import { IEmploymentTypeRepository } from '@/domain/repositories/employmentTypeRepository.interface';
import { UpdateEmploymentTypeUseCase } from '@/usecases/employment-type/update-employment-type/update-employment-type.usecase';

describe('UpdateEmploymentTypeUseCase', () => {
  let useCase: UpdateEmploymentTypeUseCase;
  let employmentTypeRepoMock: jest.Mocked<IEmploymentTypeRepository>;

  beforeEach(() => {
    employmentTypeRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };
    useCase = new UpdateEmploymentTypeUseCase(employmentTypeRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should update an employment type successfully', async () => {
    const mockET = new EmploymentType();
    mockET.id = 'et-1';
    mockET.name = 'Old Name';

    const updatedET = new EmploymentType();
    updatedET.id = 'et-1';
    updatedET.name = 'New Name';

    employmentTypeRepoMock.findById.mockResolvedValue(mockET);
    employmentTypeRepoMock.update.mockResolvedValue(updatedET);

    const result = await useCase.execute('et-1', 'New Name');

    expect(employmentTypeRepoMock.findById).toHaveBeenCalledWith('et-1');
    expect(employmentTypeRepoMock.update).toHaveBeenCalledWith('et-1', {
      name: 'New Name',
    });
    expect(result).toEqual(updatedET);
  });

  it('should throw NotFoundException if employment type does not exist', async () => {
    employmentTypeRepoMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('et-1', 'New Name')).rejects.toThrow(
      NotFoundException,
    );
  });
});
