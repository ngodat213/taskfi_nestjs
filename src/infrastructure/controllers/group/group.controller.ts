import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Inject,
  Req,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiProperty,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { CreateGroupUseCase } from '@/usecases/group/create-group/create-group.usecase';
import { UpdateGroupUseCase } from '@/usecases/group/update-group/update-group.usecase';
import { DeleteGroupUseCase } from '@/usecases/group/delete-group/delete-group.usecase';
import { GetGroupsUseCase } from '@/usecases/group/get-groups/get-groups.usecase';
import { GetGroupUseCase } from '@/usecases/group/get-group/get-group.usecase';
import { IsString, IsOptional, IsNotEmpty } from 'class-validator';
import { RequestWithUser } from '@/infrastructure/common/interfaces/request-with-user.interface';
import { Group } from '@/domain/model/group';

export class CreateGroupDto {
  @ApiProperty({ example: 'My Group', description: 'Name of the group' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    example: 'Description for group',
    description: 'Group description',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;
}

export class UpdateGroupDto {
  @ApiProperty({
    example: 'Updated Group',
    description: 'Name of the group',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    example: 'Updated description',
    description: 'Group description',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;
}

@ApiTags('Groups')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('workspaces/:workspaceId/groups')
export class GroupController {
  constructor(
    @Inject(UsecasesProxyModule.CREATE_GROUP_PROXY)
    private readonly createGroupUseCase: CreateGroupUseCase,
    @Inject(UsecasesProxyModule.UPDATE_GROUP_PROXY)
    private readonly updateGroupUseCase: UpdateGroupUseCase,
    @Inject(UsecasesProxyModule.DELETE_GROUP_PROXY)
    private readonly deleteGroupUseCase: DeleteGroupUseCase,
    @Inject(UsecasesProxyModule.GET_GROUPS_PROXY)
    private readonly getGroupsUseCase: GetGroupsUseCase,
    @Inject(UsecasesProxyModule.GET_GROUP_PROXY)
    private readonly getGroupUseCase: GetGroupUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new group in a workspace' })
  @ApiResponse({ status: 201, description: 'Group created' })
  async createGroup(
    @Param('workspaceId') workspaceId: string,
    @Body() body: CreateGroupDto,
    @Req() _req: RequestWithUser,
  ): Promise<Group> {
    // Ideally we should validate user's permission in workspace
    return this.createGroupUseCase.execute(
      workspaceId,
      body.name,
      body.description,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get all groups in a workspace' })
  async getGroups(
    @Param('workspaceId') workspaceId: string,
    @Query('search') search?: string,
    @Req() _req?: RequestWithUser,
  ): Promise<Group[]> {
    return this.getGroupsUseCase.execute(workspaceId, search);
  }

  @Get(':groupId')
  @ApiOperation({ summary: 'Get group details' })
  async getGroup(
    @Param('workspaceId') workspaceId: string,
    @Param('groupId') groupId: string,
  ): Promise<Group | null> {
    return this.getGroupUseCase.execute(groupId);
  }

  @Put(':groupId')
  @ApiOperation({ summary: 'Update a group' })
  async updateGroup(
    @Param('workspaceId') workspaceId: string,
    @Param('groupId') groupId: string,
    @Body() body: UpdateGroupDto,
  ): Promise<Group> {
    return this.updateGroupUseCase.execute(
      groupId,
      body.name,
      body.description,
    );
  }

  @Delete(':groupId')
  @ApiOperation({ summary: 'Delete a group' })
  async deleteGroup(
    @Param('workspaceId') workspaceId: string,
    @Param('groupId') groupId: string,
  ): Promise<{ success: boolean }> {
    await this.deleteGroupUseCase.execute(groupId);
    return { success: true };
  }
}
