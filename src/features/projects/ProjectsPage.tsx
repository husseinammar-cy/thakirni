import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Header } from '@/app/Header';
import { Fab } from '@/app/Fab';
import { useData } from '@/app/DataProvider';
import { Chip, ChipRow, EmptyState, ErrorState, ListSkeleton, SwipeRow, useToast } from '@/components/ui';
import { removeItem, restoreItem, updateItem } from '@/lib/db';
import { subjectColor } from '@/lib/colors';
import type { Project, ProjectType } from '@/lib/types';
import { ProjectCard } from './ProjectCard';
import { ProjectSheet } from './ProjectSheet';

const FILTERS: { value: ProjectType | 'all'; label: string }[] = [
  { value: 'all', label: 'الكل' }, { value: 'project', label: 'مشاريع' }, { value: 'report', label: 'تقارير' }, { value: 'homework', label: 'واجبات' },
];

export default function ProjectsPage() {
  const { projects, subjects, subjectById } = useData();
  const nav = useNavigate();
  const toast = useToast();
  const [type, setType] = useState<ProjectType | 'all'>('all');
  const [subject, setSubject] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const list = useMemo(() => {
    const rank = (p: Project) => (p.status === 'done' || p.status === 'submitted' ? 1 : 0);
    return projects.data
      .filter((p) => (type === 'all' || p.type === type) && (!subject || p.subjectId === subject))
      .sort((a, b) => rank(a) - rank(b) || (a.dueAt?.toMillis() ?? 0) - (b.dueAt?.toMillis() ?? 0));
  }, [projects.data, type, subject]);

  const del = (p: Project) => {
    const { id, ...data } = p;
    removeItem('projects', id);
    toast('حُذف العنصر', { label: 'تراجع', run: () => restoreItem('projects', id, data) });
  };
  const complete = (p: Project) => {
    const prev = p.status;
    updateItem('projects', p.id, { status: 'done' });
    toast('أحسنت! اكتمل ✓', { label: 'تراجع', run: () => updateItem('projects', p.id, { status: prev }) });
  };

  return (
    <>
      <Header title="المشاريع" subtitle="المشاريع والتقارير والواجبات" />
      <ChipRow>{FILTERS.map((f) => <Chip key={f.value} active={type === f.value} onClick={() => setType(f.value)}>{f.label}</Chip>)}</ChipRow>
      {subjects.data.length > 0 && (
        <ChipRow className="mt-1">
          <Chip active={!subject} onClick={() => setSubject(null)}>كل المواد</Chip>
          {subjects.data.map((s) => (
            <Chip key={s.id} active={subject === s.id} onClick={() => setSubject(subject === s.id ? null : s.id)}>
              <span className="h-2 w-2 rounded-full" style={{ background: subjectColor(s.color).fg }} />{s.name}
            </Chip>
          ))}
        </ChipRow>
      )}
      <div className="mt-4 space-y-3">
        {projects.error ? <ErrorState /> : projects.loading ? <ListSkeleton /> : list.length === 0 ? (
          <EmptyState emoji="📁" title={projects.data.length ? 'لا شيء يطابق الفلتر' : 'لا مشاريع بعد'} hint={projects.data.length ? undefined : 'أضف مشروعاً أو تقريراً أو واجباً بالضغط على +'} />
        ) : (
          <AnimatePresence initial={false}>
            {list.map((p) => (
              <motion.div key={p.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }}>
                <SwipeRow onDelete={() => del(p)} onComplete={p.status === 'done' || p.status === 'submitted' ? undefined : () => complete(p)}>
                  <ProjectCard p={p} subject={subjectById.get(p.subjectId)} onClick={() => nav(`/projects/${p.id}`)} />
                </SwipeRow>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
      <Fab label="إضافة مشروع" onClick={() => setOpen(true)} />
      <ProjectSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
