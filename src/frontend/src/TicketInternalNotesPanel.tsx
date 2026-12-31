import { useSessionMutation } from './useSessionMutation';
import { useRef, useState, useSyncExternalStore } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { auth, date, type Ticket, type User } from './api';
import { canReadInternalNotes, createInternalNote, internalNoteScope, internalNotesQuery, invalidateInternalNotes, validInternalNote } from './internalNotes';
import { ErrorState, Loading } from './main';

export function TicketInternalNotesPanel({ ticket }: { ticket: Ticket }) {
  const session = useSyncExternalStore(auth.subscribe, auth.get);
  if (!session || !canReadInternalNotes(session.user)) return null;
  return <InternalNotes key={[auth.scope().generation, ...internalNoteScope(session.user), ticket.id].join('/')} user={session.user} ticket={ticket}/>;
}
function InternalNotes({ user, ticket }: { user: User; ticket: Ticket }) {
  const client = useQueryClient(); const busy = useRef(false);
  const [page, setPage] = useState(1); const [body, setBody] = useState(''); const [done, setDone] = useState(false);
  const result = useQuery(internalNotesQuery(user, ticket.id, page));
  const mutation = useSessionMutation({
    mutationFn: (text: string, { check }) => createInternalNote(user, ticket.id, text, check),
    onSuccess: async () => { setBody(''); setPage(1); setDone(true); await invalidateInternalNotes(client, user, ticket.id); },
    cleanup: () => { busy.current = false; },
  });
  const pages = Math.max(1, Math.ceil((result.data?.total ?? 0) / 20));
  if (result.isSuccess && !result.isFetching && page > pages) setPage(pages);
  function submit() {
    if (busy.current || ticket.status === 'Closed' || !validInternalNote(body)) return;
    busy.current = true; setDone(false); mutation.mutate(body);
  }
  return <section className="panel form-panel internal-notes" aria-label="Özel Notlar">
    <h2>Özel Notlar</h2><p className="muted">Bu notlar yalnızca destek ekibi ve yöneticiler tarafından görülebilir. Müşterilerle paylaşılmaz.</p>
    {result.isPending ? <Loading/> : result.error ? <><ErrorState error={result.error}/><button disabled={result.isFetching} onClick={() => { void result.refetch(); }}>Notları tekrar yükle</button></> : <>
      {result.isFetching && <p role="status">Özel notlar yenileniyor…</p>}
      {page > pages ? <p>Bu sayfa artık mevcut değil. <button onClick={() => setPage(1)}>İlk sayfaya dön</button></p> : result.data.items.length === 0 ? <p role="status">Henüz özel not eklenmedi.</p> : <ul className="internal-note-list" aria-busy={result.isFetching}>{result.data.items.map(note => <li key={note.id}><strong>{note.author}</strong><time dateTime={note.createdAt}>{date(note.createdAt)}</time><p className="preserve">{note.body}</p></li>)}</ul>}
      <div className="history-pagination"><span aria-live="polite">Toplam {result.data.total} not · Sayfa {page} / {pages}</span><div><button disabled={page <= 1 || result.isFetching} onClick={() => setPage(page - 1)}>Önceki</button><button disabled={page >= pages || result.isFetching} onClick={() => setPage(page + 1)}>Sonraki</button></div></div>
    </>}
    {done && <p className="success" role="status">Özel not eklendi.</p>}
    {mutation.error && <ErrorState error={mutation.error}/>}
    {ticket.status === 'Closed' ? <p className="muted">Kapalı taleplere yeni özel not eklenemez.</p> : <form onSubmit={e => { e.preventDefault(); submit(); }}>
      <label>Özel not<textarea rows={4} maxLength={4000} required value={body} disabled={mutation.isPending} aria-describedby="internal-note-count" onChange={e => { setBody(e.target.value); setDone(false); }}/></label>
      <small id="internal-note-count">{body.length} / 4000 karakter</small>
      <div className="form-actions"><button className="primary" disabled={mutation.isPending || !validInternalNote(body)}>{mutation.isPending ? 'Kaydediliyor…' : 'Özel not ekle'}</button></div>
    </form>}
  </section>;
}
