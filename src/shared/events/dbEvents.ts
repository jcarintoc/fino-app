export type DbTopic =
  | 'transactions'
  | 'accounts'
  | 'categories'
  | 'templates'
  | 'recurring'
  | 'settings'
  | 'all';

type Listener = () => void;

const listeners = new Map<DbTopic, Set<Listener>>();

/**
 * Lightweight typed pub/sub bus notifying feature hooks when SQLite tables change.
 */
export const dbEvents = {
  subscribe(topic: DbTopic, listener: Listener): () => void {
    if (!listeners.has(topic)) listeners.set(topic, new Set());
    listeners.get(topic)!.add(listener);
    return () => {
      listeners.get(topic)?.delete(listener);
    };
  },

  emit(topic: DbTopic): void {
    listeners.get(topic)?.forEach((fn) => fn());
    if (topic !== 'all') {
      listeners.get('all')?.forEach((fn) => fn());
    }
  },
};
