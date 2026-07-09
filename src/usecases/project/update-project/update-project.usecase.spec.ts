import { UpdateProjectUseCase } from '@/usecases/project/update-project/update-project.usecase';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { Project } from '@/domain/model/project';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { Role } from '@/domain/model/role';

describe('UpdateProjectUseCase', () => {
  let useCase: UpdateProjectUseCase;
  let projectRepoMock: jest.Mocked<IProjectRepository>;
  let memberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let roleRepoMock: jest.Mocked<IRoleRepository>;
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
      findByWorkspaceAndUser: jest.fn(),
      findByUser: jest.fn(),
      findByRole: jest.fn(),
      deleteByWorkspaceAndUser: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
    };

    roleRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      findByName: jest.fn(),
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

    useCase = new UpdateProjectUseCase(
      projectRepoMock,
      memberRepoMock,
      roleRepoMock,
      exceptionsServiceMock,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully update a project when user has permission', async () => {
    // Arrange
    const userId = 'u1';
    const projectId = 'p1';
    const workspaceId = 'ws1';
    const oldName = 'Old Name';
    const newName = 'New Name';
    const roleId = 'r1';

    const project = new Project();
    project.id = projectId;
    project.workspaceId = workspaceId;
    project.name = oldName;

    const member = new WorkspaceMember();
    member.userId = userId;
    member.roleId = roleId;

    const role = new Role();
    role.permissions = ['workspace:update'];

    projectRepoMock.findById.mockResolvedValue(project);
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(member);
    roleRepoMock.findById.mockResolvedValue(role);
    projectRepoMock.update.mockResolvedValue({
      ...project,
      name: newName,
    });

    // Act
    const result = await useCase.execute(userId, projectId, newName);

    // Assert
    expect(result).toBeDefined();
    expect(result.name).toBe(newName);

    expect(projectRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(projectRepoMock.findById).toHaveBeenCalledWith(projectId);

    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledTimes(1);
    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledWith(
      workspaceId,
      userId,
    );

    expect(roleRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(roleRepoMock.findById).toHaveBeenCalledWith(roleId);

    expect(projectRepoMock.update).toHaveBeenCalledTimes(1);
    const updatedProject = projectRepoMock.update.mock.calls[0][0];
    expect(updatedProject.name).toBe(newName);
  });

  it('should throw NotFoundException when project is not found', async () => {
    // Arrange
    const userId = 'u1';
    const projectId = 'p1';

    projectRepoMock.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(
      useCase.execute(userId, projectId, 'New Name'),
    ).rejects.toThrow('Not Found');
    expect(projectRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(memberRepoMock.findByWorkspaceAndUser).not.toHaveBeenCalled();
    expect(exceptionsServiceMock.notFoundException).toHaveBeenCalledTimes(1);
  });

  it('should throw ForbiddenException when user lacks permission to update project', async () => {
    // Arrange
    const userId = 'u1';
    const projectId = 'p1';
    const workspaceId = 'ws1';
    const roleId = 'r1';

    const project = new Project();
    project.id = projectId;
    project.workspaceId = workspaceId;

    const member = new WorkspaceMember();
    member.roleId = roleId;

    const role = new Role();
    role.permissions = ['workspace:read'];

    projectRepoMock.findById.mockResolvedValue(project);
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(member);
    roleRepoMock.findById.mockResolvedValue(role);

    // Act & Assert
    await expect(
      useCase.execute(userId, projectId, 'New Name'),
    ).rejects.toThrow('Forbidden');

    expect(projectRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledTimes(1);
    expect(roleRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(projectRepoMock.update).not.toHaveBeenCalled();
    expect(exceptionsServiceMock.forbiddenException).toHaveBeenCalledTimes(1);
  });
});
