import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from './cn';

type Variant = 'primary' | 'soft' | 'ghost' | 'danger';
const styles: Record<Variant, string> = {
  primary: 'bg-primary text-white dark:text-[#141517] active:opacity-90',
  soft: 'bg-soft text-ink active:bg-soft/70',
  ghost: 'text-muted active:bg-soft',
  danger: 'bg-late/10 text-late active:bg-late/15',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: Variant; block?: boolean; small?: boolean }

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ variant = 'primary', block, small, className, ...p }, ref) => (
  <button
    ref={ref}
    {...p}
    className={cn(
      'inline-flex select-none items-center justify-center gap-2 rounded-2xl font-medium transition-[opacity,background-color,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
      small ? 'h-10 px-4 text-[15px]' : 'h-12 px-5',
      block && 'w-full',
      styles[variant],
      className,
    )}
  />
));

export function IconButton({ className, label, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      {...p}
      className={cn('inline-flex h-11 w-11 items-center justify-center rounded-full text-muted transition-colors duration-150 active:bg-soft', className)}
    />
  );
}
