import { subjectColor } from '@/lib/colors';
import { useTheme } from '@/app/ThemeProvider';
import type { Subject } from '@/lib/types';

export function useSubjectColor(s?: Subject) {
  useTheme(); // إعادة الرسم عند تغيير الوضع
  return subjectColor(s?.color);
}

export function SubjectTag({ subject }: { subject?: Subject }) {
  const c = useSubjectColor(subject);
  if (!subject) return <span className="text-[13px] text-muted">بدون مادة</span>;
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full px-2.5 py-0.5 text-[13px]" style={{ background: c.bg, color: c.fg }}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: c.fg }} />
      <span className="truncate">{subject.name}</span>
    </span>
  );
}
