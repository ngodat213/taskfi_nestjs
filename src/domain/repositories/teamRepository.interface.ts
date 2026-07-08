import { Team } from '@/domain/model/team';

export interface ITeamRepository {
  insert(team: Team): Promise<Team>;
  findById(id: string): Promise<Team | null>;
  findByWorkspaceId(workspaceId: string): Promise<Team[]>;
  update(team: Team): Promise<Team>;
  deleteById(id: string): Promise<boolean>;
}
