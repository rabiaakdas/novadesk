import { useSessionMutation } from './useSessionMutation';
import { useRef, useState, useSyncExternalStore } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { auth } from './api';
import { canWatch, invalidateWatch, isCurrentWatchScope, setWatching, watchQuery, watchScope, type WatchScope } from './watchlist';

export function TicketWatchButton({ ticketId }: { ticketId: string }) {
  const session = useSyncExternalStore(auth.subscribe, auth.get);
  if (!session || !canWatch(session.user.role)) return null;
  const scope = watchScope(session.user);
  return <WatchButton key={[scope.generation, session.user.tenantId, session.user.id, session.user.role, ticketId].join('/')} scope={scope} ticketId={ticketId}/>;
}
function WatchButton({ scope, ticketId }: { scope: WatchScope; ticketId: string }) {
  const client = useQueryClient(); const busy = useRef(false); const [message, setMessage] = useState('');
  const result = useQuery(watchQuery(scope, ticketId));
  const mutation = useSessionMutation({
    mutationFn: (watching: boolean, { check }) => setWatching(scope, ticketId, watching, check),
    onSuccess: () => { if (isCurrentWatchScope(scope)) setMessage('Takip tercihiniz kaydedildi.'); },
    // Also reconcile ambiguous network failures; never assume the write failed on the server.
    onSettled: async () => { await invalidateWatch(client, scope, ticketId); },
    cleanup: () => { busy.current = false; },
  });
  function submit() { if (busy.current || mutation.isPending || result.isFetching || !result.isSuccess || !isCurrentWatchScope(scope)) return; busy.current = true; setMessage(''); mutation.mutate(!result.data.isWatching); }
  return <div className="watch-control" aria-label="Kişisel takip">
    {result.isPending ? <span role="status">Takip durumu yükleniyor…</span> : result.error ? <><p className="error" role="alert">{result.error.message}</p><button disabled={result.isFetching} onClick={() => { void result.refetch(); }}>Takip durumunu tekrar yükle</button></> : <button disabled={mutation.isPending || result.isFetching} aria-pressed={result.data.isWatching} onClick={submit}>{result.data.isWatching ? <BookmarkCheck size={18}/> : <Bookmark size={18}/>} {mutation.isPending ? 'Kaydediliyor…' : result.data.isWatching ? 'Takibi bırak' : 'Takip et'}</button>}
    {mutation.error && <p className="error" role="alert">{mutation.error.message} Takip durumu sunucudan yeniden kontrol ediliyor.</p>}
    {message && <small role="status">{message}</small>}
  </div>;
}
