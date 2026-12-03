import type { QueryClient } from '@tanstack/react-query';
import type { Role, Status } from './api.ts';

export const tagQueryKey = ['tags'] as const;
export const maxTicketTags = 20;
export const canManageTags = (role: Role | undefined) => role === 'Admin';
export const canUseTags = (role: Role | undefined) => role === 'Admin' || role === 'SupportAgent';
export const canEditTicketTags = (role: Role | undefined, status: Status) => canUseTags(role) && status !== 'Closed';
export const validTagName = (name: string) => name.length <= 64 && name.trim().length > 0 && ![...name.trim()].some(c => c.charCodeAt(0) < 32 || (c.charCodeAt(0) >= 127 && c.charCodeAt(0) <= 159));

export function selectTag(ids: readonly string[], id: string, selected: boolean): string[] {
  const unique = [...new Set(ids)];
  if (!selected) return unique.filter(value => value !== id);
  return unique.includes(id) || unique.length >= maxTicketTags ? unique : [...unique, id];
}
export function tagsChanged(previous: readonly string[], next: readonly string[]): boolean {
  const a = new Set(previous), b = new Set(next);
  return a.size !== b.size || [...a].some(id => !b.has(id));
}
export async function invalidateTagViews(client: QueryClient, catalog = false) {
  await Promise.all([
    ...(catalog ? [client.invalidateQueries({ queryKey: tagQueryKey })] : []),
    client.invalidateQueries({ queryKey: ['ticket'] }),
    client.invalidateQueries({ queryKey: ['tickets'] }),
    client.invalidateQueries({ queryKey: ['dashboard'] }),
  ]);
}
