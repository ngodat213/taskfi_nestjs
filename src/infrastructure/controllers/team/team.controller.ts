import {
  Body,
  Controller,
  Delete,
  Inject,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import {
  RequirePermissions,
  ResourceScope,
} from '@/infrastructure/common/decorators/permissions.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { FcmErrorResponseDto } from '@/infrastructure/controllers/auth/dto/response/error/fcm-error-response.dto';
import { StatusResponseDto } from '@/infrastructure/controllers/auth/dto/response/status-response.dto';
import { WrappedStatusResponseDto } from '@/infrastructure/controllers/auth/dto/response/wrapped-status-response.dto';
import { AssignUserDto } from '@/infrastructure/controllers/team/dto/request/assign-user.dto';
import { CreateTeamDto } from '@/infrastructure/controllers/team/dto/request/create-team.dto';
import { TeamResponseDto } from '@/infrastructure/controllers/team/dto/response/team-response.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';
import { AssignUserToTeamUseCase } from '@/usecases/team/assign-user-to-team/assign-user-to-team.usecase';
import { CreateTeamUseCase } from '@/usecases/team/create-team/create-team.usecase';
import { DeleteTeamUseCase } from '@/usecases/team/delete-team/delete-team.usecase';

@ApiTags('Team')
@Controller('teams')
@UseGuards(JwtAuthGuard)
export class TeamController {
  constructor(
    @Inject(UsecasesProxyModule.CREATE_TEAM_PROXY)
    private readonly createTeamUseCase: CreateTeamUseCase,
    @Inject(UsecasesProxyModule.ASSIGN_USER_TO_TEAM_PROXY)
    private readonly assignUserToTeamUseCase: AssignUserToTeamUseCase,
    @Inject(UsecasesProxyModule.DELETE_TEAM_PROXY)
    private readonly deleteTeamUseCase: DeleteTeamUseCase,
  ) {}

  // ===========================================================================
  // [POST] /teams
  // Creates a new team within a workspace.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Create a new team',
    responseType: TeamResponseDto,
    responseDesc: 'Team created successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post()
  @RequirePermissions({
    scope: ResourceScope.WORKSPACE,
    paramKey: 'workspaceId',
    permissions: ['team:create'],
  })
  async createTeam(@Body() dto: CreateTeamDto): Promise<TeamResponseDto> {
    const team = await this.createTeamUseCase.execute(
      dto.workspaceId,
      dto.name,
      dto.description,
    );
    return {
      id: team.id,
      workspaceId: team.workspaceId,
      name: team.name,
      description: team.description,
      leadId: team.leadId,
      createdAt: team.createdAt,
      updatedAt: team.updatedAt,
    };
  }

  // ===========================================================================
  // [POST] /teams/:id/assign
  // Assigns a user to a specific team.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Assign a user to a team',
    responseType: WrappedStatusResponseDto,
    responseDesc: 'User assigned to team successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post(':id/assign')
  async assignUser(
    @Param('id') teamId: string,
    @Body() dto: AssignUserDto,
  ): Promise<StatusResponseDto> {
    await this.assignUserToTeamUseCase.execute(teamId, dto.userId);
    return { status: 'success' };
  }

  // ===========================================================================
  // [DELETE] /teams/:id
  // Deletes a specific team.
  // ===========================================================================
  @AuthEndpoint({
    summary: 'Delete a team',
    responseType: WrappedStatusResponseDto,
    responseDesc: 'Team deleted successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Delete(':id')
  async deleteTeam(@Param('id') teamId: string): Promise<StatusResponseDto> {
    await this.deleteTeamUseCase.execute(teamId);
    return { status: 'success' };
  }
}
