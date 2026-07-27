import { IException } from '@/domain/exceptions/exceptions.interface';
import { Project } from '@/domain/model/project';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { GetProjectUseCase } from '@/usecases/project/get-project/get-project.usecase';

describe('GetProjectUseCase', () => {
  let useCase: GetProjectUseCase;
  let projectRepoMock: jest.Mocked<IProjectRepository>;
  let memberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let exceptionsServiceMock: jest.Mocked<IException>;

  beforeEach(() => {
    projectRepoMock = {
      insert: jest.fn(),
      findByGroupId: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
      findById: jest.fn(),
      findByKey: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      incrementIssueCount: jest.fn(),
    };

    memberRepoMock = {
      insert: jest.fn(),
      update: jest.fn(),
      findByWorkspaceAndUser: jest.fn(),
      findByUser: jest.fn(),
      findByRole: jest.fn(),
      deleteByWorkspaceAndUser: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
      getMemberStats: jest.fn(),
    };

    exceptionsServiceMock = {
      badRequestException: jest.fn().mockImplementation(() => {
        throw new Error('Bad Request');
      }),
      notFoundException: jest.fn().mockImplementation(() => {
        throw new Error('Not Found');
      }),
      forbiddenException: jest.fn().mockImplementation(() => {
        throw new Error('Forbidden');
      }),
    } as unknown as jest.Mocked<IException>;

    useCase = new GetProjectUseCase(
      projectRepoMock,
      memberRepoMock,
      exceptionsServiceMock,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return a project when user is a valid member of the workspace', async () => {
    // Arrange
    const userId = 'u1';
    const projectId = 'p1';
    const workspaceId = 'ws1';

    const project = new Project();
    project.id = projectId;
    project.workspaceId = workspaceId;

    const member = new WorkspaceMember();
    member.userId = userId;

    projectRepoMock.findById.mockResolvedValue(project);
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(member);

    // Act
    const result = await useCase.execute(userId, projectId);

    // Assert
    expect(result).toBeDefined();
    expect(result.id).toBe(projectId);
    expect(projectRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(projectRepoMock.findById).toHaveBeenCalledWith(projectId);
    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledTimes(1);
    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledWith(
      workspaceId,
      userId,
    );
  });

  it('should throw NotFoundException when project does not exist', async () => {
    // Arrange
    const userId = 'u1';
    const projectId = 'p1';

    projectRepoMock.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(useCase.execute(userId, projectId)).rejects.toThrow(
      'Not Found',
    );
    expect(projectRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(projectRepoMock.findById).toHaveBeenCalledWith(projectId);
    expect(memberRepoMock.findByWorkspaceAndUser).not.toHaveBeenCalled();
    expect(exceptionsServiceMock.notFoundException).toHaveBeenCalledTimes(1);
  });

  it('should throw ForbiddenException when user is not a member of the workspace', async () => {
    // Arrange
    const userId = 'u1';
    const projectId = 'p1';
    const workspaceId = 'ws1';

    const project = new Project();
    project.id = projectId;
    project.workspaceId = workspaceId;

    projectRepoMock.findById.mockResolvedValue(project);
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(null);

    // Act & Assert
    await expect(useCase.execute(userId, projectId)).rejects.toThrow(
      'Forbidden',
    );
    expect(projectRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(projectRepoMock.findById).toHaveBeenCalledWith(projectId);
    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledTimes(1);
    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledWith(
      workspaceId,
      userId,
    );
    expect(exceptionsServiceMock.forbiddenException).toHaveBeenCalledTimes(1);
  });
});
