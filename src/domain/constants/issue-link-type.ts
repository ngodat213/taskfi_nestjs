export const INVERSE_LINK_TYPES: Record<string, string> = {
  blocks: 'is_blocked_by',
  is_blocked_by: 'blocks',
  relates_to: 'relates_to',
  duplicates: 'is_duplicated_by',
  is_duplicated_by: 'duplicates',
  clones: 'is_cloned_by',
  is_cloned_by: 'clones',
  causes: 'is_caused_by',
  is_caused_by: 'causes',
};

export function getInverseLinkType(type: string): string {
  const normalized = type.toLowerCase().trim().replace(/\s+/g, '_');
  return INVERSE_LINK_TYPES[normalized] || 'relates_to';
}
