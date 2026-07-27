import { NotFoundException } from '@nestjs/common';

import { EmploymentType } from '@/domain/model/employmentType';
import { IEmploymentTypeRepository } from '@/domain/repositories/employmentTypeRepository.interface';
import { DeleteEmploymentTypeUseCase } from '@/usecases/employment-type/delete-employment-type/delete-employment-type.usecase';

describe('DeleteEmploymentTypeUseCase', () => {
  let useCase: DeleteEmploymentTypeUseCase;
  let employmentTypeRepoMock: jest.Mocked<IEmploymentTypeRepository>;

  beforeEach(() => {
    employmentTypeRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };
    useCase = new DeleteEmploymentTypeUseCase(employmentTypeRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should delete an employment type successfully', async () => {
    const mockET = new EmploymentType();
    mockET.id = 'et-1';

    employmentTypeRepoMock.findById.mockResolvedValue(mockET);

    await useCase.execute('et-1');

    expect(employmentTypeRepoMock.findById).toHaveBeenCalledWith('et-1');
    expect(employmentTypeRepoMock.deleteById).toHaveBeenCalledWith('et-1');
  });

  it('should throw NotFoundException if employment type does not exist', async () => {
    employmentTypeRepoMock.findById.mockResolvedValue(null);

    await expect(useCase.execute('et-1')).rejects.toThrow(NotFoundException);
  });
});
