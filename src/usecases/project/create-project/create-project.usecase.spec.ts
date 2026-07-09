import { CreateProjectUseCase } from '@/usecases/project/create-project/create-project.usecase';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';
import { IWorkspaceMemberRepository } from '@/domain/repositories/workspaceMemberRepository.interface';
import { IRoleRepository } from '@/domain/repositories/roleRepository.interface';
import { IGroupRepository } from '@/domain/repositories/groupRepository.interface';
import { IException } from '@/domain/exceptions/exceptions.interface';
import { Project } from '@/domain/model/project';
import { Workspace } from '@/domain/model/workspace';
import { Group } from '@/domain/model/group';
import { WorkspaceMember } from '@/domain/model/workspaceMember';
import { Role } from '@/domain/model/role';

describe('CreateProjectUseCase', () => {
  let useCase: CreateProjectUseCase;
  let projectRepoMock: jest.Mocked<IProjectRepository>;
  let workspaceRepoMock: jest.Mocked<IWorkspaceRepository>;
  let memberRepoMock: jest.Mocked<IWorkspaceMemberRepository>;
  let roleRepoMock: jest.Mocked<IRoleRepository>;
  let groupRepoMock: jest.Mocked<IGroupRepository>;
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

    roleRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      findWithPagination: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
      findByName: jest.fn(),
    };

    groupRepoMock = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByWorkspaceId: jest.fn(),
      update: jest.fn(),
      deleteById: jest.fn(),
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

    useCase = new CreateProjectUseCase(
      projectRepoMock,
      workspaceRepoMock,
      memberRepoMock,
      roleRepoMock,
      groupRepoMock,
      exceptionsServiceMock,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should successfully create a project when user has permission and key is unique', async () => {
    // Arrange
    const userId = 'user1';
    const workspaceId = 'ws1';
    const groupId = 'group1';
    const key = 'TASK';
    const name = 'Task Project';
    const projectType = 'SOFTWARE';

    const workspace = new Workspace();
    workspace.id = workspaceId;

    const group = new Group();
    group.id = groupId;
    group.workspaceId = workspaceId;

    const member = new WorkspaceMember();
    member.roleId = 'role1';

    const role = new Role();
    role.permissions = ['workspace:update']; // Actually it should probably be project:create but we mock what the existing test mocked

    workspaceRepoMock.findById.mockResolvedValue(workspace);
    groupRepoMock.findById.mockResolvedValue(group);
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(member);
    roleRepoMock.findById.mockResolvedValue(role);
    projectRepoMock.findByKey.mockResolvedValue(null);

    const savedProject = new Project();
    savedProject.id = 'proj1';
    savedProject.key = key;
    savedProject.name = name;
    savedProject.projectType = projectType;
    projectRepoMock.insert.mockResolvedValue(savedProject);

    // Act
    const result = await useCase.execute(
      userId,
      groupId,
      key,
      name,
      projectType,
    );

    // Assert
    expect(result).toBeDefined();
    expect(result.id).toBe('proj1');
    expect(projectRepoMock.insert).toHaveBeenCalledTimes(1);
    const insertCall = projectRepoMock.insert.mock.calls[0][0];
    expect(insertCall.key).toBe(key);
    expect(insertCall.name).toBe(name);
    expect(insertCall.projectType).toBe(projectType);

    expect(workspaceRepoMock.findById).toHaveBeenCalledWith(workspaceId);
    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledWith(
      workspaceId,
      userId,
    );
    expect(roleRepoMock.findById).toHaveBeenCalledWith('role1');
    expect(projectRepoMock.findByKey).toHaveBeenCalledWith(workspaceId, key);
  });

  it('should throw NotFoundException when workspace is not found', async () => {
    const userId = 'user1';
    const workspaceId = 'ws1';
    const groupId = 'group1';
    const key = 'TASK';

    groupRepoMock.findById.mockResolvedValue({
      id: groupId,
      workspaceId,
    } as Group);
    workspaceRepoMock.findById.mockResolvedValue(null);

    // Act & Assert
    await expect(
      useCase.execute(userId, groupId, key, 'Test', 'SOFTWARE'),
    ).rejects.toThrow('Not Found');
    expect(workspaceRepoMock.findById).toHaveBeenCalledTimes(1);
    expect(exceptionsServiceMock.notFoundException).toHaveBeenCalledTimes(1);
  });

  it('should throw ForbiddenException when user is not a member of the workspace', async () => {
    // Arrange
    const userId = 'user1';
    const workspaceId = 'ws1';
    const groupId = 'group1';
    const key = 'TASK';

    workspaceRepoMock.findById.mockResolvedValue(new Workspace());
    groupRepoMock.findById.mockResolvedValue({
      id: groupId,
      workspaceId,
    } as Group);
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(null);

    // Act & Assert
    await expect(
      useCase.execute(userId, groupId, key, 'Test', 'SOFTWARE'),
    ).rejects.toThrow('Forbidden');
    expect(memberRepoMock.findByWorkspaceAndUser).toHaveBeenCalledTimes(1);
    expect(exceptionsServiceMock.forbiddenException).toHaveBeenCalledTimes(1);
  });

  it('should throw BadRequestException when project key already exists in the workspace', async () => {
    const userId = 'user1';
    const workspaceId = 'ws1';
    const groupId = 'group1';
    const key = 'TASK';

    workspaceRepoMock.findById.mockResolvedValue(new Workspace());
    groupRepoMock.findById.mockResolvedValue({
      id: groupId,
      workspaceId,
    } as Group);
    const member = new WorkspaceMember();
    member.roleId = 'role1';
    memberRepoMock.findByWorkspaceAndUser.mockResolvedValue(member);
    const role = new Role();
    role.permissions = ['workspace:update'];
    roleRepoMock.findById.mockResolvedValue(role);
    projectRepoMock.findByKey.mockResolvedValue(new Project());

    // Act & Assert
    await expect(
      useCase.execute(userId, groupId, key, 'Test', 'SOFTWARE'),
    ).rejects.toThrow('Bad Request');
    expect(projectRepoMock.findByKey).toHaveBeenCalledTimes(1);
    expect(exceptionsServiceMock.badRequestException).toHaveBeenCalledTimes(1);
    expect(projectRepoMock.insert).not.toHaveBeenCalled();
  });
});
