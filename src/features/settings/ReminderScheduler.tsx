import { useEffect, useMemo, useState } from 'react';
import { addDays } from 'date-fns';
import { useData } from '@/app/DataProvider';
import { useUser } from '@/hooks/useUser';
import { scheduleReminders, type Reminder } from '@/lib/notifications';
import { minutesLabel, minutesOf, timeStr } from '@/lib/dates';

/** يبني قائمة التذكيرات من بيانات الطالب ويعيد جدولتها عند أي تغيير أو عند العودة للتطبيق. */
export function ReminderScheduler() {
  const { profile } = useUser();
  const { lectures, projects, exams, tasks, subjectById } = useData();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => document.visibilityState === 'visible' && setTick((t) => t + 1);
    document.addEventListener('visibilitychange', bump);
    const id = setInterval(() => setTick((t) => t + 1), 15 * 60_000);
    return () => { document.removeEventListener('visibilitychange', bump); clearInterval(id); };
  }, []);

  const list = useMemo(() => {
    const out: Reminder[] = [];
    const now = new Date();
    const lecMin = profile?.settings.lectureReminderMin ?? 0;
    const subj = (id?: string | null) => (id ? subjectById.get(id)?.name : undefined) ?? '';

    if (lecMin > 0) {
      for (const offset of [0, 1]) {
        const day = addDays(now, offset);
        for (const l of lectures.data.filter((x) => x.day === day.getDay())) {
          const at = new Date(day); at.setHours(0, minutesOf(l.start), 0, 0);
          out.push({ id: `lec-${l.id}-${day.toDateString()}`, title: `محاضرة ${subj(l.subjectId)} بعد ${lecMin} دقيقة`, body: [l.room && `القاعة ${l.room}`, l.doctor, l.start].filter(Boolean).join(' · '), at: new Date(at.getTime() - lecMin * 60_000), url: '/schedule' });
        }
      }
    }
    for (const p of projects.data) {
      if (p.status === 'done' || p.status === 'submitted' || !p.dueAt) continue;
      const due = p.dueAt.toDate();
      for (const m of p.reminders ?? []) out.push({ id: `prj-${p.id}-${m}`, title: `تسليم: ${p.title}`, body: `${minutesLabel(m).replace('قبل', 'بعد')} — ${timeStr(due)}`, at: new Date(due.getTime() - m * 60_000), url: `/projects/${p.id}` });
    }
    for (const e of exams.data) {
      if (!e.at) continue;
      const at = e.at.toDate();
      for (const m of e.reminders ?? []) out.push({ id: `exm-${e.id}-${m}`, title: `امتحان ${subj(e.subjectId)}`, body: `${minutesLabel(m).replace('قبل', 'بعد')}${e.room ? ` · القاعة ${e.room}` : ''}`, at: new Date(at.getTime() - m * 60_000), url: '/exams' });
    }
    for (const t of tasks.data) {
      if (t.done || !t.dueAt || t.reminder == null) continue;
      const due = t.dueAt.toDate();
      out.push({ id: `tsk-${t.id}`, title: `مهمة: ${t.title}`, body: t.reminder ? `${minutesLabel(t.reminder).replace('قبل', 'بعد')}` : 'حان الموعد', at: new Date(due.getTime() - t.reminder * 60_000), url: '/tasks' });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lectures.data, projects.data, exams.data, tasks.data, subjectById, profile?.settings.lectureReminderMin, tick]);

  useEffect(() => {
    if (profile?.settings.notifications) scheduleReminders(list);
    else scheduleReminders([]);
  }, [list, profile?.settings.notifications]);

  return null;
}
