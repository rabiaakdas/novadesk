import { useSessionMutation } from './useSessionMutation';
import { useRef, useState } from 'react';
import { useIsFetching, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, auth, type Tag, type Ticket } from './api';
import { ErrorState, Loading } from './main';
import { canEditTicketTags, canManageTags, invalidateTagViews, maxTicketTags, selectTag, tagQueryKey, tagsChanged, validTagName } from './tags';

export function TagChips({ tags = [] }: { tags?: Tag[] }) {
  return tags.length ? <ul className="tag-chips" aria-label="Talep etiketleri">{tags.map(tag => <li key={tag.id}>{tag.name}</li>)}</ul> : <span className="muted tag-empty">Etiket yok</span>;
}

export function TagManagement() {
  const qc = useQueryClient(); const busy = useRef(false);
  const [form, setForm] = useState<{ id?: string; name: string } | null>(null);
  const [message, setMessage] = useState('');
  const result = useQuery({ queryKey: tagQueryKey, queryFn: () => api<Tag[]>('/tags'), enabled: canManageTags(auth.get()?.user.role) });
  const mutation = useSessionMutation({
    mutationFn: ({ method, id, name }: { method: string; id?: string; name?: string }, { request }) => request(id ? `/tags/${id}` : '/tags', method, name === undefined ? undefined : { name: name.trim() }),
    onSuccess: async (_, variables) => { setForm(null); setMessage(variables.method === 'DELETE' ? 'Etiket silindi.' : 'Etiket kaydedildi.'); await invalidateTagViews(qc, true); },
    cleanup: () => { busy.current = false; },
  });
  function submit(method: string, id?: string, name?: string) {
    if (busy.current || (name !== undefined && !validTagName(name))) return;
    if (method === 'DELETE' && !window.confirm('Bu etiketi silmek istediğinize emin misiniz? Kullanımdaki etiketler silinemez.')) return;
    busy.current = true; setMessage(''); mutation.mutate({ method, id, name });
  }
  function openForm(tag?: Tag) { setForm(tag ? { ...tag } : { name: '' }); setMessage(''); mutation.reset(); }
  return <>
    <div className="page-header"><div><span className="eyebrow">DESTEK MERKEZİ</span><h1>Etiketler</h1><p className="muted">Firmanızın talep etiketlerini yönetin.</p></div><button className="primary" disabled={mutation.isPending} onClick={() => openForm()}>Etiket oluştur</button></div>
    {message && <p className="success" role="status">{message}</p>}
    {mutation.error && <ErrorState error={mutation.error}/>}
    {form && <section className="panel form-panel"><h2>{form.id ? 'Etiketi düzenle' : 'Yeni etiket'}</h2><form onSubmit={e => { e.preventDefault(); submit(form.id ? 'PUT' : 'POST', form.id, form.name); }}>
      <label>Etiket adı<input key={form.id ?? 'new'} autoFocus required maxLength={64} value={form.name} disabled={mutation.isPending} onChange={e => setForm({ ...form, name: e.target.value })}/><small>En fazla 64 karakter. Boş veya kontrol karakteri içeren ad kullanmayın.</small></label>
      <div className="form-actions"><button type="button" disabled={mutation.isPending} onClick={() => setForm(null)}>İptal</button><button className="primary" disabled={mutation.isPending || !validTagName(form.name)}>{mutation.isPending ? 'Kaydediliyor…' : 'Kaydet'}</button></div>
    </form></section>}
    <section className="panel form-panel">{result.isPending ? <Loading/> : result.error ? <><ErrorState error={result.error}/><button disabled={result.isFetching} onClick={() => { void result.refetch(); }}>Tekrar dene</button></> : result.data.length === 0 ? <p className="muted">Henüz etiket oluşturulmadı. Etiket oluştur düğmesiyle başlayabilirsiniz.</p> : <ul className="tag-management">{result.data.map(tag => <li key={tag.id}><strong>{tag.name}</strong><div><button disabled={mutation.isPending} aria-label={`${tag.name} etiketini düzenle`} onClick={() => openForm(tag)}>Düzenle</button><button disabled={mutation.isPending} aria-label={`${tag.name} etiketini sil`} onClick={() => submit('DELETE', tag.id)}>Sil</button></div></li>)}</ul>}</section>
  </>;
}

type TagDraft = { ids: string[]; initial: string[]; version: string };
export function TicketTagsPanel({ ticket, tags = [] }: { ticket: Ticket; tags?: Tag[] }) {
  const qc = useQueryClient(); const busy = useRef(false);
  const allowed = canEditTicketTags(auth.get()?.user.role, ticket.status);
  const catalog = useQuery({ queryKey: tagQueryKey, queryFn: () => api<Tag[]>('/tags'), enabled: allowed });
  const fetchingTicket = useIsFetching({ queryKey: ['ticket', ticket.id] }) > 0;
  const [draft, setDraft] = useState<TagDraft | null>(null);
  const [conflict, setConflict] = useState(false); const [done, setDone] = useState(false);
  const stale = conflict || (draft !== null && draft.version !== ticket.version);
  const unknownSelection = draft?.ids.some(id => !catalog.data?.some(tag => tag.id === id)) ?? false;
  const mutation = useSessionMutation({
    mutationFn: (value: TagDraft, { request }) => request<Ticket>(`/tickets/${ticket.id}/tags`, 'PUT', { tagIds: value.ids, version: value.version }),
    onSuccess: async () => { setDraft(null); setDone(true); setConflict(false); await invalidateTagViews(qc); },
    onError: async error => {
      if (error instanceof ApiError && error.status === 409) { setConflict(true); await invalidateTagViews(qc); }
      else await qc.invalidateQueries({ queryKey: tagQueryKey });
    },
    cleanup: () => { busy.current = false; },
  });
  function start() {
    const ids = tags.map(tag => tag.id);
    setDraft({ ids, initial: ids, version: ticket.version }); setConflict(false); setDone(false); mutation.reset();
  }
  function save() {
    if (!draft || !allowed || busy.current || stale || fetchingTicket || unknownSelection || !catalog.isSuccess || draft.ids.length > maxTicketTags || !tagsChanged(draft.initial, draft.ids)) return;
    busy.current = true; mutation.mutate(draft);
  }
  return <section className="panel form-panel">
    <div className="section-heading"><h2>Etiketler</h2>{allowed && !draft && <button disabled={mutation.isPending || fetchingTicket} onClick={start}>Etiketleri düzenle</button>}</div>
    <TagChips tags={tags}/>
    {done && <p className="success" role="status">Talep etiketleri kaydedildi.</p>}
    {allowed && draft && <form onSubmit={e => { e.preventDefault(); save(); }}>
      {stale && <div className="error" role="alert">Talep başka bir işlemde değişti. Seçimleriniz otomatik uygulanmadı. Güncel verileri kontrol edip yeniden seçim yapın.<button type="button" disabled={fetchingTicket || mutation.isPending} onClick={start}>Güncel seçimlerle yeniden başla</button></div>}
      {mutation.error && !(mutation.error instanceof ApiError && mutation.error.status === 409) && <ErrorState error={mutation.error}/>}
      {catalog.isPending ? <Loading/> : catalog.error ? <><ErrorState error={catalog.error}/><button type="button" disabled={catalog.isFetching} onClick={() => { void catalog.refetch(); }}>Etiketleri tekrar yükle</button></> : <>
        <fieldset className="tag-options" disabled={mutation.isPending || stale}><legend>Talep etiketlerini seçin ({draft.ids.length}/{maxTicketTags})</legend>
          {catalog.data.length === 0 && <p className="muted">Etiket kataloğu boş. Firma yöneticiniz etiket oluşturabilir.</p>}
          {catalog.data.map(tag => <label key={tag.id}><input type="checkbox" checked={draft.ids.includes(tag.id)} disabled={!draft.ids.includes(tag.id) && draft.ids.length >= maxTicketTags} onChange={e => setDraft({ ...draft, ids: selectTag(draft.ids, tag.id, e.target.checked) })}/><span>{tag.name}</span></label>)}
          {unknownSelection && <p role="alert">Seçimde artık katalogda bulunmayan etiket var. Kataloğu yenileyin veya tüm seçimleri temizleyin.</p>}
          <button type="button" disabled={draft.ids.length === 0} onClick={() => setDraft({ ...draft, ids: [] })}>Tüm seçimleri temizle</button>
        </fieldset>
        {draft.ids.length >= maxTicketTags && <p className="muted" role="status">En fazla 20 etiket seçebilirsiniz.</p>}
      </>}
      <div className="form-actions"><button type="button" disabled={mutation.isPending} onClick={() => { setDraft(null); setConflict(false); mutation.reset(); }}>İptal</button><button className="primary" disabled={mutation.isPending || stale || fetchingTicket || unknownSelection || !catalog.isSuccess || !tagsChanged(draft.initial, draft.ids)}>{mutation.isPending ? 'Kaydediliyor…' : 'Kaydet'}</button></div>
    </form>}
  </section>;
}
