import {
  Body,
  Controller,
  Inject,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthEndpoint } from '@/infrastructure/common/decorators/auth-swagger.decorator';
import { JwtAuthGuard } from '@/infrastructure/common/guards/jwtAuth.guard';
import { CreateTeamUseCase } from '@/usecases/team/create-team/create-team.usecase';
import { AssignUserToTeamUseCase } from '@/usecases/team/assign-user-to-team/assign-user-to-team.usecase';
import {
  AssignUserDto,
  CreateTeamDto,
  TeamResponseDto,
} from '@/infrastructure/controllers/team/dto/team.dto';
import {
  StatusResponseDto,
  WrappedStatusResponseDto,
  FcmErrorResponseDto,
} from '@/infrastructure/controllers/auth/dto/auth-response.dto';
import { UsecasesProxyModule } from '@/infrastructure/usecases-proxy/usecases-proxy.module';

@ApiTags('Team')
@Controller('teams')
@UseGuards(JwtAuthGuard)
export class TeamController {
  constructor(
    @Inject(UsecasesProxyModule.CREATE_TEAM_PROXY)
    private readonly createTeamUseCase: CreateTeamUseCase,
    @Inject(UsecasesProxyModule.ASSIGN_USER_TO_TEAM_PROXY)
    private readonly assignUserToTeamUseCase: AssignUserToTeamUseCase,
  ) {}

  @AuthEndpoint({
    summary: 'Create a new team',
    responseType: TeamResponseDto,
    responseDesc: 'Team created successfully',
    badRequestType: FcmErrorResponseDto,
    isProtected: true,
  })
  @Post()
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
}
