import { useEffect, useState } from 'react';
import { BottomSheet, Button, Chip, Input, Label, Segmented } from '@/components/ui';
import { useData } from '@/app/DataProvider';
import { useUser } from '@/hooks/useUser';
import { addItem, removeItem, updateItem } from '@/lib/db';
import { DAY_SHORT, WEEK_ORDER, minutesOf } from '@/lib/dates';
import type { Lecture, LectureKind } from '@/lib/types';
import { SubjectPicker } from './SubjectPicker';

interface Props { open: boolean; onClose: () => void; editing?: Lecture | null; defaultDay: number }

export function LectureSheet({ open, onClose, editing, defaultDay }: Props) {
  const { subjectById } = useData();
  const { profile } = useUser();
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [days, setDays] = useState<number[]>([defaultDay]);
  const [start, setStart] = useState('08:00');
  const [end, setEnd] = useState('09:30');
  const [room, setRoom] = useState('');
  const [doctor, setDoctor] = useState('');
  const [kind, setKind] = useState<LectureKind>('theory');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!open) return;
    setErr('');
    if (editing) {
      setSubjectId(editing.subjectId); setDays([editing.day]); setStart(editing.start); setEnd(editing.end);
      setRoom(editing.room); setDoctor(editing.doctor); setKind(editing.kind);
    } else {
      setSubjectId(null); setDays([defaultDay]); setStart('08:00'); setEnd('09:30'); setRoom(''); setDoctor(''); setKind('theory');
    }
  }, [open, editing, defaultDay]);

  const pickSubject = (id: string | null) => {
    setSubjectId(id);
    const d = id ? subjectById.get(id)?.doctor : '';
    if (d) setDoctor(d);
  };

  const save = () => {
    if (!subjectId) return setErr('اختر المادة');
    if (!days.length) return setErr('اختر يوماً واحداً على الأقل');
    if (minutesOf(end) <= minutesOf(start)) return setErr('وقت النهاية يجب أن يكون بعد البداية');
    const base = { subjectId, start, end, room: room.trim(), doctor: doctor.trim(), kind };
    if (editing) updateItem('lectures', editing.id, { ...base, day: days[0] });
    else days.forEach((day) => addItem('lectures', { ...base, day }));
    onClose();
  };

  const studyDays = WEEK_ORDER.filter((d) => profile?.settings.studyDays.includes(d) || d === defaultDay);
  const toggleDay = (d: number) => setDays((ds) => (editing ? [d] : ds.includes(d) ? ds.filter((x) => x !== d) : [...ds, d]));

  return (
    <BottomSheet
      open={open} onClose={onClose} title={editing ? 'تعديل المحاضرة' : 'محاضرة جديدة'}
      footer={
        <div className="flex gap-2">
          <Button block onClick={save}>حفظ</Button>
          {editing && <Button variant="danger" onClick={() => { removeItem('lectures', editing.id); onClose(); }}>حذف</Button>}
        </div>
      }
    >
      <div className="space-y-5">
        <SubjectPicker value={subjectId} onChange={pickSubject} />
        <div>
          <Label>{editing ? 'اليوم' : 'الأيام'}</Label>
          <div className="flex flex-wrap gap-2">
            {studyDays.map((d) => <Chip key={d} active={days.includes(d)} onClick={() => toggleDay(d)}>{DAY_SHORT[d]}</Chip>)}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input id="l-start" label="البداية" type="time" value={start} onChange={(e) => setStart(e.target.value)} />
          <Input id="l-end" label="النهاية" type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input id="l-room" label="القاعة" value={room} onChange={(e) => setRoom(e.target.value)} placeholder="مثلاً: B204" />
          <Input id="l-doc" label="الدكتور" value={doctor} onChange={(e) => setDoctor(e.target.value)} />
        </div>
        <div>
          <Label>النوع</Label>
          <Segmented value={kind} onChange={setKind} options={[{ value: 'theory', label: 'نظري' }, { value: 'lab', label: 'عملي' }]} />
        </div>
        {err && <p role="alert" className="text-[14px] text-late">{err}</p>}
      </div>
    </BottomSheet>
  );
}
