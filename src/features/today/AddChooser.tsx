import { useState } from 'react';
import { CalendarDays, FolderOpen, GraduationCap, ListChecks } from 'lucide-react';
import { BottomSheet, Button, Input } from '@/components/ui';
import { LectureSheet } from '@/features/schedule/LectureSheet';
import { ProjectSheet } from '@/features/projects/ProjectSheet';
import { ExamSheet } from '@/features/exams/ExamSheet';
import { addItem } from '@/lib/db';
import { weekKeyOf } from '@/lib/dates';

type Kind = 'lecture' | 'project' | 'exam' | 'task' | null;

export function AddChooser({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [kind, setKind] = useState<Kind>(null);
  const [task, setTask] = useState('');
  const pick = (k: Kind) => { onClose(); setTimeout(() => setKind(k), 180); };
  const items = [
    { k: 'task' as const, label: 'مهمة', icon: ListChecks },
    { k: 'project' as const, label: 'مشروع / واجب', icon: FolderOpen },
    { k: 'exam' as const, label: 'امتحان', icon: GraduationCap },
    { k: 'lecture' as const, label: 'محاضرة', icon: CalendarDays },
  ];
  const addTask = () => { if (!task.trim()) return; addItem('tasks', { title: task.trim(), weekKey: weekKeyOf(new Date()), done: false, subjectId: null, dueAt: null, reminder: null }); setTask(''); setKind(null); };
  return (
    <>
      <BottomSheet open={open} onClose={onClose} title="إضافة">
        <div className="grid grid-cols-2 gap-3 pb-2">
          {items.map(({ k, label, icon: Icon }) => (
            <button key={k} onClick={() => pick(k)} className="flex h-24 flex-col items-center justify-center gap-2 rounded-2xl bg-soft/70 text-[15px] active:bg-soft">
              <Icon size={24} strokeWidth={1.6} className="text-primary" />{label}
            </button>
          ))}
        </div>
      </BottomSheet>
      <LectureSheet open={kind === 'lecture'} onClose={() => setKind(null)} defaultDay={new Date().getDay()} />
      <ProjectSheet open={kind === 'project'} onClose={() => setKind(null)} />
      <ExamSheet open={kind === 'exam'} onClose={() => setKind(null)} />
      <BottomSheet open={kind === 'task'} onClose={() => setKind(null)} title="مهمة لهذا الأسبوع" footer={<Button block onClick={addTask}>إضافة</Button>}>
        <Input value={task} onChange={(e) => setTask(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTask()} placeholder="ماذا تريد أن تنجز؟" autoFocus />
      </BottomSheet>
    </>
  );
}
