import { invalidateRemoteSession, subscribeSessionChanges, type SessionChange } from './api.ts';

type Notice = { version: 1; source: string; sequence: number; change: SessionChange };
type Channel = Pick<BroadcastChannel, 'postMessage' | 'close' | 'onmessage'>;
const channelName = 'novadesk-session-v1';
function isNotice(value: unknown): value is Notice {
  if (!value || typeof value !== 'object') return false;
  const message = value as Record<string, unknown>;
  return Object.keys(message).length === 4 && message.version === 1
    && typeof message.source === 'string' && /^[a-f0-9-]{36}$/.test(message.source)
    && Number.isSafeInteger(message.sequence) && Number(message.sequence) > 0
    && typeof message.change === 'string' && ['login', 'logout', 'session-changed'].includes(message.change);
}
// No persistent auth data, identity or credentials travel through this channel.
export function connectSessionBroadcast(
  create: (() => Channel) | undefined = typeof BroadcastChannel === 'undefined' ? undefined : () => new BroadcastChannel(channelName),
  receive: () => void = invalidateRemoteSession,
  subscribe: typeof subscribeSessionChanges = subscribeSessionChanges,
) {
  if (!create) return () => {};
  let channel: Channel;
  try { channel = create(); } catch { return () => {}; }
  let source: string;
  try { source = crypto.randomUUID(); } catch {
    // Optional cross-tab support must not interrupt authentication startup.
    try { channel.close(); } catch { /* Closing an unavailable channel is best effort. */ }
    return () => {};
  }
  const seen = new Map<string, number>();
  let sequence = 0;
  let closed = false;
  channel.onmessage = event => {
    if (closed || !isNotice(event.data)) return;
    const message = event.data;
    if (message.source === source || message.sequence <= (seen.get(message.source) ?? 0)) return;
    seen.set(message.source, message.sequence);
    receive();
  };
  const stop = subscribe(change => {
    if (closed) return;
    const notice: Notice = { version: 1, source, sequence: ++sequence, change };
    try { channel.postMessage(notice); } catch { /* Optional channel failure must not break local auth. */ }
  });
  return () => { closed = true; stop(); channel.onmessage = null; channel.close(); };
}
