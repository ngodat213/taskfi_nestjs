export const ISSUE_HIERARCHY_LEVELS: Record<string, number> = {
  epic: 1,
  story: 2,
  task: 3,
  bug: 3,
  subtask: 4,
};

export function getValidParentTypes(childType: string): string[] {
  const childLevel = ISSUE_HIERARCHY_LEVELS[childType.toLowerCase()] || 99;
  return Object.keys(ISSUE_HIERARCHY_LEVELS).filter(
    (type) => ISSUE_HIERARCHY_LEVELS[type] < childLevel,
  );
}

export function isValidParent(childType: string, parentType: string): boolean {
  const childLevel = ISSUE_HIERARCHY_LEVELS[childType.toLowerCase()] || 99;
  const parentLevel = ISSUE_HIERARCHY_LEVELS[parentType.toLowerCase()] || 99;
  return parentLevel < childLevel;
}
