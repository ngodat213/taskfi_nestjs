import { ProjectMember } from '@/domain/model/project-member';

export interface IProjectMemberRepository {
  insert(member: ProjectMember): Promise<ProjectMember>;
  findById(id: string): Promise<ProjectMember | null>;
  findByProjectAndUser(
    projectId: string,
    userId: string,
  ): Promise<ProjectMember | null>;
  findByProjectId(projectId: string): Promise<ProjectMember[]>;
  findByUser(userId: string): Promise<ProjectMember[]>;
  updateRole(memberId: string, newRoleId: string): Promise<ProjectMember>;
  deleteById(id: string): Promise<boolean>;
  deleteByProjectId(projectId: string): Promise<boolean>;
}
