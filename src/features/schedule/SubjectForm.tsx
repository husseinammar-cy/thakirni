import { useState, type FormEvent } from 'react';
import { Button, Input, Label } from '@/components/ui';
import { ColorPicker } from './ColorPicker';
import type { Subject } from '@/lib/types';

export type SubjectInput = Omit<Subject, 'id'>;

export function SubjectForm({ initial, onSubmit, submitLabel = 'حفظ', onDelete }: { initial?: Partial<SubjectInput>; onSubmit: (s: SubjectInput) => void; submitLabel?: string; onDelete?: () => void }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [doctor, setDoctor] = useState(initial?.doctor ?? '');
  const [color, setColor] = useState(initial?.color ?? Math.floor(Math.random() * 8));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), doctor: doctor.trim(), color });
    if (!initial) { setName(''); setDoctor(''); setColor((c) => (c + 1) % 8); }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <Input id="s-name" label="اسم المادة" required value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً: هياكل البيانات" />
      <Input id="s-doc" label="الدكتور (اختياري)" value={doctor} onChange={(e) => setDoctor(e.target.value)} placeholder="د. …" />
      <div><Label>اللون</Label><ColorPicker value={color} onChange={setColor} /></div>
      <div className="flex gap-2 pt-1">
        <Button type="submit" block>{submitLabel}</Button>
        {onDelete && <Button type="button" variant="danger" onClick={onDelete}>حذف</Button>}
      </div>
    </form>
  );
}
