import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export function Chip({ active, className, children, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      {...p}
      className={cn(
        'inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[14px] transition-colors duration-150',
        active ? 'bg-primary text-white dark:text-[#141517]' : 'bg-card text-muted shadow-card ring-1 ring-inset ring-ink/[0.07]',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function ChipRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1', className)}>{children}</div>;
}

export function Segmented<T extends string | number>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-2xl bg-soft p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn('h-10 flex-1 rounded-xl text-[14px] transition-colors duration-150', value === o.value ? 'bg-card font-medium text-ink shadow-card' : 'text-muted')}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
