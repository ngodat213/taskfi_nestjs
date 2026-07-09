import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { IIssueRepository } from '@/domain/repositories/issueRepository.interface';
import { IWorkspaceConfigRepository } from '@/domain/repositories/workspaceConfigRepository.interface';
import { IProjectRepository } from '@/domain/repositories/projectRepository.interface';
import { Issue } from '@/domain/model/issue';

export interface CreateIssueData {
  summary: string;
  type: string;
  status: string;
  description?: string;
  assigneeId?: string;
  priority?: string;
  parentId?: string;
  sprintId?: string;
  storyPoints?: number;
  originalEstimateSeconds?: number;
  remainingEstimateSeconds?: number;
  dueDate?: Date;
  links?: unknown[];
  attachments?: unknown[];
}

@Injectable()
export class CreateIssueUseCase {
  constructor(
    private readonly issueRepository: IIssueRepository,
    private readonly workspaceConfigRepository: IWorkspaceConfigRepository,
    private readonly projectRepository: IProjectRepository,
  ) {}

  async execute(
    userId: string,
    projectId: string,
    data: CreateIssueData,
  ): Promise<Issue> {
    const project = await this.projectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundException('project.error.NOT_FOUND');
    }

    const config = await this.workspaceConfigRepository.findByWorkspaceId(
      project.workspaceId,
    );
    if (!config) {
      throw new BadRequestException('Workspace config not found');
    }

    // Validate type
    const isValidType =
      config.issueTypes?.some((t) => t.name === data.type) ?? false;
    if (!isValidType) {
      throw new BadRequestException(
        `Issue type '${data.type}' is not configured for this workspace`,
      );
    }

    // Validate status
    const isValidStatus =
      config.statuses?.some((s) => s.name === data.status) ?? false;
    if (!isValidStatus) {
      throw new BadRequestException(
        `Status '${data.status}' is not configured for this workspace`,
      );
    }

    const issueCount =
      await this.projectRepository.incrementIssueCount(projectId);

    const issue = new Issue();
    issue.projectId = projectId;
    issue.reporterId = userId;
    issue.issueKey = `${project.key}-${issueCount}`;
    issue.summary = data.summary;
    issue.type = data.type;
    issue.status = data.status;
    Object.assign(issue, data);

    return this.issueRepository.create(issue);
  }
}
