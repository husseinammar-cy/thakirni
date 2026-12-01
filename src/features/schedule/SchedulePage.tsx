import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { Header } from '@/app/Header';
import { Fab } from '@/app/Fab';
import { useData } from '@/app/DataProvider';
import { useUser } from '@/hooks/useUser';
import { Button, EmptyState, ErrorState, ListSkeleton, SwipeRow, cn, useToast } from '@/components/ui';
import { DAY_NAMES, DAY_SHORT, WEEK_ORDER, minutesOf } from '@/lib/dates';
import { removeItem, restoreItem } from '@/lib/db';
import type { Lecture } from '@/lib/types';
import { LectureCard } from './LectureCard';
import { LectureSheet } from './LectureSheet';
import { SubjectsSheet } from './SubjectsSheet';

export default function SchedulePage() {
  const { profile } = useUser();
  const { lectures, subjectById } = useData();
  const toast = useToast();
  const today = new Date().getDay();
  const days = WEEK_ORDER.filter((d) => profile?.settings.studyDays.includes(d));
  const [day, setDay] = useState(days.includes(today) ? today : days[0] ?? 6);
  const [sheet, setSheet] = useState<{ open: boolean; editing?: Lecture | null }>({ open: false });
  const [subjectsOpen, setSubjectsOpen] = useState(false);

  const list = useMemo(() => lectures.data.filter((l) => l.day === day).sort((a, b) => minutesOf(a.start) - minutesOf(b.start)), [lectures.data, day]);
  const countByDay = useMemo(() => { const m = new Map<number, number>(); lectures.data.forEach((l) => m.set(l.day, (m.get(l.day) ?? 0) + 1)); return m; }, [lectures.data]);

  const del = (l: Lecture) => {
    const { id, ...data } = l;
    removeItem('lectures', id);
    toast('حُذفت المحاضرة', { label: 'تراجع', run: () => restoreItem('lectures', id, data) });
  };

  return (
    <>
      <Header title="الجدول" subtitle={DAY_NAMES[day]} actions={<Button variant="soft" small onClick={() => setSubjectsOpen(true)}><BookOpen size={17} strokeWidth={1.75} />المواد</Button>} />
      <div className="sticky top-0 z-20 -mx-5 bg-bg/90 px-5 pb-3 pt-2 backdrop-blur-md">
        <div className="flex gap-1.5" role="tablist">
          {days.map((d) => (
            <button
              key={d} role="tab" aria-selected={d === day} onClick={() => setDay(d)}
              className={cn('relative flex h-16 min-w-0 flex-1 flex-col items-center justify-center rounded-2xl text-[13px] transition-colors duration-200', d === day ? 'bg-primary text-white dark:text-[#141517]' : 'bg-card text-muted shadow-card')}
            >
              <span className={d === day ? 'font-medium' : ''}>{DAY_SHORT[d]}</span>
              <span className="mt-1 flex h-1.5 gap-0.5">
                {Array.from({ length: Math.min(countByDay.get(d) ?? 0, 4) }, (_, i) => <span key={i} className={cn('h-1 w-1 rounded-full', d === day ? 'bg-white/80 dark:bg-[#141517]/70' : 'bg-muted/40')} />)}
              </span>
              {d === today && d !== day && <span className="absolute top-1.5 h-1 w-1 rounded-full bg-primary" aria-label="اليوم" />}
            </button>
          ))}
        </div>
      </div>

      {lectures.error ? <ErrorState /> : lectures.loading ? <ListSkeleton /> : (
        <AnimatePresence mode="wait">
          <motion.div key={day} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="space-y-3">
            {list.length === 0 ? (
              <EmptyState emoji="🌿" title={`لا محاضرات يوم ${DAY_NAMES[day]}`} hint="اضغط + لإضافة محاضرة" />
            ) : list.map((l) => (
              <SwipeRow key={l.id} onDelete={() => del(l)}>
                <LectureCard lecture={l} subject={subjectById.get(l.subjectId)} onClick={() => setSheet({ open: true, editing: l })} />
              </SwipeRow>
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      <Fab label="إضافة محاضرة" onClick={() => setSheet({ open: true, editing: null })} />
      <LectureSheet open={sheet.open} editing={sheet.editing} defaultDay={day} onClose={() => setSheet({ open: false })} />
      <SubjectsSheet open={subjectsOpen} onClose={() => setSubjectsOpen(false)} />
    </>
  );
}
