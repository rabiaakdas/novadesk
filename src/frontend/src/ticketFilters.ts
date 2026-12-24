import { canUseTags } from './tags.ts';
import type { Role, Tag } from './api.ts';

export type TicketFilters = { search: string; status: string; priority: string; assignment: string; tagId?: string; categoryId?: string; page: number };

export function canFilterAssignment(role: Role | undefined): boolean {
  return role === 'Admin' || role === 'SupportAgent';
}

export function updateTicketFilters(filters: TicketFilters, change: Partial<Omit<TicketFilters, 'page'>>): TicketFilters {
  return { ...filters, ...change, page: 1 };
}

export function ticketListQuery(filters: TicketFilters, mine: boolean, role: Role | undefined) {
  const { search, status, priority, page } = filters;
  const assignment = canFilterAssignment(role) ? filters.assignment : '';
  const params = new URLSearchParams({ page: String(page), pageSize: '10', mine: String(mine) });
  if (search) params.set('search', search);
  if (status) params.set('status', status);
  if (priority) params.set('priority', priority);
  if (filters.categoryId) params.set('categoryId', filters.categoryId);
  if (canUseTags(role) && filters.tagId) params.set('tagId', filters.tagId);
  if (assignment === 'unassigned' || assignment === 'assignedToMe') params.set('assignment', assignment);
  else if (assignment) params.set('assignedToUserId', assignment);

  const query = params.toString();
  return { path: `/tickets?${query}`, queryKey: ['tickets', 'list', query] };
}

export function reconcileTagFilter(filters: TicketFilters, tags: Tag[] | undefined): TicketFilters {
  return tags && filters.tagId && !tags.some(tag => tag.id === filters.tagId)
    ? updateTicketFilters(filters, { tagId: '' }) : filters;
}
