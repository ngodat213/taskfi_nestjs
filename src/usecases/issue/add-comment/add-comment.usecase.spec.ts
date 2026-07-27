import { NotFoundException } from '@nestjs/common';

import { Comment } from '@/domain/model/comment';
import { Issue } from '@/domain/model/issue';
import { ICommentRepository } from '@/domain/repositories/commentRepository.interface';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { AddCommentUseCases } from '@/usecases/issue/add-comment/add-comment.usecase';

describe('AddCommentUseCases', () => {
  let useCase: AddCommentUseCases;
  let commentRepoMock: jest.Mocked<ICommentRepository>;
  let issueRepoMock: jest.Mocked<IIssueRepository>;

  beforeEach(() => {
    commentRepoMock = {
      insert: jest.fn(),
      findByIssueId: jest.fn(),
    };

    issueRepoMock = {
      create: jest.fn(),
      findById: jest.fn(),
      findByProjectId: jest.fn(),
      getStatistics: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as unknown as jest.Mocked<IIssueRepository>;

    useCase = new AddCommentUseCases(commentRepoMock, issueRepoMock);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully add a comment when issue exists', async () => {
    // Arrange
    const issueId = 'issue1';
    const userId = 'user1';
    const body = 'This is a test comment';

    const issue = new Issue();
    issue.id = issueId;

    const savedComment = new Comment();
    savedComment.id = 'comment1';
    savedComment.issueId = issueId;
    savedComment.userId = userId;
    savedComment.body = body;

    issueRepoMock.findById.mockResolvedValue(issue);
    commentRepoMock.insert.mockResolvedValue(savedComment);

    // Act
    const result = await useCase.execute(issueId, userId, body);

    // Assert
    expect(result).toBeDefined();
    expect(result.id).toBe('comment1');
    expect(result.body).toBe(body);

    expect(issueRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.findById).toHaveBeenCalledWith(issueId);

    expect(commentRepoMock.insert).toHaveBeenCalledTimes(1);
    const insertCall = commentRepoMock.insert.mock.calls[0][0];
    expect(insertCall.issueId).toBe(issueId);
    expect(insertCall.userId).toBe(userId);
    expect(insertCall.body).toBe(body);
  });

  it('should throw NotFoundException when issue does not exist', async () => {
    // Arrange
    const issueId = 'issue1';
    const userId = 'user1';
    const body = 'This is a test comment';

    issueRepoMock.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(useCase.execute(issueId, userId, body)).rejects.toThrow(
      NotFoundException,
    );

    expect(issueRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(issueRepoMock.findById).toHaveBeenCalledWith(issueId);
    expect(commentRepoMock.insert).not.toHaveBeenCalled();
  });
});
