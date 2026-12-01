import { CalendarClock } from 'lucide-react';
import { AvatarStack, SubjectTag, cn } from '@/components/ui';
import { daysLabel, daysUntil, shortDate, timeStr, urgencyClass } from '@/lib/dates';
import type { Project, Subject } from '@/lib/types';
import { STATUS_LABEL, TYPE_LABEL } from './meta';

export function ProjectCard({ p, subject, onClick }: { p: Project; subject?: Subject; onClick: () => void }) {
  const due = p.dueAt?.toDate();
  const n = due ? daysUntil(due) : 0;
  const finished = p.status === 'done' || p.status === 'submitted';
  const total = p.subtasks?.length ?? 0;
  const done = p.subtasks?.filter((s) => s.done).length ?? 0;
  return (
    <button type="button" onClick={onClick} className={cn('block w-full rounded-2xl bg-card p-4 text-start shadow-card transition-opacity', finished && 'opacity-70')}>
      <div className="flex items-start justify-between gap-3">
        <h3 className={cn('min-w-0 flex-1 text-[16px]', finished && 'line-through decoration-muted/50')}>{p.title}</h3>
        <span className="shrink-0 rounded-full bg-soft px-2.5 py-0.5 text-[12px] text-muted">{TYPE_LABEL[p.type]}</span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <SubjectTag subject={subject} />
        <span className="text-[13px] text-muted">· {STATUS_LABEL[p.status]}</span>
      </div>
      {due && (
        <div className="mt-3 flex items-center justify-between text-[14px]">
          <span className="inline-flex items-center gap-1.5 text-muted"><CalendarClock size={15} strokeWidth={1.75} />{shortDate(due)} · <span className="tabular">{timeStr(due)}</span></span>
          {!finished && <span className={cn('font-medium', urgencyClass(n))}>{daysLabel(n)}</span>}
        </div>
      )}
      {(total > 0 || p.teammates?.length > 0) && (
        <div className="mt-3 flex items-center gap-3">
          {total > 0 && (
            <div className="flex flex-1 items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-soft">
                <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${(done / total) * 100}%` }} />
              </div>
              <span className="text-[12px] tabular text-muted">{done}/{total}</span>
            </div>
          )}
          {!total && <div className="flex-1" />}
          <AvatarStack names={p.teammates?.map((t) => t.name) ?? []} />
        </div>
      )}
    </button>
  );
}
