import { useEffect, useState } from 'react';
import { Timestamp } from 'firebase/firestore';
import { addDays } from 'date-fns';
import { BottomSheet, Button, Input, Label, Segmented } from '@/components/ui';
import { SubjectPicker } from '@/features/schedule/SubjectPicker';
import { useUser } from '@/hooks/useUser';
import { addItem } from '@/lib/db';
import { dateInput } from '@/lib/dates';
import type { ProjectType } from '@/lib/types';
import { combine } from './meta';

export function ProjectSheet({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated?: (id: string) => void }) {
  const { profile } = useUser();
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [type, setType] = useState<ProjectType>('project');
  const [date, setDate] = useState(dateInput(addDays(new Date(), 7)));
  const [time, setTime] = useState('23:59');
  const [err, setErr] = useState('');

  useEffect(() => { if (open) { setTitle(''); setSubjectId(null); setType('project'); setDate(dateInput(addDays(new Date(), 7))); setTime('23:59'); setErr(''); } }, [open]);

  const save = () => {
    if (!title.trim()) return setErr('اكتب العنوان');
    if (!date) return setErr('اختر موعد التسليم');
    const id = addItem('projects', {
      title: title.trim(), subjectId: subjectId ?? '', type, dueAt: Timestamp.fromDate(combine(date, time || '23:59')),
      status: 'todo', notes: '', subtasks: [], teammates: [], reminders: profile?.settings.defaultReminders.project ?? [1440, 60],
    });
    onClose(); onCreated?.(id);
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="عنصر جديد" footer={<Button block onClick={save}>إضافة</Button>}>
      <div className="space-y-5">
        <Input id="p-title" label="العنوان" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثلاً: تقرير المختبر 3" />
        <div>
          <Label>النوع</Label>
          <Segmented value={type} onChange={setType} options={[{ value: 'project', label: 'مشروع' }, { value: 'report', label: 'تقرير' }, { value: 'homework', label: 'واجب' }]} />
        </div>
        <SubjectPicker value={subjectId} onChange={setSubjectId} optional />
        <div className="grid grid-cols-2 gap-3">
          <Input id="p-date" label="موعد التسليم" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Input id="p-time" label="الساعة" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
        {err && <p role="alert" className="text-[14px] text-late">{err}</p>}
      </div>
    </BottomSheet>
  );
}
