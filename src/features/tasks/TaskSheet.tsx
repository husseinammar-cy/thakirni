import { useEffect, useState } from 'react';
import { Timestamp } from 'firebase/firestore';
import { addDays } from 'date-fns';
import { BottomSheet, Button, Chip, Input, Label } from '@/components/ui';
import { SubjectPicker } from '@/features/schedule/SubjectPicker';
import { removeItem, updateItem } from '@/lib/db';
import { DAY_SHORT, minutesLabel, weekStart } from '@/lib/dates';
import type { Task } from '@/lib/types';

const REMINDERS = [0, 30, 60, 120, 1440];

export function TaskSheet({ task, onClose }: { task: Task | null; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [dayIdx, setDayIdx] = useState<number | null>(null);
  const [time, setTime] = useState('20:00');
  const [reminder, setReminder] = useState<number | null>(null);

  const start = task ? weekStart(task.weekKey) : new Date();
  useEffect(() => {
    if (!task) return;
    setTitle(task.title); setSubjectId(task.subjectId ?? null); setReminder(task.reminder ?? null);
    const due = task.dueAt?.toDate();
    if (due) {
      setDayIdx(Math.round((new Date(due).setHours(0, 0, 0, 0) - new Date(start).setHours(0, 0, 0, 0)) / 86400_000));
      setTime(`${String(due.getHours()).padStart(2, '0')}:${String(due.getMinutes()).padStart(2, '0')}`);
    } else { setDayIdx(null); setTime('20:00'); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task]);

  const save = () => {
    if (!task || !title.trim()) return;
    let dueAt: Timestamp | null = null;
    if (dayIdx !== null) {
      const d = addDays(start, dayIdx); const [h, m] = time.split(':').map(Number); d.setHours(h, m, 0, 0);
      dueAt = Timestamp.fromDate(d);
    }
    updateItem('tasks', task.id, { title: title.trim(), subjectId, dueAt, reminder: dueAt ? reminder : null });
    onClose();
  };

  return (
    <BottomSheet
      open={!!task} onClose={onClose} title="تفاصيل المهمة"
      footer={<div className="flex gap-2"><Button block onClick={save}>حفظ</Button>{task && <Button variant="danger" onClick={() => { removeItem('tasks', task.id); onClose(); }}>حذف</Button>}</div>}
    >
      <div className="space-y-5">
        <Input id="t-title" label="المهمة" value={title} onChange={(e) => setTitle(e.target.value)} />
        <SubjectPicker value={subjectId} onChange={setSubjectId} optional />
        <div>
          <Label>اليوم</Label>
          <div className="flex flex-wrap gap-2">
            <Chip active={dayIdx === null} onClick={() => setDayIdx(null)}>بلا موعد</Chip>
            {Array.from({ length: 7 }, (_, i) => <Chip key={i} active={dayIdx === i} onClick={() => setDayIdx(i)}>{DAY_SHORT[addDays(start, i).getDay()]} {addDays(start, i).getDate()}</Chip>)}
          </div>
        </div>
        {dayIdx !== null && (
          <>
            <Input id="t-time" label="الساعة" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            <div>
              <Label>تذكير</Label>
              <div className="flex flex-wrap gap-2">
                <Chip active={reminder === null} onClick={() => setReminder(null)}>بدون</Chip>
                {REMINDERS.map((m) => <Chip key={m} active={reminder === m} onClick={() => setReminder(m)}>{m === 0 ? 'وقت الموعد' : minutesLabel(m)}</Chip>)}
              </div>
            </div>
          </>
        )}
      </div>
    </BottomSheet>
  );
}
