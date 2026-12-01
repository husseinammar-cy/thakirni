import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from 'react';
import { cn } from './cn';

const base = 'w-full rounded-2xl bg-soft px-4 text-[16px] text-ink placeholder:text-muted/70 outline-none transition-shadow duration-150 focus:ring-2 focus:ring-primary/30';

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block px-1 text-[14px] text-muted">{children}</label>;
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label?: string }>(
  ({ label, className, id, ...p }, ref) => (
    <div className={className}>
      {label && <Label htmlFor={id}>{label}</Label>}
      <input ref={ref} id={id} {...p} className={cn(base, 'h-12')} />
    </div>
  ),
);

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }>(
  ({ label, className, id, ...p }, ref) => (
    <div className={className}>
      {label && <Label htmlFor={id}>{label}</Label>}
      <textarea ref={ref} id={id} rows={4} {...p} className={cn(base, 'min-h-[96px] resize-none py-3 leading-[1.7]')} />
    </div>
  ),
);

export function Select({ label, className, id, children, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <div className={className}>
      {label && <Label htmlFor={id}>{label}</Label>}
      <select id={id} {...p} className={cn(base, 'h-12 appearance-none bg-[length:0]')}>{children}</select>
    </div>
  );
}
