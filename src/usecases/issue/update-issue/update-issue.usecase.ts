import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { Issue } from '@/domain/model/issue';

@Injectable()
export class UpdateIssueUseCase {
  constructor(
    private readonly issueRepository: IIssueRepository,
    private readonly workspaceConfigRepository: IWorkspaceConfigRepository,
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(id: string, updateData: Partial<Issue>): Promise<Issue> {
    const existingIssue = await this.issueRepository.findById(id);
    if (!existingIssue) {
      throw new NotFoundException(`Issue with ID ${id} not found`);
    }

    if (updateData.type !== undefined || updateData.status !== undefined) {
      const project = await this.projectRepository.findById(
        existingIssue.projectId,
      );
      if (project) {
        const config = await this.workspaceConfigRepository.findByWorkspaceId(
          project.workspaceId,
        );
        if (config) {
          if (updateData.type !== undefined && config.issueTypes) {
            const isValidType = config.issueTypes.some(
              (t) => t.name === updateData.type,
            );
            if (!isValidType) {
              throw new BadRequestException(
                `Issue type '${updateData.type}' is not configured for this workspace`,
              );
            }
          }
          if (updateData.status !== undefined && config.statuses) {
            const isValidStatus = config.statuses.some(
              (s) => s.name === updateData.status,
            );
            if (!isValidStatus) {
              throw new BadRequestException(
                `Status '${updateData.status}' is not configured for this workspace`,
              );
            }
          }
        }
      }
    }

    const updated = await this.issueRepository.update(id, updateData);
    if (!updated) {
      throw new BadRequestException('Failed to update issue');
    }
    return updated;
  }
}
