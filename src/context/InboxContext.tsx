import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from './AuthContext';
import type { InboxItem } from '../types/skillSocial';

const STORAGE_KEY = 'uuskills_inbox_v1';

function newId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `ib-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadFromStorage(): InboxItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidItem);
  } catch {
    return [];
  }
}

function isValidItem(x: unknown): x is InboxItem {
  if (!x || typeof x !== 'object') return false;
  const o = x as InboxItem;
  return (
    typeof o.id === 'string' &&
    o.type === 'comment_on_skill' &&
    typeof o.recipientLabel === 'string' &&
    typeof o.skillId === 'string' &&
    typeof o.skillTitle === 'string' &&
    typeof o.commentId === 'string' &&
    typeof o.preview === 'string' &&
    typeof o.fromDisplayName === 'string' &&
    typeof o.createdAt === 'number' &&
    typeof o.read === 'boolean'
  );
}

function persist(items: InboxItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* quota */
  }
}

export type InboxContextValue = {
  /** 当前登录用户收件箱内通知（按时间倒序） */
  items: InboxItem[];
  unreadCount: number;
  appendInboxItem: (item: Omit<InboxItem, 'id' | 'read'> & { id?: string }) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
};

const InboxContext = createContext<InboxContextValue | null>(null);

export function InboxProvider({ children }: { children: ReactNode }) {
  const { userLabel } = useAuth();
  const [allItems, setAllItems] = useState<InboxItem[]>(() => loadFromStorage());

  useEffect(() => {
    persist(allItems);
  }, [allItems]);

  const items = useMemo(() => {
    const u = userLabel.trim();
    if (!u) return [];
    return allItems
      .filter((i) => i.recipientLabel === u)
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [allItems, userLabel]);

  const unreadCount = useMemo(() => items.filter((i) => !i.read).length, [items]);

  const appendInboxItem = useCallback((item: Omit<InboxItem, 'id' | 'read'> & { id?: string }) => {
    const row: InboxItem = {
      ...item,
      id: item.id ?? newId(),
      read: false,
    };
    setAllItems((prev) => [row, ...prev]);
  }, []);

  const markRead = useCallback((id: string) => {
    setAllItems((prev) => prev.map((i) => (i.id === id ? { ...i, read: true } : i)));
  }, []);

  const markAllRead = useCallback(() => {
    const u = userLabel.trim();
    if (!u) return;
    setAllItems((prev) =>
      prev.map((i) => (i.recipientLabel === u && !i.read ? { ...i, read: true } : i)),
    );
  }, [userLabel]);

  const value = useMemo(
    () => ({
      items,
      unreadCount,
      appendInboxItem,
      markRead,
      markAllRead,
    }),
    [items, unreadCount, appendInboxItem, markRead, markAllRead],
  );

  return <InboxContext.Provider value={value}>{children}</InboxContext.Provider>;
}

export function useInbox(): InboxContextValue {
  const ctx = useContext(InboxContext);
  if (!ctx) throw new Error('useInbox must be used within InboxProvider');
  return ctx;
}
