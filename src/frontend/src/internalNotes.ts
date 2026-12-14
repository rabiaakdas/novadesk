import { api, auth, type InternalNote, type InternalNotePage, type User } from './api.ts';
import type { QueryClient } from '@tanstack/react-query';

export const internalNotePageSize = 20;
export const canReadInternalNotes = (user: User | undefined) => user?.role === 'Admin' || user?.role === 'SupportAgent';
export const validInternalNote = (body: string) => body.length <= 4000 && body.trim().length > 0;
export const internalNoteScope = (user: User) => [user.tenantId, user.id, user.role];
export const internalNoteKey = (user: User, ticketId: string) => ['internal-notes', ...internalNoteScope(user), ticketId];
const validId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
function requireAccess(user: User, ticketId: string) {
  const current = auth.get()?.user;
  if (!canReadInternalNotes(current) || !validId(ticketId) || !current || internalNoteScope(current).join('/') !== internalNoteScope(user).join('/')) throw new Error('Özel notlara erişim yetkiniz yok.');
}
export function internalNotesQuery(user: User, ticketId: string, page: number) {
  return {
    queryKey: [...internalNoteKey(user, ticketId), page, internalNotePageSize],
    enabled: canReadInternalNotes(user) && validId(ticketId),
    queryFn: () => { requireAccess(user, ticketId); return api<InternalNotePage>(`/tickets/${ticketId}/internal-notes?${new URLSearchParams({ page: String(page), pageSize: String(internalNotePageSize) })}`); },
  };
}
export async function createInternalNote(user: User, ticketId: string, body: string, guard?: () => void) {
  requireAccess(user, ticketId);
  if (!validInternalNote(body)) throw new Error('Not 1–4000 karakter içermeli ve yalnızca boşluklardan oluşmamalıdır.');
  return api<InternalNote>(`/tickets/${ticketId}/internal-notes`, 'POST', { body: body.trim() }, true, guard);
}
export const invalidateInternalNotes = (client: QueryClient, user: User, ticketId: string) => client.invalidateQueries({ queryKey: internalNoteKey(user, ticketId) });
