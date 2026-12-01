import { Check } from 'lucide-react';
import { SUBJECT_COLORS } from '@/lib/colors';
import { useTheme } from '@/app/ThemeProvider';

export function ColorPicker({ value, onChange }: { value: number; onChange: (i: number) => void }) {
  const { dark } = useTheme();
  return (
    <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="لون المادة">
      {SUBJECT_COLORS.map((c, i) => (
        <button
          key={i} type="button" role="radio" aria-checked={value === i} aria-label={`لون ${i + 1}`}
          onClick={() => onChange(i)}
          className="flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-150 active:scale-90"
          style={{ background: dark ? c.dbg : c.bg, boxShadow: value === i ? `0 0 0 2px ${dark ? c.dfg : c.fg}` : undefined }}
        >
          <span className="flex h-4 w-4 items-center justify-center rounded-full" style={{ background: dark ? c.dfg : c.fg }}>
            {value === i && <Check size={11} color="white" strokeWidth={3} />}
          </span>
        </button>
      ))}
    </div>
  );
}
