import { Model } from 'mongoose';

import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';

import { IssueRepositoryImpl } from '@/infrastructure/repositories/issue/issue.repository';
import { IssueEntity } from '@/infrastructure/schemas/issue.schema';
import { ProjectEntity } from '@/infrastructure/schemas/project.schema';
import { WorkspaceMemberEntity } from '@/infrastructure/schemas/workspace-member.schema';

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
            findOneAndUpdate: jest.fn().mockReturnValue({
              populate: jest.fn().mockReturnValue({
                populate: jest.fn().mockReturnValue({
                  exec: jest.fn().mockResolvedValue(null),
                }),
              }),
            }),
          },
        },
        {
          provide: getModelToken(ProjectEntity.name),
          useValue: {
            findById: jest.fn().mockReturnValue({
              select: jest.fn().mockReturnValue({
                lean: jest.fn().mockReturnValue({
                  exec: jest.fn().mockResolvedValue(null),
                }),
              }),
            }),
          },
        },
        {
          provide: getModelToken(WorkspaceMemberEntity.name),
          useValue: {
            find: jest.fn().mockReturnValue({
              select: jest.fn().mockReturnValue({
                lean: jest.fn().mockReturnValue({
                  exec: jest.fn().mockResolvedValue([]),
                }),
              }),
            }),
          },
        },
      ],
    }).compile();

    repository = module.get<IssueRepositoryImpl>(IssueRepositoryImpl);
    model = module.get<Model<IssueEntity>>(getModelToken(IssueEntity.name));
  });

  it('should map parentId to parent_id in updateData when parentId is null', async () => {
    const issueId = '507f1f77bcf86cd799439011';
    const updatePayload = { parentId: null };

    await repository.update(issueId, updatePayload);

    expect(model.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ deletedAt: null }),

      expect.objectContaining({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        $set: expect.objectContaining({ parent_id: null }),
      }),
      { new: true },
    );
  });

  it('should map parentId to parent_id in updateData when parentId is a string', async () => {
    const issueId = '507f1f77bcf86cd799439011';
    const parentId = '507f1f77bcf86cd799439012';
    const updatePayload = { parentId };

    await repository.update(issueId, updatePayload);

    expect(model.findOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ deletedAt: null }),

      expect.objectContaining({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        $set: expect.objectContaining({ parent_id: expect.anything() }),
      }),
      { new: true },
    );
  });
});
