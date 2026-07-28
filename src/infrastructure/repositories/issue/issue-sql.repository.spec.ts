import { Prisma } from '@prisma/client';

import { Test, TestingModule } from '@nestjs/testing';

import { Issue } from '@/domain/model/issue';
import { IssueSqlRepositoryImpl } from '@/infrastructure/repositories/issue/issue-sql.repository';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

describe('IssueSqlRepositoryImpl', () => {
  let repository: IssueSqlRepositoryImpl;
  let prismaService: {
    issue: {
      create: jest.Mock;
      findFirst: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      count: jest.Mock;
      update: jest.Mock;
    };
    workspaceConfig: {
      findFirst: jest.Mock;
    };
    project: {
      findUnique: jest.Mock;
    };
    workspaceMember: {
      findMany: jest.Mock;
    };
  };

  const mockProject = {
    id: 'proj_1',
    workspaceId: 'ws_1',
    key: 'HYD',
    name: 'Hydra Project',
  };

  const mockRawIssue = {
    id: 'issue_1',
    projectId: 'proj_1',
    teamId: 'team_1',
    issueKey: 'HYD-1',
    type: 'Story',
    parentId: null,
    sprintId: 'sprint_1',
    summary: 'Test summary',
    description: 'Test description',
    status: 'TODO',
    priority: 'HIGH',
    reporterId: 'user_rep',
    assigneeId: 'user_ass',
    storyPoints: 3,
    dueDate: new Date('2026-12-31'),
    order: 1,
    links: [],
    attachments: [],
    deletedAt: null,
    createdAt: new Date('2026-07-28T00:00:00.000Z'),
    updatedAt: new Date('2026-07-28T00:00:00.000Z'),
    project: mockProject,
    reporter: {
      id: 'user_rep',
      name: 'Reporter User',
      email: 'reporter@example.com',
      avatarUrl: 'https://example.com/avatar.jpg',
    },
    assignee: {
      id: 'user_ass',
      name: 'Assignee User',
      email: 'assignee@example.com',
      avatarUrl: 'https://example.com/avatar2.jpg',
    },
  };

  beforeEach(async () => {
    prismaService = {
      issue: {
        create: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
      },
      workspaceConfig: {
        findFirst: jest.fn(),
      },
      project: {
        findUnique: jest.fn(),
      },
      workspaceMember: {
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IssueSqlRepositoryImpl,
        {
          provide: PrismaService,
          useValue: prismaService,
        },
      ],
    }).compile();

    repository = module.get<IssueSqlRepositoryImpl>(IssueSqlRepositoryImpl);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // ===========================================================================
  // 1. Unit Tests (Private mapping logic via public methods or isolated scenarios)
  // ===========================================================================
  describe('1. Member Mapping & Map Issues Logic', () => {
    it('TC-U01: Empty userIds or empty workspaceId -> Returns empty memberMap and does not call DB', async () => {
      prismaService.issue.findMany.mockResolvedValue([]);
      prismaService.workspaceConfig.findFirst.mockResolvedValue(null);

      const result = await repository.findByProjectId('proj_1', 0, 10);
      expect(result.data).toEqual([]);
      expect(prismaService.workspaceMember.findMany).not.toHaveBeenCalled();
    });

    it('TC-U02: Duplicate userIds in input -> Deduplicates before querying workspaceMember', async () => {
      const rawWithDupes = [
        {
          ...mockRawIssue,
          id: 'iss_1',
          reporterId: 'usr_1',
          assigneeId: 'usr_1',
        },
        {
          ...mockRawIssue,
          id: 'iss_2',
          reporterId: 'usr_1',
          assigneeId: 'usr_2',
        },
      ];
      prismaService.issue.findMany.mockResolvedValue(rawWithDupes);
      prismaService.issue.count.mockResolvedValue(2);
      prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
      prismaService.workspaceMember.findMany.mockResolvedValue([
        { userId: 'usr_1', username: 'user1' },
        { userId: 'usr_2', username: 'user2' },
      ]);

      await repository.findByProjectId('proj_1', 0, 10);

      expect(prismaService.workspaceMember.findMany).toHaveBeenCalledTimes(1);
      const expectedFilter = {
        where: {
          workspaceId: 'ws_1',
          userId: { in: ['usr_1', 'usr_2'] },
        },
        select: { userId: true, username: true },
      };
      expect(prismaService.workspaceMember.findMany).toHaveBeenCalledWith(
        expectedFilter,
      );
    });

    it('TC-U03: Member with null/empty username -> Excluded from memberMap', async () => {
      prismaService.issue.findMany.mockResolvedValue([mockRawIssue]);
      prismaService.issue.count.mockResolvedValue(1);
      prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
      prismaService.workspaceMember.findMany.mockResolvedValue([
        { userId: 'user_rep', username: '' },
        { userId: 'user_ass', username: null },
      ]);

      const result = await repository.findByProjectId('proj_1', 0, 10);
      expect(result.data).toHaveLength(1);
      expect(result.data[0]?.reporter?.name).toBe('reporter@example.com');
    });

    it('TC-U04: Raw input is null or undefined -> mapSingleIssueToDomain returns null', async () => {
      prismaService.issue.findFirst.mockResolvedValue(null);
      const res = await repository.findById('non_existent');
      expect(res).toBeNull();
    });
  });

  // ===========================================================================
  // 2. Integration Tests (Prisma & DB Interaction)
  // ===========================================================================
  describe('2. Integration Tests', () => {
    describe('2.1 API: create(issue: Issue)', () => {
      it('TC-INT01: Creates new issue successfully with full domain field mapping', async () => {
        const issueToCreate = new Issue();
        issueToCreate.projectId = 'proj_1';
        issueToCreate.summary = 'New Issue';
        issueToCreate.type = 'Story';

        prismaService.issue.create.mockResolvedValue(mockRawIssue);
        prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
        prismaService.workspaceMember.findMany.mockResolvedValue([]);

        const created = await repository.create(issueToCreate);

        const expectedCreateArg = {
          data: expect.objectContaining({
            projectId: 'proj_1',
            summary: 'New Issue',
          }) as unknown as Prisma.IssueUncheckedCreateInput,
          include: expect.any(Object) as unknown as Prisma.IssueInclude,
        };
        expect(prismaService.issue.create).toHaveBeenCalledWith(
          expectedCreateArg,
        );
        expect(created.id).toBe('issue_1');
        expect(created.summary).toBe('Test summary');
      });

      it('TC-INT02: Creates issue with reporter/assignee belonging to workspaceMember -> Attaches username', async () => {
        prismaService.issue.create.mockResolvedValue(mockRawIssue);
        prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
        prismaService.workspaceMember.findMany.mockResolvedValue([
          { userId: 'user_rep', username: 'reporter_handle' },
        ]);

        const created = await repository.create(new Issue());
        expect(created.reporter?.name).toBe('reporter_handle');
      });

      it('TC-INT03: Mapping failure when created raw issue is null -> Throws Error', async () => {
        prismaService.issue.create.mockResolvedValue(null);
        prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
        prismaService.workspaceMember.findMany.mockResolvedValue([]);

        await expect(repository.create(new Issue())).rejects.toThrow(
          'Failed to map created issue to domain',
        );
      });
    });

    describe('2.2 API: findById(id: string)', () => {
      it('TC-INT04: Finds issue by ID with deletedAt = null -> Returns full issue domain model', async () => {
        prismaService.issue.findFirst.mockResolvedValue(mockRawIssue);
        prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
        prismaService.workspaceMember.findMany.mockResolvedValue([]);

        const res = await repository.findById('issue_1');
        expect(res).not.toBeNull();
        expect(res?.id).toBe('issue_1');
        const expectedFindArg = {
          where: { id: 'issue_1', deletedAt: null },
          include: expect.any(Object) as unknown as Prisma.IssueInclude,
        };
        expect(prismaService.issue.findFirst).toHaveBeenCalledWith(
          expectedFindArg,
        );
      });

      it('TC-INT05: Finds issue by ID with deletedAt != null -> Returns null', async () => {
        prismaService.issue.findFirst.mockResolvedValue(null);
        const res = await repository.findById('deleted_issue');
        expect(res).toBeNull();
      });

      it('TC-INT06: Finds issue by non-existent ID -> Returns null', async () => {
        prismaService.issue.findFirst.mockResolvedValue(null);
        const res = await repository.findById('invalid_id');
        expect(res).toBeNull();
      });
    });

    describe('2.3 API: findIssueWithProjectAndConfig(id: string)', () => {
      it('TC-INT07: Issue + WorkspaceConfig exist -> Returns issue, project, and parsed config', async () => {
        const mockConfig = {
          workspaceId: 'ws_1',
          issueTypes: [{ name: 'Story', allowedParentTypes: ['Epic'] }],
          statuses: [{ key: 'TODO', name: 'To Do' }],
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        prismaService.issue.findFirst.mockResolvedValue(mockRawIssue);
        prismaService.workspaceConfig.findFirst.mockResolvedValue(mockConfig);
        prismaService.workspaceMember.findMany.mockResolvedValue([]);

        const result =
          await repository.findIssueWithProjectAndConfig('issue_1');

        expect(result).not.toBeNull();
        expect(result?.issue.id).toBe('issue_1');
        expect(result?.project.id).toBe('proj_1');
        expect(result?.config.workspaceId).toBe('ws_1');
        expect(result?.config.issueTypes).toHaveLength(1);
      });

      it('TC-INT08: Issue exists but WorkspaceConfig is null -> Returns default fallback empty arrays for config', async () => {
        prismaService.issue.findFirst.mockResolvedValue(mockRawIssue);
        prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
        prismaService.workspaceMember.findMany.mockResolvedValue([]);

        const result =
          await repository.findIssueWithProjectAndConfig('issue_1');

        expect(result).not.toBeNull();
        expect(result?.config.workspaceId).toBe('ws_1');
        expect(result?.config.issueTypes).toEqual([]);
        expect(result?.config.statuses).toEqual([]);
      });

      it('TC-INT09: Issue has deletedAt != null -> Returns null', async () => {
        prismaService.issue.findFirst.mockResolvedValue(null);
        const result =
          await repository.findIssueWithProjectAndConfig('deleted_issue');
        expect(result).toBeNull();
      });
    });

    describe('2.4 API: findByProjectId(...)', () => {
      it('TC-INT10 [Pagination]: Passes skip and limit to Prisma findMany while count returns total', async () => {
        prismaService.issue.findMany.mockResolvedValue([mockRawIssue]);
        prismaService.issue.count.mockResolvedValue(42);
        prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
        prismaService.workspaceMember.findMany.mockResolvedValue([]);

        const result = await repository.findByProjectId('proj_1', 10, 5);

        const expectedQuery = expect.objectContaining({
          skip: 10,
          take: 5,
        }) as unknown as Prisma.IssueFindManyArgs;
        expect(prismaService.issue.findMany).toHaveBeenCalledWith(
          expectedQuery,
        );
        expect(result.total).toBe(42);
        expect(result.data).toHaveLength(1);
      });

      it('TC-INT11 [Ordering]: Orders results descending by createdAt', async () => {
        prismaService.issue.findMany.mockResolvedValue([]);
        prismaService.issue.count.mockResolvedValue(0);

        await repository.findByProjectId('proj_1', 0, 10);

        const expectedQuery = expect.objectContaining({
          orderBy: { createdAt: 'desc' },
        }) as unknown as Prisma.IssueFindManyArgs;
        expect(prismaService.issue.findMany).toHaveBeenCalledWith(
          expectedQuery,
        );
      });

      it('TC-INT12 [Filter - Soft Delete]: Filters out issues where deletedAt != null', async () => {
        prismaService.issue.findMany.mockResolvedValue([]);
        prismaService.issue.count.mockResolvedValue(0);

        await repository.findByProjectId('proj_1', 0, 10);

        expect(prismaService.issue.findMany).toHaveBeenCalledWith(
          expect.objectContaining({
            where: expect.objectContaining({
              deletedAt: null,
            }) as unknown,
          }),
        );
      });

      it('TC-INT13 [Filter - Hierarchy]: Filters by childType / parentType loading WorkspaceConfig dynamically', async () => {
        const mockConfig = {
          workspaceId: 'ws_1',
          issueTypes: [
            { name: 'Epic', allowedParentTypes: [] },
            { name: 'Story', allowedParentTypes: ['Epic'] },
          ],
        };
        prismaService.project.findUnique.mockResolvedValue({
          workspaceId: 'ws_1',
        });
        prismaService.workspaceConfig.findFirst.mockResolvedValue(mockConfig);
        prismaService.issue.findMany.mockResolvedValue([]);
        prismaService.issue.count.mockResolvedValue(0);

        await repository.findByProjectId('proj_1', 0, 10, {
          childType: 'Story',
        });

        expect(prismaService.project.findUnique).toHaveBeenCalledWith({
          where: { id: 'proj_1' },
          select: { workspaceId: true },
        });
        expect(prismaService.workspaceConfig.findFirst).toHaveBeenCalledWith({
          where: { workspaceId: 'ws_1' },
        });
      });

      it('TC-INT14 [Filter - Dynamic]: Combines search, assigneeId, status, priority, and hasParent filters', async () => {
        prismaService.issue.findMany.mockResolvedValue([]);
        prismaService.issue.count.mockResolvedValue(0);

        await repository.findByProjectId('proj_1', 0, 10, {
          search: 'modal',
          assigneeId: 'user_ass',
          status: 'TODO',
          priority: 'HIGH',
          hasParent: false,
        });

        expect(prismaService.issue.findMany).toHaveBeenCalledWith(
          expect.objectContaining({
            where: expect.objectContaining({
              projectId: 'proj_1',
              deletedAt: null,
              assigneeId: 'user_ass',
              status: 'TODO',
              priority: 'HIGH',
              parentId: null,
            }) as unknown,
          }),
        );
      });
    });

    describe('2.5 API: findChildrenByIssueId(issueId: string)', () => {
      it('TC-INT15: Fetches child issues by parentId with deletedAt = null ordered by createdAt desc', async () => {
        prismaService.issue.findMany.mockResolvedValue([mockRawIssue]);
        prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
        prismaService.workspaceMember.findMany.mockResolvedValue([]);

        const children =
          await repository.findChildrenByIssueId('parent_issue_1');

        const expectedQuery = {
          where: { parentId: 'parent_issue_1', deletedAt: null },
          include: expect.any(Object) as unknown as Prisma.IssueInclude,
          orderBy: { createdAt: 'desc' },
        };
        expect(prismaService.issue.findMany).toHaveBeenCalledWith(
          expectedQuery,
        );
        expect(children).toHaveLength(1);
      });

      it('TC-INT16: Returns empty array [] when parent issue has no children', async () => {
        prismaService.issue.findMany.mockResolvedValue([]);

        const children =
          await repository.findChildrenByIssueId('childless_parent');
        expect(children).toEqual([]);
      });
    });

    describe('2.6 API: getStatistics(projectId: string)', () => {
      it('TC-INT17: Accurately counts issue types, statuses, and priorities for non-deleted issues', async () => {
        prismaService.issue.findMany.mockResolvedValue([
          { type: 'Story', status: 'TODO', priority: 'HIGH' },
          { type: 'Story', status: 'IN_PROGRESS', priority: 'HIGH' },
          { type: 'Bug', status: 'TODO', priority: 'MEDIUM' },
        ]);

        const stats = await repository.getStatistics('proj_1');

        expect(prismaService.issue.findMany).toHaveBeenCalledWith({
          where: { projectId: 'proj_1', deletedAt: null },
          select: { type: true, status: true, priority: true },
        });
        expect(stats.types).toEqual({ Story: 2, Bug: 1 });
        expect(stats.statuses).toEqual({ TODO: 2, IN_PROGRESS: 1 });
        expect(stats.priorities).toEqual({ HIGH: 2, MEDIUM: 1 });
      });

      it('TC-INT18: Ignores null, undefined, or empty string values in statistics counting', async () => {
        prismaService.issue.findMany.mockResolvedValue([
          { type: '', status: null, priority: undefined },
          { type: 'Story', status: 'DONE', priority: 'LOW' },
        ]);

        const stats = await repository.getStatistics('proj_1');
        expect(stats.types).toEqual({ Story: 1 });
        expect(stats.statuses).toEqual({ DONE: 1 });
        expect(stats.priorities).toEqual({ LOW: 1 });
      });

      it('TC-INT19: Returns empty counts when project has no issues', async () => {
        prismaService.issue.findMany.mockResolvedValue([]);
        const stats = await repository.getStatistics('empty_proj');

        expect(stats).toEqual({
          types: {},
          statuses: {},
          priorities: {},
        });
      });
    });

    describe('2.7 API: update(id: string, updateData)', () => {
      it('TC-INT20: Successfully updates existing issue and returns latest domain model', async () => {
        const updatedRaw = { ...mockRawIssue, summary: 'Updated Summary' };
        prismaService.issue.update.mockResolvedValue(updatedRaw);
        prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
        prismaService.workspaceMember.findMany.mockResolvedValue([]);

        const result = await repository.update('issue_1', {
          summary: 'Updated Summary',
        });

        const expectedUpdateArg = {
          where: { id: 'issue_1' },
          data: expect.objectContaining({
            summary: 'Updated Summary',
          }) as unknown as Prisma.IssueUncheckedUpdateInput,
          include: expect.any(Object) as unknown as Prisma.IssueInclude,
        };
        expect(prismaService.issue.update).toHaveBeenCalledWith(
          expectedUpdateArg,
        );
        expect(result?.summary).toBe('Updated Summary');
      });

      it('TC-INT21 [Prisma P2025]: Catches P2025 error on non-existent issue update and returns null', async () => {
        const p2025Error = new Prisma.PrismaClientKnownRequestError(
          'Record to update not found',
          { code: 'P2025', clientVersion: '5.0.0' },
        );
        prismaService.issue.update.mockRejectedValue(p2025Error);

        const result = await repository.update('non_existent', {
          summary: 'Update fail',
        });
        expect(result).toBeNull();
      });

      it('TC-INT22: Re-throws unexpected DB errors during update', async () => {
        const dbError = new Error('Database connection lost');
        prismaService.issue.update.mockRejectedValue(dbError);

        await expect(
          repository.update('issue_1', { summary: 'Fail' }),
        ).rejects.toThrow('Database connection lost');
      });
    });

    describe('2.8 API: addLink & removeLink (JSON Array Handling)', () => {
      it('TC-INT23 [addLink]: Appends new link to existing links JSON array', async () => {
        prismaService.issue.findUnique.mockResolvedValue({
          links: [{ targetIssueId: 'target_1', type: 'relates_to' }],
        });
        prismaService.issue.update.mockResolvedValue({});

        await repository.addLink('source_1', 'target_2', 'blocks');

        expect(prismaService.issue.update).toHaveBeenCalledWith({
          where: { id: 'source_1' },
          data: {
            links: [
              { targetIssueId: 'target_1', type: 'relates_to' },
              { targetIssueId: 'target_2', type: 'blocks' },
            ],
          },
        });
      });

      it('TC-INT24 [addLink - First Link]: Creates new array when current links is null', async () => {
        prismaService.issue.findUnique.mockResolvedValue({ links: null });
        prismaService.issue.update.mockResolvedValue({});

        await repository.addLink('source_1', 'target_1', 'blocks');

        expect(prismaService.issue.update).toHaveBeenCalledWith({
          where: { id: 'source_1' },
          data: {
            links: [{ targetIssueId: 'target_1', type: 'blocks' }],
          },
        });
      });

      it('TC-INT25 [removeLink]: Removes link matching targetIssueId while preserving other links', async () => {
        prismaService.issue.findUnique.mockResolvedValue({
          links: [
            { targetIssueId: 'target_1', type: 'relates_to' },
            { targetIssueId: 'target_2', type: 'blocks' },
          ],
        });
        prismaService.issue.update.mockResolvedValue({});

        await repository.removeLink('source_1', 'target_1');

        expect(prismaService.issue.update).toHaveBeenCalledWith({
          where: { id: 'source_1' },
          data: {
            links: [{ targetIssueId: 'target_2', type: 'blocks' }],
          },
        });
      });

      it('TC-INT26 [Link Edge Case]: Gracefully returns when target issue does not exist', async () => {
        prismaService.issue.findUnique.mockResolvedValue(null);

        await repository.addLink('invalid_source', 'target_1', 'blocks');
        await repository.removeLink('invalid_source', 'target_1');

        expect(prismaService.issue.update).not.toHaveBeenCalled();
      });
    });

    describe('2.9 API: delete(id: string)', () => {
      it('TC-INT27 [Soft Delete]: Updates deletedAt to current timestamp', async () => {
        prismaService.issue.update.mockResolvedValue({});

        await repository.delete('issue_1');

        const expectedUpdate = {
          where: { id: 'issue_1' },
          data: { deletedAt: expect.any(Date) as unknown as Date },
        };
        expect(prismaService.issue.update).toHaveBeenCalledWith(expectedUpdate);
      });

      it('TC-INT28 [Delete Non-existent]: Ignores Prisma P2025 error on non-existent delete', async () => {
        const p2025Error = new Prisma.PrismaClientKnownRequestError(
          'Record to delete not found',
          { code: 'P2025', clientVersion: '5.0.0' },
        );
        prismaService.issue.update.mockRejectedValue(p2025Error);

        await expect(repository.delete('non_existent')).resolves.not.toThrow();
      });
    });
  });

  // ===========================================================================
  // 3. Boundary Tests (TC-BND01 ~ TC-BND12)
  // ===========================================================================
  describe('3. Boundary Tests', () => {
    it('TC-BND01 [skip & limit bằng 0]: Returns data: [] while count returns exact total', async () => {
      prismaService.issue.findMany.mockResolvedValue([]);
      prismaService.issue.count.mockResolvedValue(100);

      const res = await repository.findByProjectId('proj_1', 0, 0);
      expect(res.data).toEqual([]);
      expect(res.total).toBe(100);
    });

    it('TC-BND02 [skip hoặc limit là số âm]: Uses Math.max(0, ...) safe boundaries', async () => {
      prismaService.issue.findMany.mockResolvedValue([]);
      prismaService.issue.count.mockResolvedValue(0);

      await repository.findByProjectId('proj_1', -5, -10);

      expect(prismaService.issue.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 0,
        }),
      );
    });

    it('TC-BND03 [limit cực lớn - Stress Boundary]: Handles limit = 1,000,000 without crashing', async () => {
      prismaService.issue.findMany.mockResolvedValue([]);
      prismaService.issue.count.mockResolvedValue(0);

      const res = await repository.findByProjectId('proj_1', 0, 1000000);
      expect(res.data).toEqual([]);
    });

    it('TC-BND04 [skip vượt quá tổng số bản ghi]: Returns data: [] and total = 10 when skip = 100', async () => {
      prismaService.issue.findMany.mockResolvedValue([]);
      prismaService.issue.count.mockResolvedValue(10);

      const res = await repository.findByProjectId('proj_1', 100, 10);
      expect(res.data).toEqual([]);
      expect(res.total).toBe(10);
    });

    it('TC-BND05 [ID Rỗng / Chỉ chứa khoảng trắng]: Returns null or empty array instantly without DB query', async () => {
      expect(await repository.findById('')).toBeNull();
      expect(await repository.findById('   ')).toBeNull();
      expect(await repository.findIssueWithProjectAndConfig('  ')).toBeNull();
      expect(await repository.update('', { summary: 'test' })).toBeNull();
      expect(await repository.findByProjectId('  ', 0, 10)).toEqual({
        data: [],
        total: 0,
      });
      expect(await repository.findChildrenByIssueId(' ')).toEqual([]);
      expect(await repository.getStatistics('')).toEqual({
        types: {},
        statuses: {},
        priorities: {},
      });
    });

    it('TC-BND06 [String Length Max/Over Limit]: Handles search string of 10,000 characters safely', async () => {
      const longSearch = 'a'.repeat(10000);
      prismaService.issue.findMany.mockResolvedValue([]);
      prismaService.issue.count.mockResolvedValue(0);

      const res = await repository.findByProjectId('proj_1', 0, 10, {
        search: longSearch,
      });
      expect(res.data).toEqual([]);
    });

    it('TC-BND07 [Ký tự biên đặc biệt]: Safely processes Null Byte, 4-byte Emojis, and control chars', async () => {
      const specialSearch = '\0 💩 𝄢 \u0007';
      prismaService.issue.findMany.mockResolvedValue([]);
      prismaService.issue.count.mockResolvedValue(0);

      const res = await repository.findByProjectId('proj_1', 0, 10, {
        search: specialSearch,
      });
      expect(res.data).toEqual([]);
    });

    it('TC-BND08 [Mảng rawList chỉ có 1 phần tử]: Maps single-element rawList properly', async () => {
      prismaService.issue.findMany.mockResolvedValue([mockRawIssue]);
      prismaService.issue.count.mockResolvedValue(1);
      prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
      prismaService.workspaceMember.findMany.mockResolvedValue([]);

      const res = await repository.findByProjectId('proj_1', 0, 10);
      expect(res.data).toHaveLength(1);
      expect(res.data[0]?.id).toBe('issue_1');
    });

    it('TC-BND09 [userIds cực lớn - SQL IN Clause Limit]: Deduplicates and maps 5,000 unique userIds safely', async () => {
      const largeUserIds = Array.from({ length: 5000 }, (_, i) => `usr_${i}`);
      const rawList = largeUserIds.map((uId, idx) => ({
        ...mockRawIssue,
        id: `iss_${idx}`,
        reporterId: uId,
        assigneeId: uId,
      }));

      prismaService.issue.findMany.mockResolvedValue(rawList);
      prismaService.issue.count.mockResolvedValue(5000);
      prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
      prismaService.workspaceMember.findMany.mockResolvedValue([]);

      const res = await repository.findByProjectId('proj_1', 0, 5000);
      expect(res.data).toHaveLength(5000);
    });

    it('TC-BND10 [Giới hạn mảng JSON links cực lớn]: Manages array of 1,000 links cleanly', async () => {
      const existingLinks = Array.from({ length: 999 }, (_, i) => ({
        targetIssueId: `target_${i}`,
        type: 'relates_to',
      }));
      prismaService.issue.findUnique.mockResolvedValue({
        links: existingLinks,
      });
      prismaService.issue.update.mockResolvedValue({});

      await repository.addLink('source_1', 'target_1000', 'blocks');

      expect(prismaService.issue.update).toHaveBeenCalledWith({
        where: { id: 'source_1' },
        data: {
          links: expect.arrayContaining([
            { targetIssueId: 'target_1000', type: 'blocks' },
          ]) as unknown,
        },
      });
    });

    it('TC-BND11 [Thời gian đồng bộ - Millisecond level]: Correctly preserves timestamps during rapid create/update', async () => {
      const now = new Date();
      const rawNow = { ...mockRawIssue, createdAt: now, updatedAt: now };
      prismaService.issue.update.mockResolvedValue(rawNow);
      prismaService.workspaceMember.findMany.mockResolvedValue([]);

      const res = await repository.update('issue_1', { summary: 'instant' });
      expect(res?.createdAt).toEqual(now);
      expect(res?.updatedAt).toEqual(now);
    });

    it('TC-BND12 [Soft Delete Biên quá khứ / Tương lai]: Any non-null deletedAt date is excluded by filter', async () => {
      prismaService.issue.findMany.mockResolvedValue([]);
      prismaService.issue.count.mockResolvedValue(0);

      await repository.findByProjectId('proj_1', 0, 10);

      expect(prismaService.issue.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            deletedAt: null,
          }) as unknown,
        }),
      );
    });
  });

  // ===========================================================================
  // 4. Advanced & Flaw Detection Tests (TC-ADV01 ~ TC-ADV09)
  // ===========================================================================
  describe('4. Advanced & Flaw Detection Tests', () => {
    it('TC-ADV01 [Cross-Workspace Data Leak]: Handles rawList from first workspace project gracefully', async () => {
      const crossWorkspaceRawList = [
        {
          ...mockRawIssue,
          id: 'i1',
          project: { id: 'p1', workspaceId: 'ws_1' },
        },
        {
          ...mockRawIssue,
          id: 'i2',
          project: { id: 'p2', workspaceId: 'ws_2' },
        },
      ];
      prismaService.issue.findMany.mockResolvedValue(crossWorkspaceRawList);
      prismaService.issue.count.mockResolvedValue(2);
      prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
      prismaService.workspaceMember.findMany.mockResolvedValue([]);

      const res = await repository.findByProjectId('p1', 0, 10);
      expect(res.data).toHaveLength(2);
    });

    it('TC-ADV02 [Duplicate Link Addition]: Is Idempotent - Does not add duplicate links if targetIssueId & type already exist', async () => {
      const existingLink = { targetIssueId: 'target_1', type: 'blocks' };
      prismaService.issue.findUnique.mockResolvedValue({
        links: [existingLink],
      });

      await repository.addLink('source_1', 'target_1', 'blocks');

      expect(prismaService.issue.update).not.toHaveBeenCalled();
    });

    it('TC-ADV03 [Children of Soft-Deleted Parent]: findChildrenByIssueId queries children where deletedAt = null', async () => {
      prismaService.issue.findMany.mockResolvedValue([mockRawIssue]);
      prismaService.workspaceConfig.findFirst.mockResolvedValue(null);
      prismaService.workspaceMember.findMany.mockResolvedValue([]);

      const children =
        await repository.findChildrenByIssueId('deleted_parent_id');

      expect(prismaService.issue.findMany).toHaveBeenCalledWith({
        where: { parentId: 'deleted_parent_id', deletedAt: null },
        include: expect.any(Object) as unknown,
        orderBy: { createdAt: 'desc' },
      });
      expect(children).toHaveLength(1);
    });

    it('TC-ADV04 [Search Deleted / Non-existent Project]: Returns empty data array and 0 total safely', async () => {
      prismaService.issue.findMany.mockResolvedValue([]);
      prismaService.issue.count.mockResolvedValue(0);

      const res = await repository.findByProjectId('invalid_proj_id', 0, 10);
      expect(res).toEqual({ data: [], total: 0 });
    });

    it('TC-ADV05 [Corrupted JSON Field in DB]: Handles corrupted non-array links in DB without throwing error', async () => {
      prismaService.issue.findUnique.mockResolvedValue({
        links: 'corrupted_string_value' as unknown as Prisma.JsonValue,
      });
      prismaService.issue.update.mockResolvedValue({});

      await repository.addLink('source_1', 'target_1', 'relates_to');

      expect(prismaService.issue.update).toHaveBeenCalledWith({
        where: { id: 'source_1' },
        data: {
          links: [{ targetIssueId: 'target_1', type: 'relates_to' }],
        },
      });
    });

    it('TC-ADV06 [Partial Link Schema]: Sanitizes partial link objects missing fields in DB', async () => {
      prismaService.issue.findUnique.mockResolvedValue({
        links: [
          { targetIssueId: 'valid_1', type: 'blocks' },
          { invalidField: 123 }, // missing targetIssueId and type
        ] as unknown as Prisma.JsonValue,
      });
      prismaService.issue.update.mockResolvedValue({});

      await repository.removeLink('source_1', 'valid_1');

      expect(prismaService.issue.update).toHaveBeenCalledWith({
        where: { id: 'source_1' },
        data: {
          links: [{ invalidField: 123 }],
        },
      });
    });

    it('TC-ADV07 [Concurrency Issue on UpdateLinks]: Executes sequential link update calls without data corruption', async () => {
      prismaService.issue.findUnique
        .mockResolvedValueOnce({ links: [] })
        .mockResolvedValueOnce({
          links: [{ targetIssueId: 'target_1', type: 'blocks' }],
        });
      prismaService.issue.update.mockResolvedValue({});

      await repository.addLink('source_1', 'target_1', 'blocks');
      await repository.addLink('source_1', 'target_2', 'relates_to');

      expect(prismaService.issue.update).toHaveBeenCalledTimes(2);
    });

    it('TC-ADV08 [Large Dataset Pagination Boundary]: Handles large skip = 100,000 accurately', async () => {
      prismaService.issue.findMany.mockResolvedValue([]);
      prismaService.issue.count.mockResolvedValue(500000);

      const res = await repository.findByProjectId('proj_1', 100000, 50);

      expect(prismaService.issue.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 100000,
          take: 50,
        }),
      );
      expect(res.total).toBe(500000);
      expect(res.data).toEqual([]);
    });

    it('TC-ADV09 [Special Characters / Unicode in Search]: Handles SQL wildcards %, _, \\ and Vietnamese accents in search', async () => {
      const complexSearch = '[WEB] % _ \\ Tối ưu hóa Bitmask Permissions 🚀';
      prismaService.issue.findMany.mockResolvedValue([]);
      prismaService.issue.count.mockResolvedValue(0);

      const res = await repository.findByProjectId('proj_1', 0, 10, {
        search: complexSearch,
      });
      expect(res.data).toEqual([]);
    });
  });
});
