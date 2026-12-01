import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Clock, MapPin } from 'lucide-react';
import { Header } from '@/app/Header';
import { Fab } from '@/app/Fab';
import { useData } from '@/app/DataProvider';
import { EmptyState, ErrorState, ListSkeleton, SwipeRow, SubjectTag, cn, useSubjectColor, useToast } from '@/components/ui';
import { EXAM_LABEL } from '@/features/projects/meta';
import { removeItem, restoreItem } from '@/lib/db';
import { daysUntil, longDate, timeStr, urgencyClass } from '@/lib/dates';
import { useNow } from '@/hooks/useNow';
import type { Exam, Subject } from '@/lib/types';
import { ExamSheet } from './ExamSheet';

function Countdown({ n }: { n: number }) {
  return (
    <div className={cn('flex w-[72px] shrink-0 flex-col items-center justify-center rounded-2xl bg-soft py-2', urgencyClass(n))}>
      {n === 0 ? <span className="text-[18px] font-semibold">اليوم</span> : n === 1 ? <span className="text-[18px] font-semibold">غداً</span> : (
        <>
          <span className="text-[28px] font-semibold leading-none tabular">{n}</span>
          <span className="mt-1 text-[12px]">{n <= 10 ? 'أيام' : 'يوماً'}</span>
        </>
      )}
    </div>
  );
}

function ExamCard({ e, subject, past, onClick }: { e: Exam; subject?: Subject; past?: boolean; onClick: () => void }) {
  const at = e.at.toDate();
  const c = useSubjectColor(subject);
  return (
    <button onClick={onClick} className="flex w-full items-stretch gap-3 rounded-2xl bg-card p-3 text-start shadow-card">
      {past ? (
        <div className="flex w-[72px] shrink-0 flex-col items-center justify-center rounded-2xl text-[13px]" style={{ background: c.bg, color: c.fg }}>
          {e.grade ? <span className="text-[17px] font-semibold" dir="ltr">{e.grade}</span> : <span>—</span>}
          <span className="text-[11px]">الدرجة</span>
        </div>
      ) : <Countdown n={daysUntil(at)} />}
      <div className="min-w-0 flex-1 py-1">
        <div className="flex items-center gap-2"><SubjectTag subject={subject} /><span className="text-[13px] text-muted">{EXAM_LABEL[e.type]}</span></div>
        <div className="mt-2 text-[15px]">{longDate(at)}</div>
        <div className="mt-0.5 flex flex-wrap gap-x-3 text-[13.5px] text-muted">
          <span className="inline-flex items-center gap-1 tabular"><Clock size={13} strokeWidth={1.75} />{timeStr(at)}</span>
          {e.room && <span className="inline-flex items-center gap-1"><MapPin size={13} strokeWidth={1.75} />{e.room}</span>}
        </div>
        {e.notes && !past && <p className="mt-1.5 line-clamp-2 text-[13.5px] text-muted">{e.notes}</p>}
      </div>
    </button>
  );
}

export default function ExamsPage() {
  const { exams, subjectById } = useData();
  const toast = useToast();
  const now = useNow();
  const [sheet, setSheet] = useState<{ open: boolean; editing?: Exam | null }>({ open: false });
  const [showPast, setShowPast] = useState(false);

  const { upcoming, past } = useMemo(() => {
    const cut = now.getTime() - 3 * 3600_000; // يبقى ضمن القادمة حتى 3 ساعات بعد بدايته
    const sorted = [...exams.data].filter((e) => e.at).sort((a, b) => a.at.toMillis() - b.at.toMillis());
    return { upcoming: sorted.filter((e) => e.at.toMillis() >= cut), past: sorted.filter((e) => e.at.toMillis() < cut).reverse() };
  }, [exams.data, now]);

  const del = (e: Exam) => {
    const { id, ...data } = e;
    removeItem('exams', id);
    toast('حُذف الامتحان', { label: 'تراجع', run: () => restoreItem('exams', id, data) });
  };

  return (
    <>
      <Header title="الامتحانات" subtitle={upcoming.length ? `${upcoming.length} قادمة` : undefined} />
      {exams.error ? <ErrorState /> : exams.loading ? <ListSkeleton /> : (
        <>
          <div className="space-y-3">
            {upcoming.length === 0 ? <EmptyState emoji="🎓" title="لا امتحانات قادمة" hint="استمتع بالهدوء… أو أضف امتحاناً بالضغط على +" /> : upcoming.map((e) => (
              <SwipeRow key={e.id} onDelete={() => del(e)}>
                <ExamCard e={e} subject={subjectById.get(e.subjectId)} onClick={() => setSheet({ open: true, editing: e })} />
              </SwipeRow>
            ))}
          </div>
          {past.length > 0 && (
            <div className="mt-6">
              <button onClick={() => setShowPast((v) => !v)} className="flex h-12 w-full items-center justify-between px-1 text-[15px] text-muted" aria-expanded={showPast}>
                <span>الامتحانات السابقة ({past.length})</span>
                <ChevronDown size={18} className={cn('transition-transform duration-200', showPast && 'rotate-180')} />
              </button>
              <AnimatePresence initial={false}>
                {showPast && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="space-y-3 overflow-hidden">
                    {past.map((e) => <SwipeRow key={e.id} onDelete={() => del(e)}><ExamCard past e={e} subject={subjectById.get(e.subjectId)} onClick={() => setSheet({ open: true, editing: e })} /></SwipeRow>)}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </>
      )}
      <Fab label="إضافة امتحان" onClick={() => setSheet({ open: true, editing: null })} />
      <ExamSheet open={sheet.open} editing={sheet.editing} onClose={() => setSheet({ open: false })} />
    </>
  );
}
