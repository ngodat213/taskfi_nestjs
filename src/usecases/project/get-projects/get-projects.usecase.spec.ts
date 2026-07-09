import { GetProjectsUseCase } from '@/usecases/project/get-projects/get-projects.usecase';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { Project } from '@/domain/model/project';
import { Workspace } from '@/domain/model/workspace';
import { WorkspaceMember } from '@/domain/model/workspaceMember';

describe('GetProjectsUseCase', () => {
  let useCase: GetProjectsUseCase;
  let projectRepoMock: jest.Mocked<IProjectRepository>;
  let workspaceRepoMock: jest.Mocked<IWorkspaceRepository>;
  let memberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let exceptionsServiceMock: jest.Mocked<IException>;

  beforeEach(() => {
    projectRepoMock = {
      insert: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
      findById: jest.fn(),
      findByKey: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      incrementIssueCount: jest.fn(),
    };

    workspaceRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      findByIdsWithPagination: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
    };

    memberRepoMock = {
      insert: jest.fn(),
      findByWorkspaceAndUser: jest.fn(),
      findByUser: jest.fn(),
      findByRole: jest.fn(),
      deleteByWorkspaceAndUser: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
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

    useCase = new GetProjectsUseCase(
      projectRepoMock,
      workspaceRepoMock,
      memberRepoMock,
      exceptionsServiceMock,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return a paginated list of projects when user is a valid member of the workspace', async () => {
    // Arrange
    const userId = 'u1';
    const workspaceId = 'ws1';
    const page = 1;
    const limit = 10;
    const search = undefined;

    const workspace = new Workspace();
    workspace.id = workspaceId;

    const member = new WorkspaceMember();
    member.userId = userId;

    const project1 = new Project();
    project1.id = 'p1';
    const project2 = new Project();
    project2.id = 'p2';

    workspaceRepoMock.findById.mockResolvedValue(workspace);
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(member);
    projectRepoMock.findWithPagination.mockResolvedValue({
      data: [project1, project2],
      total: 2,
    });

    // Act
    const result = await useCase.execute(userId, workspaceId, page, limit);

    // Assert
    expect(result).toBeDefined();
    expect(result.data).toHaveLength(2);
    expect(result.total).toBe(2);
    expect(result.page).toBe(page);
    expect(result.limit).toBe(limit);
    expect(result.totalPages).toBe(1);
    expect(result.hasNextPage).toBe(false);
    expect(result.hasPreviousPage).toBe(false);
    expect(result.data[0].id).toBe('p1');
    expect(result.data[1].id).toBe('p2');

    expect(workspaceRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(workspaceRepoMock.findById).toHaveBeenCalledWith(workspaceId);
    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledTimes(1);
    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledWith(
      workspaceId,
      userId,
    );
    expect(projectRepoMock.findWithPagination).toHaveBeenCalledTimes(1);
    expect(projectRepoMock.findWithPagination).toHaveBeenCalledWith(
      workspaceId,
      page,
      limit,
      search,
    );
  });

  it('should throw NotFoundException when workspace does not exist', async () => {
    // Arrange
    const userId = 'u1';
    const workspaceId = 'ws1';

    workspaceRepoMock.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(useCase.execute(userId, workspaceId)).rejects.toThrow(
      'Not Found',
    );

    expect(workspaceRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(workspaceRepoMock.findById).toHaveBeenCalledWith(workspaceId);
    expect(memberRepoMock.findByWorkspaceAndUser).not.toHaveBeenCalled();
    expect(projectRepoMock.findWithPagination).not.toHaveBeenCalled();
    expect(exceptionsServiceMock.notFoundException).toHaveBeenCalledTimes(1);
  });

  it('should throw ForbiddenException when user is not a member of the workspace', async () => {
    // Arrange
    const userId = 'u1';
    const workspaceId = 'ws1';

    const workspace = new Workspace();
    workspace.id = workspaceId;

    workspaceRepoMock.findById.mockResolvedValue(workspace);
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(null);

    // Act & Assert
    await expect(useCase.execute(userId, workspaceId)).rejects.toThrow(
      'Forbidden',
    );

    expect(workspaceRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(workspaceRepoMock.findById).toHaveBeenCalledWith(workspaceId);
    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledTimes(1);
    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledWith(
      workspaceId,
      userId,
    );
    expect(projectRepoMock.findWithPagination).not.toHaveBeenCalled();
    expect(exceptionsServiceMock.forbiddenException).toHaveBeenCalledTimes(1);
  });
});
