import { SystemConfig } from '@/domain/model/system-config';
import { ISystemConfigRepository } from '@/domain/repositories/systemConfigRepository.interface';

export class GetSystemConfigUseCase {
  constructor(
    private readonly systemConfigRepository: ISystemConfigRepository,
  ) {}

  async execute(key: string): Promise<SystemConfig | null> {
    let config = await this.systemConfigRepository.findByKey(key);

    if (!config && key === 'WORKSPACE_DEFAULTS') {
      config = new SystemConfig();
      config.key = key;
      config.value = {
        statuses: [
          { name: 'To Do', category: 'TODO', color: '#6B7280' },
          { name: 'In Progress', category: 'IN_PROGRESS', color: '#3B82F6' },
          { name: 'In Review', category: 'IN_PROGRESS', color: '#8B5CF6' },
          { name: 'Done', category: 'DONE', color: '#10B981' },
        ],
        issueTypes: [
          { name: 'Task', icon: 'mdi-check-circle' },
          { name: 'Bug', icon: 'mdi-bug' },
          { name: 'Story', icon: 'mdi-book' },
          { name: 'Subtask', icon: 'mdi-file-tree' },
        ],
      };
      config.description = 'System fallback workspace default config';
    }

    return config;
  }
}
