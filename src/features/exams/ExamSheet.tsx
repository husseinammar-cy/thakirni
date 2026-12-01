import { useEffect, useState } from 'react';
import { Timestamp } from 'firebase/firestore';
import { addDays } from 'date-fns';
import { BottomSheet, Button, Chip, Input, Label, Textarea } from '@/components/ui';
import { SubjectPicker } from '@/features/schedule/SubjectPicker';
import { RemindersEditor } from '@/features/projects/RemindersEditor';
import { EXAM_LABEL, combine } from '@/features/projects/meta';
import { useUser } from '@/hooks/useUser';
import { addItem, removeItem, updateItem } from '@/lib/db';
import { dateInput } from '@/lib/dates';
import type { Exam, ExamType } from '@/lib/types';

export function ExamSheet({ open, onClose, editing }: { open: boolean; onClose: () => void; editing?: Exam | null }) {
  const { profile } = useUser();
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [type, setType] = useState<ExamType>('monthly');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('09:00');
  const [room, setRoom] = useState('');
  const [notes, setNotes] = useState('');
  const [grade, setGrade] = useState('');
  const [reminders, setReminders] = useState<number[]>([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!open) return;
    setErr('');
    if (editing) {
      const at = editing.at.toDate();
      setSubjectId(editing.subjectId); setType(editing.type); setDate(dateInput(at));
      setTime(`${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`);
      setRoom(editing.room ?? ''); setNotes(editing.notes ?? ''); setGrade(editing.grade ?? ''); setReminders(editing.reminders ?? []);
    } else {
      setSubjectId(null); setType('monthly'); setDate(dateInput(addDays(new Date(), 7))); setTime('09:00'); setRoom(''); setNotes(''); setGrade('');
      setReminders(profile?.settings.defaultReminders.exam ?? [10080, 1440, 120]);
    }
  }, [open, editing, profile]);

  const save = () => {
    if (!subjectId) return setErr('اختر المادة');
    if (!date) return setErr('اختر التاريخ');
    const data = { subjectId, type, at: Timestamp.fromDate(combine(date, time || '09:00')), room: room.trim(), notes, reminders, grade: grade.trim() };
    if (editing) updateItem('exams', editing.id, data); else addItem('exams', data);
    onClose();
  };
  const isPast = editing && editing.at.toMillis() < Date.now();

  return (
    <BottomSheet
      open={open} onClose={onClose} title={editing ? 'تعديل الامتحان' : 'امتحان جديد'}
      footer={<div className="flex gap-2"><Button block onClick={save}>حفظ</Button>{editing && <Button variant="danger" onClick={() => { removeItem('exams', editing.id); onClose(); }}>حذف</Button>}</div>}
    >
      <div className="space-y-5">
        <SubjectPicker value={subjectId} onChange={setSubjectId} />
        <div>
          <Label>النوع</Label>
          <div className="flex flex-wrap gap-2">{(Object.keys(EXAM_LABEL) as ExamType[]).map((t) => <Chip key={t} active={type === t} onClick={() => setType(t)}>{EXAM_LABEL[t]}</Chip>)}</div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input id="e-date" label="التاريخ" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Input id="e-time" label="الساعة" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
        <Input id="e-room" label="القاعة" value={room} onChange={(e) => setRoom(e.target.value)} />
        <Textarea id="e-notes" label="المادة المطلوبة" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="الفصول، المحاضرات، ملاحظات الدكتور…" rows={3} />
        {(isPast || editing) && <Input id="e-grade" label="الدرجة (بعد الامتحان)" value={grade} onChange={(e) => setGrade(e.target.value)} placeholder="مثلاً: 18/20" />}
        <RemindersEditor value={reminders} onChange={setReminders} />
        {err && <p role="alert" className="text-[14px] text-late">{err}</p>}
      </div>
    </BottomSheet>
  );
}
