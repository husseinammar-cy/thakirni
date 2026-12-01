import { Chip, Label } from '@/components/ui';
import { minutesLabel } from '@/lib/dates';

const OPTIONS = [10080, 4320, 2880, 1440, 360, 120, 60, 30];

export function RemindersEditor({ value, onChange, hideLabel }: { value: number[]; onChange: (v: number[]) => void; hideLabel?: boolean }) {
  const toggle = (m: number) => onChange(value.includes(m) ? value.filter((x) => x !== m) : [...value, m].sort((a, b) => b - a));
  return (
    <div>
      {!hideLabel && <Label>التذكيرات</Label>}
      <div className="flex flex-wrap gap-2">
        {OPTIONS.map((m) => <Chip key={m} active={value.includes(m)} onClick={() => toggle(m)}>{minutesLabel(m)}</Chip>)}
      </div>
    </div>
  );
}
