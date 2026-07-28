import { Prisma } from '@prisma/client';

import { Test, TestingModule } from '@nestjs/testing';

import { User } from '@/domain/model/user';
import { UserSqlRepository } from '@/infrastructure/repositories/user/user-sql.repository';
import { PrismaService } from '@/infrastructure/services/prisma/prisma.service';

describe('UserSqlRepository', () => {
  let repository: UserSqlRepository;
  let prismaService: {
    user: {
      create: jest.Mock;
      findMany: jest.Mock;
      findFirst: jest.Mock;
      update: jest.Mock;
    };
  };

  const mockRawUser = {
    id: 'usr_1',
    email: 'test@example.com',
    username: 'testuser',
    passwordHash: 'hashed_password',
    fullName: 'Test User',
    displayName: 'Test',
    avatarPublicId: 'avatar_123',
    jobTitle: 'Software Engineer',
    department: 'Engineering',
    timezone: 'UTC',
    locale: 'en',
    status: 'active',
    isEmailVerified: true,
    globalRole: 'user',
    lastLoginAt: new Date('2026-07-28T00:00:00.000Z'),
    fcmTokens: ['token_1'],
    deletedAt: null,
    createdAt: new Date('2026-07-28T00:00:00.000Z'),
    updatedAt: new Date('2026-07-28T00:00:00.000Z'),
  };

  beforeEach(async () => {
    prismaService = {
      user: {
        create: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserSqlRepository,
        {
          provide: PrismaService,
          useValue: prismaService,
        },
      ],
    }).compile();

    repository = module.get<UserSqlRepository>(UserSqlRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('insert', () => {
    it('should create and return a new User with provided fields', async () => {
      const userToInsert = new User();
      userToInsert.email = 'test@example.com';
      userToInsert.username = 'testuser';
      userToInsert.password_hash = 'hashed_password';
      userToInsert.full_name = 'Test User';
      userToInsert.fcm_tokens = ['token_1'];

      prismaService.user.create.mockResolvedValue(mockRawUser);

      const result = await repository.insert(userToInsert);

      const expectedData = expect.objectContaining({
        email: 'test@example.com',
        username: 'testuser',
        passwordHash: 'hashed_password',
        fullName: 'Test User',
        status: 'active',
        isEmailVerified: false,
        globalRole: 'user',
      }) as unknown as Prisma.UserCreateInput;

      expect(prismaService.user.create).toHaveBeenCalledWith({
        data: expectedData,
      });
      expect(result.id).toBe('usr_1');
      expect(result.email).toBe('test@example.com');
    });

    it('should fallback to default status, isEmailVerified, and globalRole when not provided', async () => {
      const userToInsert = new User();
      userToInsert.email = 'default@example.com';

      prismaService.user.create.mockResolvedValue({
        ...mockRawUser,
        email: 'default@example.com',
        status: 'active',
        isEmailVerified: false,
        globalRole: 'user',
      });

      await repository.insert(userToInsert);

      const expectedData = expect.objectContaining({
        status: 'active',
        isEmailVerified: false,
        globalRole: 'user',
        fcmTokens: undefined,
      }) as unknown as Prisma.UserCreateInput;

      expect(prismaService.user.create).toHaveBeenCalledWith({
        data: expectedData,
      });
    });
  });

  describe('findAll', () => {
    it('should return all non-deleted users mapped to domain models', async () => {
      prismaService.user.findMany.mockResolvedValue([mockRawUser]);

      const users = await repository.findAll();

      expect(prismaService.user.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
      });
      expect(users).toHaveLength(1);
      expect(users[0]?.id).toBe('usr_1');
    });

    it('should return an empty array when no active users are found', async () => {
      prismaService.user.findMany.mockResolvedValue([]);

      const users = await repository.findAll();
      expect(users).toEqual([]);
    });
  });

  describe('findById', () => {
    it('should return domain user when user exists and deletedAt is null', async () => {
      prismaService.user.findFirst.mockResolvedValue(mockRawUser);

      const user = await repository.findById('usr_1');

      expect(prismaService.user.findFirst).toHaveBeenCalledWith({
        where: { id: 'usr_1', deletedAt: null },
      });
      expect(user).not.toBeNull();
      expect(user?.id).toBe('usr_1');
    });

    it('should return null when user is not found', async () => {
      prismaService.user.findFirst.mockResolvedValue(null);

      const user = await repository.findById('invalid_id');
      expect(user).toBeNull();
    });
  });

  describe('findByEmail', () => {
    it('should return domain user when email matches and deletedAt is null', async () => {
      prismaService.user.findFirst.mockResolvedValue(mockRawUser);

      const user = await repository.findByEmail('test@example.com');

      expect(prismaService.user.findFirst).toHaveBeenCalledWith({
        where: { email: 'test@example.com', deletedAt: null },
      });
      expect(user).not.toBeNull();
      expect(user?.email).toBe('test@example.com');
    });

    it('should return null when email is not found', async () => {
      prismaService.user.findFirst.mockResolvedValue(null);

      const user = await repository.findByEmail('nonexistent@example.com');
      expect(user).toBeNull();
    });
  });

  describe('findByIds', () => {
    it('should return array of users matching provided ids', async () => {
      prismaService.user.findMany.mockResolvedValue([mockRawUser]);

      const users = await repository.findByIds(['usr_1', 'usr_2']);

      expect(prismaService.user.findMany).toHaveBeenCalledWith({
        where: { id: { in: ['usr_1', 'usr_2'] }, deletedAt: null },
      });
      expect(users).toHaveLength(1);
    });

    it('should return empty array when no matching ids exist', async () => {
      prismaService.user.findMany.mockResolvedValue([]);

      const users = await repository.findByIds([]);
      expect(users).toEqual([]);
    });
  });

  describe('update', () => {
    it('should update user when existing user is found', async () => {
      const updateData: Partial<User> = {
        full_name: 'Updated Name',
        job_title: 'Tech Lead',
      };
      const updatedRawUser = {
        ...mockRawUser,
        fullName: 'Updated Name',
        jobTitle: 'Tech Lead',
      };

      prismaService.user.findFirst.mockResolvedValue(mockRawUser);
      prismaService.user.update.mockResolvedValue(updatedRawUser);

      const result = await repository.update('usr_1', updateData);

      expect(prismaService.user.findFirst).toHaveBeenCalledWith({
        where: { id: 'usr_1', deletedAt: null },
      });
      const expectedData = expect.objectContaining({
        fullName: 'Updated Name',
        jobTitle: 'Tech Lead',
      }) as unknown as Prisma.UserUpdateInput;

      expect(prismaService.user.update).toHaveBeenCalledWith({
        where: { id: 'usr_1' },
        data: expectedData,
      });
      expect(result?.full_name).toBe('Updated Name');
    });

    it('should return null if user to update does not exist or is deleted', async () => {
      prismaService.user.findFirst.mockResolvedValue(null);

      const result = await repository.update('non_existent', {
        full_name: 'New Name',
      });

      expect(result).toBeNull();
      expect(prismaService.user.update).not.toHaveBeenCalled();
    });
  });

  describe('removeTeamFromUsers', () => {
    it('should complete without error', async () => {
      await expect(
        repository.removeTeamFromUsers('team_1'),
      ).resolves.not.toThrow();
    });
  });

  describe('deleteById', () => {
    it('should perform soft delete by setting deletedAt to current Date and return true', async () => {
      prismaService.user.update.mockResolvedValue({
        ...mockRawUser,
        deletedAt: new Date(),
      });

      const result = await repository.deleteById('usr_1');

      const expectedData = {
        deletedAt: expect.any(Date) as unknown as Date,
      };

      expect(prismaService.user.update).toHaveBeenCalledWith({
        where: { id: 'usr_1' },
        data: expectedData,
      });
      expect(result).toBe(true);
    });
  });
});
