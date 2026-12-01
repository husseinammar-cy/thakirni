import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, MapPin, Megaphone, Settings, User, X } from 'lucide-react';
import { Header } from '@/app/Header';
import { Fab } from '@/app/Fab';
import { useData } from '@/app/DataProvider';
import { useUser } from '@/hooks/useUser';
import { useNow } from '@/hooks/useNow';
import { Card, EmptyState, IconButton, SectionTitle, Skeleton, SubjectTag, cn, fadeUp, useSubjectColor } from '@/components/ui';
import { useAnnouncements } from '@/features/announcements/useAnnouncements';
import { TaskRow } from '@/features/tasks/TaskRow';
import { EXAM_LABEL, TYPE_LABEL } from '@/features/projects/meta';
import { daysLabel, daysUntil, greeting, longDate, minutesOf, relMinutes, urgencyClass, weekKeyOf } from '@/lib/dates';
import type { Lecture, Subject } from '@/lib/types';
import { AddChooser } from './AddChooser';

function AnnouncementCard() {
  const { unread, markRead } = useAnnouncements();
  const a = unread[0];
  return (
    <AnimatePresence>
      {a && (
        <motion.div key={a.id} {...fadeUp} exit={{ opacity: 0, height: 0, marginBottom: 0 }} className={cn('relative mb-3 overflow-hidden rounded-2xl p-4 pe-12', a.priority === 'important' ? 'bg-warn/12' : 'bg-primary-soft')}>
          <div className={cn('mb-1 flex items-center gap-2 text-[13px]', a.priority === 'important' ? 'text-warn' : 'text-primary')}>
            <Megaphone size={15} strokeWidth={1.75} />{a.priority === 'important' ? 'إعلان مهم' : 'إعلان'}
          </div>
          <h3 className="text-[16px]">{a.title}</h3>
          <p className="mt-1 whitespace-pre-line text-[14.5px] text-ink/80">{a.body}</p>
          <IconButton label="إغلاق الإعلان" onClick={() => markRead(a.id)} className="absolute end-1 top-1"><X size={18} /></IconButton>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function NextLecture({ l, subject, now }: { l: Lecture; subject?: Subject; now: Date }) {
  const c = useSubjectColor(subject);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const live = minutesOf(l.start) <= nowMin;
  const label = live ? `جارية الآن · تنتهي بعد ${relMinutes(minutesOf(l.end) - nowMin)}` : `تبدأ بعد ${relMinutes(minutesOf(l.start) - nowMin)}`;
  return (
    <Card className="relative overflow-hidden p-5" style={{ background: c.bg }}>
      <div className="flex items-center gap-2 text-[13px] font-medium" style={{ color: c.fg }}>
        <span className={cn('h-2 w-2 rounded-full', live && 'animate-pulse')} style={{ background: c.fg }} />{live ? 'المحاضرة الحالية' : 'المحاضرة القادمة'}
      </div>
      <h2 className="mt-2 text-[21px]">{subject?.name ?? 'محاضرة'}</h2>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-ink/70">
        <span className="inline-flex items-center gap-1.5 tabular"><Clock size={14} strokeWidth={1.75} /><span>{l.start} – {l.end}</span></span>
        {l.room && <span className="inline-flex items-center gap-1.5"><MapPin size={14} strokeWidth={1.75} />{l.room}</span>}
        {l.doctor && <span className="inline-flex items-center gap-1.5"><User size={14} strokeWidth={1.75} />{l.doctor}</span>}
      </div>
      <div className="mt-4 inline-flex rounded-full bg-card/70 px-3 py-1 text-[14px] font-medium" style={{ color: c.fg }}>{label}</div>
    </Card>
  );
}

function Timeline({ items, now }: { items: Lecture[]; now: Date }) {
  const { subjectById } = useData();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  return (
    <Card className="py-2">
      {items.map((l, i) => {
        const s = subjectById.get(l.subjectId);
        const past = minutesOf(l.end) <= nowMin;
        return <TimelineRow key={l.id} l={l} s={s} past={past} last={i === items.length - 1} />;
      })}
    </Card>
  );
}
function TimelineRow({ l, s, past, last }: { l: Lecture; s?: Subject; past: boolean; last: boolean }) {
  const c = useSubjectColor(s);
  return (
    <div className={cn('flex gap-3', past && 'opacity-50')}>
      <div className="w-12 shrink-0 pt-2.5 text-[13px] tabular text-muted">{l.start}</div>
      <div className="flex flex-col items-center">
        <span className="mt-[15px] h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c.fg }} />
        {!last && <span className="w-px flex-1 bg-muted/20" />}
      </div>
      <div className="min-w-0 flex-1 py-2">
        <div className="truncate">{s?.name ?? 'محاضرة'}</div>
        <div className="text-[13px] text-muted">{[l.room && `القاعة ${l.room}`, l.doctor].filter(Boolean).join(' · ')}</div>
      </div>
    </div>
  );
}

export default function TodayPage() {
  const { profile, isAdmin } = useUser();
  const { lectures, projects, exams, tasks, subjectById } = useData();
  const now = useNow();
  const nav = useNavigate();
  const [adding, setAdding] = useState(false);
  const firstName = profile?.name?.split(' ')[0] ?? '';

  const todays = useMemo(() => lectures.data.filter((l) => l.day === now.getDay()).sort((a, b) => minutesOf(a.start) - minutesOf(b.start)), [lectures.data, now]);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const featured = todays.find((l) => minutesOf(l.end) > nowMin);
  const rest = todays.filter((l) => l !== featured);

  const soon = useMemo(() => {
    const items = [
      ...projects.data.filter((p) => p.dueAt && p.status !== 'done' && p.status !== 'submitted').map((p) => ({ id: p.id, at: p.dueAt.toDate(), title: p.title, kind: TYPE_LABEL[p.type], subjectId: p.subjectId, to: `/projects/${p.id}` })),
      ...exams.data.filter((e) => e.at && e.at.toMillis() > now.getTime()).map((e) => ({ id: e.id, at: e.at.toDate(), title: `امتحان ${subjectById.get(e.subjectId)?.name ?? ''}`, kind: EXAM_LABEL[e.type], subjectId: e.subjectId, to: '/exams' })),
    ];
    return items.filter((x) => daysUntil(x.at, now) >= -7).sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, 3);
  }, [projects.data, exams.data, subjectById, now]);

  const weekTasks = useMemo(() => tasks.data.filter((t) => t.weekKey === weekKeyOf(now) && !t.done).slice(0, 5), [tasks.data, now]);
  const loading = lectures.loading || projects.loading;
  const empty = !loading && !todays.length && !soon.length && !weekTasks.length;

  return (
    <>
      <Header
        title={`${greeting(now)}${firstName ? `، ${firstName}` : ''}`}
        subtitle={longDate(now)}
        actions={
          <>
            {isAdmin && <Link to="/admin" className="flex h-11 items-center rounded-full px-3 text-[14px] text-primary">الإدارة</Link>}
            <IconButton label="الإعدادات" onClick={() => nav('/settings')}><Settings size={22} strokeWidth={1.6} /></IconButton>
          </>
        }
      />
      <div className="pt-2">
        <AnnouncementCard />
        {loading ? <div className="space-y-3"><Skeleton className="h-40" /><Skeleton className="h-24" /></div> : empty ? (
          <EmptyState emoji="☕" title="يومك فاضي اليوم" hint="لا محاضرات ولا مواعيد قريبة. استمتع، أو أضف شيئاً بالضغط على +" />
        ) : (
          <>
            {featured ? <NextLecture l={featured} subject={subjectById.get(featured.subjectId)} now={now} /> : todays.length > 0 && (
              <Card className="text-center text-muted">انتهت محاضرات اليوم 🌿</Card>
            )}
            {rest.length > 0 && <><SectionTitle>محاضرات اليوم</SectionTitle><Timeline items={rest} now={now} /></>}
            {!todays.length && <Card className="text-center text-muted">لا محاضرات اليوم ☕</Card>}

            {soon.length > 0 && (
              <>
                <SectionTitle action={<Link to="/projects" className="text-[14px] text-primary">الكل</Link>}>قريباً</SectionTitle>
                <div className="space-y-2">
                  {soon.map((x) => {
                    const n = daysUntil(x.at, now);
                    return (
                      <Link key={x.id} to={x.to} className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-card">
                        <div className="min-w-0 flex-1">
                          <div className="truncate">{x.title}</div>
                          <div className="mt-1 flex items-center gap-2"><SubjectTag subject={subjectById.get(x.subjectId)} /><span className="text-[13px] text-muted">{x.kind}</span></div>
                        </div>
                        <span className={cn('shrink-0 text-[14px] font-medium', urgencyClass(n))}>{daysLabel(n)}</span>
                      </Link>
                    );
                  })}
                </div>
              </>
            )}

            {weekTasks.length > 0 && (
              <>
                <SectionTitle action={<Link to="/tasks" className="text-[14px] text-primary">الكل</Link>}>مهام هذا الأسبوع</SectionTitle>
                <div className="space-y-2">
                  <AnimatePresence initial={false}>
                    {weekTasks.map((t) => (
                      <motion.div key={t.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0, transition: { delay: 0.35, duration: 0.2 } }}>
                        <TaskRow t={t} onOpen={() => nav('/tasks')} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </>
            )}
          </>
        )}
      </div>
      <Fab onClick={() => setAdding(true)} />
      <AddChooser open={adding} onClose={() => setAdding(false)} />
    </>
  );
}
