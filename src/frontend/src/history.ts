import { statusLabels, type Status, type TicketDetail } from './api.ts';

function isStatus(value: string): value is Status {
  return Object.hasOwn(statusLabels, value);
}

export function formatHistoryDetail({ action, detail }: Pick<TicketDetail['history'][number], 'action' | 'detail'>): string {
  if (action !== 'StatusChanged') return detail;

  const statuses = detail.split(' → ');
  if (statuses.length !== 2) return detail;

  const [previous, next] = statuses;
  if (!isStatus(previous) || !isStatus(next)) return detail;

  return `${statusLabels[previous]} → ${statusLabels[next]}`;
}
