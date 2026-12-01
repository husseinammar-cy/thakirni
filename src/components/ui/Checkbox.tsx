import { motion } from 'framer-motion';
import { cn } from './cn';

/** مربع إتمام دائري؛ عند التفعيل تُرسم علامة الصح بنعومة. */
export function Checkbox({ checked, onChange, label, color }: { checked: boolean; onChange: (v: boolean) => void; label: string; color?: string }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => { e.stopPropagation(); onChange(!checked); }}
      className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center"
    >
      <span
        className={cn('flex h-6 w-6 items-center justify-center rounded-full border-[1.5px] transition-colors duration-200', checked ? 'border-primary bg-primary' : 'border-muted/40')}
        style={!checked && color ? { borderColor: color } : undefined}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
          <motion.path
            d="M5 12.5l4.5 4.5L19 7.5"
            stroke="white"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          />
        </svg>
      </span>
    </button>
  );
}
