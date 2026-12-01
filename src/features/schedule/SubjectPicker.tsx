import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Chip, ChipRow, Input, Label, Button } from '@/components/ui';
import { useData } from '@/app/DataProvider';
import { addItem } from '@/lib/db';
import { subjectColor } from '@/lib/colors';

/** اختيار المادة كشرائح أفقية، مع إمكانية إنشاء مادة جديدة مباشرة. */
export function SubjectPicker({ value, onChange, optional }: { value: string | null | undefined; onChange: (id: string | null) => void; optional?: boolean }) {
  const { subjects } = useData();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const create = () => {
    if (!name.trim()) return;
    const id = addItem('subjects', { name: name.trim(), doctor: '', color: subjects.data.length % 8 });
    onChange(id); setName(''); setAdding(false);
  };
  return (
    <div>
      <Label>المادة</Label>
      <ChipRow>
        {optional && <Chip active={!value} onClick={() => onChange(null)}>بدون</Chip>}
        {subjects.data.map((s) => (
          <Chip key={s.id} active={value === s.id} onClick={() => onChange(s.id)}>
            <span className="h-2 w-2 rounded-full" style={{ background: subjectColor(s.color).fg }} />{s.name}
          </Chip>
        ))}
        <Chip onClick={() => setAdding((a) => !a)}><Plus size={14} />مادة جديدة</Chip>
      </ChipRow>
      {adding && (
        <div className="mt-2 flex gap-2">
          <Input className="flex-1" placeholder="اسم المادة" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); create(); } }} autoFocus />
          <Button type="button" onClick={create}>إضافة</Button>
        </div>
      )}
    </div>
  );
}
