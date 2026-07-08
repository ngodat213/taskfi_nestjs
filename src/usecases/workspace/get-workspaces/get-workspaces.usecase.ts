import { Workspace } from '@/domain/model/workspace';
import { IWorkspaceRepository } from '@/domain/repositories/workspaceRepository.interface';

export class GetWorkspacesUseCase {
  constructor(private readonly workspaceRepository: IWorkspaceRepository) {}

  async execute(): Promise<Workspace[]> {
    return await this.workspaceRepository.findAll();
  }
}
