import { IException } from '@/domain/exceptions/exceptions.interface';
import { WorkspaceConfig } from '@/domain/model/workspace-config';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { UpdateWorkspaceConfigDto } from '@/infrastructure/controllers/workspace-config/dto/request/update-workspace-config.dto';

export class UpdateWorkspaceConfigUseCase {
  constructor(
    private readonly workspaceConfigRepository: IWorkspaceConfigRepository,
    _exceptionsService: IException,
  ) {}

  async execute(
    userId: string,
    workspaceId: string,
    data: UpdateWorkspaceConfigDto,
  ): Promise<WorkspaceConfig> {
    const configData: Partial<WorkspaceConfig> = {};
    if (data.statuses !== undefined) {
      configData.statuses = data.statuses.map((item, index) => ({
        ...item,
        no: item.no !== undefined && item.no !== null ? item.no : index + 1,
      }));
    }
    if (data.issueTypes !== undefined) {
      configData.issueTypes = data.issueTypes.map((item, index) => ({
        ...item,
        no: item.no !== undefined && item.no !== null ? item.no : index + 1,
      }));
    }
    if (data.priorities !== undefined) {
      configData.priorities = data.priorities.map((item, index) => ({
        ...item,
        no: item.no !== undefined && item.no !== null ? item.no : index + 1,
      }));
    }
    if (data.linkTypes !== undefined) {
      configData.linkTypes = data.linkTypes;
    }

    return await this.workspaceConfigRepository.createOrUpdate(
      workspaceId,
      configData,
    );
  }
}
