import { api, auth, type Role, type User, type TicketPage } from './api.ts';
import { ticketListQuery, type TicketFilters } from './ticketFilters.ts';
import type { QueryClient } from '@tanstack/react-query';

export const canWatch = (role: Role | undefined) => role === 'Admin' || role === 'SupportAgent';
const identity = (user: User | undefined) => user ? [user.tenantId, user.id, user.role].join('/') : '';
let generation = 0;
let previousIdentity = identity(auth.get()?.user);
auth.subscribe(session => { const next = identity(session?.user); if (!session || next !== previousIdentity) generation++; previousIdentity = next; });
export type WatchScope = { user: User; generation: number };
export const watchScope = (user: User): WatchScope => ({ user, generation });
export const isCurrentWatchScope = (scope: WatchScope) => canWatch(auth.get()?.user.role) && generation === scope.generation && identity(auth.get()?.user) === identity(scope.user);
function requireScope(scope: WatchScope) { if (!isCurrentWatchScope(scope)) throw new Error('Oturum değişti. Takip bilgilerini yeniden yükleyin.'); }
const scopeKey = (scope: WatchScope) => [scope.user.tenantId, scope.user.id, scope.user.role];
export const watchKey = (scope: WatchScope, id: string) => ['ticket-watch', ...scopeKey(scope), id];
export const watchedListKey = (scope: WatchScope) => ['tickets', 'watched', ...scopeKey(scope)];
export function watchQuery(scope: WatchScope, id: string) {
  return { queryKey: watchKey(scope, id), queryFn: () => api<{ isWatching: boolean }>(`/tickets/${id}/watch`, 'GET', undefined, true, () => requireScope(scope)), enabled: canWatch(scope.user.role) && !!id };
}
export function watchedTicketsQuery(scope: WatchScope, filters: TicketFilters) {
  const base = ticketListQuery(filters, false, scope.user.role);
  const params = new URLSearchParams(base.path.split('?')[1]); params.set('watched', 'true');
  const path = `/tickets?${params}`;
  return { queryKey: [...watchedListKey(scope), params.toString()], queryFn: () => api<TicketPage>(path, 'GET', undefined, true, () => requireScope(scope)), enabled: canWatch(scope.user.role) };
}
export const setWatching = (scope: WatchScope, id: string, watching: boolean) => api<void>(`/tickets/${id}/watch`, watching ? 'PUT' : 'DELETE', undefined, true, () => requireScope(scope));
export async function invalidateWatch(client: QueryClient, scope: WatchScope, id: string) {
  if (!isCurrentWatchScope(scope)) return;
  await Promise.all([client.invalidateQueries({ queryKey: watchKey(scope, id) }), client.invalidateQueries({ queryKey: watchedListKey(scope) })]);
}
export const validWatchPage = (page: number, total: number) => Math.min(page, Math.max(1, Math.ceil(total / 10)));
