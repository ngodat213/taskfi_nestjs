import { Model } from 'mongoose';

import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';

import { IssueRepositoryImpl } from '@/infrastructure/repositories/issue/issue.repository';
import { IssueEntity } from '@/infrastructure/schemas/issue.schema';

describe('IssueRepositoryImpl', () => {
  let repository: IssueRepositoryImpl;
  let model: Model<IssueEntity>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IssueRepositoryImpl,
        {
          provide: getModelToken(IssueEntity.name),
          useValue: {
            findOneAndUpdate: jest.fn().mockReturnThis(),
            exec: jest.fn().mockResolvedValue({
              _id: '123',
              project_id: '456',
              reporter_id: '789',
              parent_id: null,
            }),
          },
        },
      ],
    }).compile();

    repository = module.get<IssueRepositoryImpl>(IssueRepositoryImpl);
    model = module.get<Model<IssueEntity>>(getModelToken(IssueEntity.name));
  });

  it('should map parentId to parent_id in updateData when parentId is null', async () => {
    const issueId = '123';
    const updatePayload = { parentId: null };

    await repository.update(issueId, updatePayload);

    expect(model.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: issueId, deletedAt: null },
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      { $set: expect.objectContaining({ parent_id: null }) },
      { returnDocument: 'after' },
    );
  });

  it('should map parentId to parent_id in updateData when parentId is a string', async () => {
    const issueId = '123';
    const updatePayload = { parentId: 'abc' };

    await repository.update(issueId, updatePayload);

    expect(model.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: issueId, deletedAt: null },
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      { $set: expect.objectContaining({ parent_id: 'abc' }) },
      { returnDocument: 'after' },
    );
  });
});
