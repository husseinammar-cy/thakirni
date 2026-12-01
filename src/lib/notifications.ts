/**
 * تذكيرات محلية للمواعيد خلال الـ 24 ساعة القادمة.
 * - إن توفرت Notification Triggers (TimestampTrigger) نجدول الإشعار داخل Service Worker فيصل حتى لو أُغلق التبويب.
 * - وإلا نستخدم مؤقتات تُعاد جدولتها عند كل فتح/عودة للتطبيق.
 */
export interface Reminder { id: string; title: string; body: string; at: Date; url?: string }

const PREFIX = 'thk-';
const timers = new Map<string, number>();
const FIRED_KEY = 'thk-fired';

export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window;
export const notificationsGranted = () => notificationsSupported() && Notification.permission === 'granted';

export async function requestNotifications(): Promise<boolean> {
  if (!notificationsSupported()) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  try { return (await Notification.requestPermission()) === 'granted'; } catch { return false; }
}

async function registration() {
  if (!('serviceWorker' in navigator)) return null;
  return (await navigator.serviceWorker.getRegistration()) ?? null;
}

export async function showNow(title: string, body: string, tag?: string, url = '/') {
  if (!notificationsGranted()) return;
  const opts: NotificationOptions = { body, tag, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', lang: 'ar', dir: 'rtl', data: { url } };
  const reg = await registration();
  if (reg) await reg.showNotification(title, opts);
  else new Notification(title, opts);
}

function fired(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(FIRED_KEY) || '{}'); } catch { return {}; }
}
function markFired(tag: string) {
  const f = fired(); const now = Date.now();
  f[tag] = now;
  for (const k of Object.keys(f)) if (now - f[k] > 3 * 86400_000) delete f[k];
  localStorage.setItem(FIRED_KEY, JSON.stringify(f));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TriggerCtor = (): any => (typeof window !== 'undefined' && 'showTrigger' in Notification.prototype ? (window as any).TimestampTrigger : null);

export async function scheduleReminders(list: Reminder[]) {
  timers.forEach((t) => clearTimeout(t));
  timers.clear();
  if (!notificationsGranted()) return;
  const now = Date.now();
  const horizon = now + 24 * 3600_000;
  const upcoming = list.filter((r) => r.at.getTime() > now && r.at.getTime() <= horizon);
  const done = fired();
  const Trigger = TriggerCtor();
  const reg = await registration();

  if (Trigger && reg) {
    const wanted = new Set(upcoming.map((r) => PREFIX + r.id + '@' + r.at.getTime()));
    // ألغِ الإشعارات المجدولة التي لم تعد موجودة
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const existing = await reg.getNotifications({ includeTriggered: true } as any);
    existing.forEach((n) => { if (n.tag.startsWith(PREFIX) && !wanted.has(n.tag)) n.close(); });
    for (const r of upcoming) {
      const tag = PREFIX + r.id + '@' + r.at.getTime();
      await reg.showNotification(r.title, {
        body: r.body, tag, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', lang: 'ar', dir: 'rtl', data: { url: r.url ?? '/' },
        showTrigger: new Trigger(r.at.getTime()),
      } as NotificationOptions);
    }
    return;
  }

  for (const r of upcoming) {
    const tag = PREFIX + r.id + '@' + r.at.getTime();
    if (done[tag]) continue;
    const t = window.setTimeout(() => { markFired(tag); showNow(r.title, r.body, tag, r.url); }, r.at.getTime() - now);
    timers.set(tag, t);
  }
}
