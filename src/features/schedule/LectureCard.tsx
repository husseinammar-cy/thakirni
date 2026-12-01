import { Clock, MapPin, User } from 'lucide-react';
import { useSubjectColor } from '@/components/ui';
import type { Lecture, Subject } from '@/lib/types';

export function LectureCard({ lecture, subject, onClick, highlight }: { lecture: Lecture; subject?: Subject; onClick?: () => void; highlight?: boolean }) {
  const c = useSubjectColor(subject);
  return (
    <button type="button" onClick={onClick} className="flex w-full items-stretch gap-3 rounded-2xl bg-card p-4 text-start shadow-card">
      <span className="w-1 shrink-0 rounded-full" style={{ background: c.fg }} aria-hidden />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-[16px]">{subject?.name ?? 'مادة محذوفة'}</h3>
          <span className="shrink-0 rounded-full px-2 py-0.5 text-[12px]" style={{ background: c.bg, color: c.fg }}>{lecture.kind === 'lab' ? 'عملي' : 'نظري'}</span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-muted">
          <span className="inline-flex items-center gap-1.5 tabular"><Clock size={14} strokeWidth={1.75} /><span>{lecture.start} – {lecture.end}</span></span>
          {lecture.room && <span className="inline-flex items-center gap-1.5"><MapPin size={14} strokeWidth={1.75} />{lecture.room}</span>}
          {lecture.doctor && <span className="inline-flex items-center gap-1.5"><User size={14} strokeWidth={1.75} />{lecture.doctor}</span>}
        </div>
        {highlight && <span className="sr-only">المحاضرة الحالية</span>}
      </div>
    </button>
  );
}
