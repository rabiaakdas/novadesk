import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api, date, type HistoryPage, type HistoryFilterOptions } from './api';
import { ErrorState, Loading } from './main';
import { formatHistoryEntry, historyActionLabel, historyFieldLabel } from './history';
import { applyHistoryFilters, emptyHistoryFilters, historyOptionsQuery, historyPagination, historyQuery, type HistoryFilters } from './historyFilters';

export function TicketHistoryPanel({ ticketId }: { ticketId: string }) {
  const [draft, setDraft] = useState({ ...emptyHistoryFilters });
  const [applied, setApplied] = useState(() => applyHistoryFilters(emptyHistoryFilters));
  const [validation, setValidation] = useState('');
  const listQuery = historyQuery(ticketId, applied); const optionsQuery = historyOptionsQuery(ticketId);
  const result = useQuery({ queryKey: listQuery.queryKey, queryFn: () => api<HistoryPage>(listQuery.path) });
  const options = useQuery({ queryKey: optionsQuery.queryKey, queryFn: () => api<HistoryFilterOptions>(optionsQuery.path) });
  const paging = historyPagination(applied.page, result.data?.totalCount ?? 0);
  if (result.isSuccess && !result.isFetching && paging.outOfRange) setApplied({ ...applied, page: paging.pages });
  const filtered = Object.values(applied.filters).some(Boolean);
  function change(key: keyof HistoryFilters, value: string) { setDraft({ ...draft, [key]: value }); setValidation(''); }
  function apply() {
    try { setApplied(applyHistoryFilters(draft)); setValidation(''); }
    catch (error) { setValidation(error instanceof Error ? error.message : 'Tarihleri kontrol edin.'); }
  }
  function clear() { setDraft({ ...emptyHistoryFilters }); setApplied(applyHistoryFilters(emptyHistoryFilters)); setValidation(''); }
  return <section className="panel form-panel" aria-label="İşlem geçmişi">
    <h2>İşlem geçmişi</h2>
    <form onSubmit={e => { e.preventDefault(); apply(); }}>
      <div className="history-filters">
        <label>İşlem türü<select value={draft.action} disabled={!options.data} onChange={e => change('action', e.target.value)}><option value="">Tüm işlemler</option>{options.data?.actions.map(value => <option key={value} value={value}>{historyActionLabel(value)}</option>)}</select></label>
        <label>Değiştirilen alan<select value={draft.field} disabled={!options.data} onChange={e => change('field', e.target.value)}><option value="">Tüm alanlar</option>{options.data?.fields.map(value => <option key={value} value={value}>{historyFieldLabel(value)}</option>)}</select></label>
        <label>İşlemi gerçekleştiren<select value={draft.actorId} disabled={!options.data} onChange={e => change('actorId', e.target.value)}><option value="">Tüm işlem sahipleri</option>{options.data?.actors.map(actor => <option key={actor.id} value={actor.id}>{actor.displayName}</option>)}</select></label>
        <label>Başlangıç tarihi<input type="date" min="0001-01-01" max="9998-12-31" value={draft.from} onChange={e => change('from', e.target.value)}/></label>
        <label>Bitiş tarihi (dahil)<input type="date" min="0001-01-01" max="9998-12-31" value={draft.to} onChange={e => change('to', e.target.value)}/></label>
      </div>
      <p className="muted">Tarihler cihazınızın yerel saat dilimine göre değerlendirilir. Seçimleri uygulamak için Filtrele düğmesine basın.</p>
      {validation && <p className="error" role="alert">{validation}</p>}
      <div className="form-actions"><button type="button" onClick={clear}>Filtreleri Temizle</button><button className="primary">Filtrele</button></div>
    </form>
    {options.isPending && <p role="status">Filtre seçenekleri yükleniyor…</p>}
    {options.error && <div><p>Filtre seçenekleri yüklenemedi.</p><ErrorState error={options.error}/><button disabled={options.isFetching} onClick={() => { void options.refetch(); }}>Seçenekleri tekrar yükle</button></div>}
    {result.isPending ? <Loading/> : result.error ? <><ErrorState error={result.error}/><button disabled={result.isFetching} onClick={() => { void result.refetch(); }}>Geçmişi tekrar yükle</button></> : <>
      {result.isFetching && <p role="status">İşlem geçmişi yenileniyor…</p>}
      {paging.outOfRange ? <p role="status">Kayıt sayısı değişti; bu sayfa artık mevcut değil. <button onClick={() => setApplied({ ...applied, page: 1 })}>İlk sayfaya dön</button></p> : <>
        <ol className="timeline" aria-busy={result.isFetching}>{result.data.items.map(h => { const display = formatHistoryEntry(h); return <li key={h.id}>
          <strong>{display.title}</strong>
          {h.field && <span>Alan: {historyFieldLabel(h.field)}</span>}
          {display.change && <dl className="history-change"><div><dt>Önceki değer</dt><dd>{display.change.previous}</dd></div><div><dt>Yeni değer</dt><dd>{display.change.next}</dd></div></dl>}
          <span>{h.actor} · <time dateTime={h.createdAt}>{date(h.createdAt)}</time></span>
        </li>; })}</ol>
        {result.data.items.length === 0 && <p className="muted" role="status">{filtered ? 'Seçilen filtrelere uygun işlem bulunamadı.' : 'Bu talep için henüz işlem geçmişi bulunmuyor.'}</p>}
      </>}
      <div className="history-pagination"><span aria-live="polite">Toplam {result.data.totalCount} kayıt · Sayfa {applied.page} / {paging.pages}</span><div><button disabled={!paging.previous || result.isFetching} onClick={() => setApplied({ ...applied, page: applied.page - 1 })}>Önceki</button><button disabled={!paging.next || result.isFetching} onClick={() => setApplied({ ...applied, page: applied.page + 1 })}>Sonraki</button></div></div>
    </>}
  </section>;
}
