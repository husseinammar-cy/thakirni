import { CalendarClock } from 'lucide-react';
import { Checkbox, SwipeRow, cn, useSubjectColor, useToast } from '@/components/ui';
import { useData } from '@/app/DataProvider';
import { removeItem, restoreItem, updateItem } from '@/lib/db';
import { DAY_SHORT, timeStr } from '@/lib/dates';
import type { Task } from '@/lib/types';

export function TaskRow({ t, onOpen }: { t: Task; onOpen?: () => void }) {
  const { subjectById } = useData();
  const subject = t.subjectId ? subjectById.get(t.subjectId) : undefined;
  const c = useSubjectColor(subject);
  const toast = useToast();
  const due = t.dueAt?.toDate();
  const toggle = (v: boolean) => updateItem('tasks', t.id, { done: v });
  const del = () => {
    const { id, ...data } = t;
    removeItem('tasks', id);
    toast('حُذفت المهمة', { label: 'تراجع', run: () => restoreItem('tasks', id, data) });
  };
  return (
    <SwipeRow onDelete={del} onComplete={t.done ? undefined : () => toggle(true)}>
      <div className="flex min-h-[56px] items-center gap-2 rounded-2xl bg-card px-3 py-2 shadow-card">
        <Checkbox checked={t.done} label={t.title} onChange={toggle} color={subject ? c.fg : undefined} />
        <button type="button" onClick={onOpen} className="min-w-0 flex-1 py-1 text-start">
          <span className={cn('block transition-colors duration-300', t.done && 'text-muted line-through decoration-muted/50')}>{t.title}</span>
          {(subject || due) && (
            <span className="mt-0.5 flex items-center gap-2 text-[12.5px] text-muted">
              {subject && <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full" style={{ background: c.fg }} />{subject.name}</span>}
              {due && <span className="inline-flex items-center gap-1"><CalendarClock size={12} strokeWidth={1.75} />{DAY_SHORT[due.getDay()]} <span className="tabular">{timeStr(due)}</span></span>}
            </span>
          )}
        </button>
      </div>
    </SwipeRow>
  );
}
