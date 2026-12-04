import { priorityLabels, statusLabels, type Priority, type Status } from './api.ts';

type HistoryInput = { action?: unknown; detail?: unknown; field?: unknown; oldValue?: unknown; newValue?: unknown };
type HistoryDisplay = { title: string; change?: { previous: string; next: string } };

function isStatus(value: unknown): value is Status {
  return typeof value === 'string' && Object.hasOwn(statusLabels, value);
}
function isPriority(value: unknown): value is Priority {
  return typeof value === 'string' && Object.hasOwn(priorityLabels, value);
}
function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function formatHistoryDetail({ action, detail }: HistoryInput): string {
  if (typeof detail !== 'string') return 'İşlem ayrıntısı mevcut değil.';
  if (action !== 'StatusChanged') return detail;
  const statuses = detail.split(' → ');
  if (statuses.length !== 2) return detail;
  const [previous, next] = statuses;
  if (!isStatus(previous) || !isStatus(next)) return detail;
  return `${statusLabels[previous]} → ${statusLabels[next]}`;
}

export function formatHistoryEntry(entry: HistoryInput): HistoryDisplay {
  const { action, field, oldValue, newValue } = entry;
  const fallback = { title: formatHistoryDetail(entry) };
  if (action === 'Edited') {
    if (field === 'Description') return { title: 'Açıklama güncellendi.' };
    if ((field === 'Title' || field === 'Category') && isText(oldValue) && isText(newValue)) {
      return { title: field === 'Title' ? 'Başlık değiştirildi' : 'Kategori değiştirildi', change: { previous: oldValue, next: newValue } };
    }
    if (field === 'Priority' && isPriority(oldValue) && isPriority(newValue)) {
      return { title: 'Öncelik değiştirildi', change: { previous: priorityLabels[oldValue], next: priorityLabels[newValue] } };
    }
  }
  if (action === 'StatusChanged' && field === 'Status' && isStatus(oldValue) && isStatus(newValue)) {
    return { title: 'Durum değiştirildi', change: { previous: statusLabels[oldValue], next: statusLabels[newValue] } };
  }
  if (action === 'Assigned' && field === 'Assignment' && (oldValue === null || isText(oldValue)) && (newValue === null || isText(newValue))) {
    return { title: 'Atama değiştirildi', change: { previous: oldValue ?? 'Atanmamış', next: newValue ?? 'Atanmamış' } };
  }
  if (field === 'Tag' && action === 'TagAdded' && oldValue === null && isText(newValue)) {
    return { title: 'Etiket eklendi.', change: { previous: 'Yok', next: newValue } };
  }
  if (field === 'Tag' && action === 'TagRemoved' && isText(oldValue) && newValue === null) {
    return { title: 'Etiket kaldırıldı.', change: { previous: oldValue, next: 'Yok' } };
  }
  return fallback;
}

const historyActionLabels: Record<string, string> = { Created: 'Talep oluşturuldu', Edited: 'Talep düzenlendi', StatusChanged: 'Durum değiştirildi', Assigned: 'Atama değiştirildi', Commented: 'Yorum eklendi', TagAdded: 'Etiket eklendi', TagRemoved: 'Etiket kaldırıldı' };
const historyFieldLabels: Record<string, string> = { Title: 'Başlık', Priority: 'Öncelik', Category: 'Kategori', Description: 'Açıklama', Status: 'Durum', Assignment: 'Atama', Tag: 'Etiket' };
export const historyActionLabel = (value: string) => Object.hasOwn(historyActionLabels, value) ? historyActionLabels[value] : value;
export const historyFieldLabel = (value: string) => Object.hasOwn(historyFieldLabels, value) ? historyFieldLabels[value] : value;
