import { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { showNow } from '@/lib/notifications';
import { useUser } from '@/hooks/useUser';
import type { Announcement } from '@/lib/types';

const READ_KEY = 'thk-read-ann';
const readSet = (): string[] => { try { return JSON.parse(localStorage.getItem(READ_KEY) || '[]'); } catch { return []; } };

let cache: Announcement[] = [];
const listeners = new Set<(a: Announcement[]) => void>();

/** يستمع للإعلانات حياً، ويعرض إشعار نظام للإعلانات الجديدة إن كان التطبيق في الخلفية. */
export function AnnouncementWatcher() {
  const { user, profile } = useUser();
  useEffect(() => {
    if (!user || profile?.status !== 'active') return;
    let first = true;
    const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(20));
    return onSnapshot(q, (snap) => {
      cache = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Announcement);
      listeners.forEach((l) => l(cache));
      if (!first) {
        snap.docChanges().filter((c) => c.type === 'added' && !c.doc.metadata.hasPendingWrites).forEach((c) => {
          const a = c.doc.data() as Announcement;
          if (document.visibilityState !== 'visible' && profile?.settings.notifications) showNow(`📢 ${a.title}`, a.body, `ann-${c.doc.id}`, '/');
        });
      }
      first = false;
    }, () => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, profile?.status]);
  return null;
}

export function useAnnouncements() {
  const [list, setList] = useState(cache);
  const [read, setRead] = useState(readSet);
  useEffect(() => { listeners.add(setList); setList(cache); return () => { listeners.delete(setList); }; }, []);
  const markRead = (id: string) => {
    const next = [...new Set([...readSet(), id])].slice(-100);
    localStorage.setItem(READ_KEY, JSON.stringify(next)); setRead(next);
  };
  return { all: list, unread: list.filter((a) => !read.includes(a.id)), markRead };
}
