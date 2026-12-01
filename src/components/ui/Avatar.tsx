import { cn } from './cn';
const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('‌'); // فاصل يمنع اتصال الحرفين العربيين
export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn('inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary-soft text-[12px] font-medium text-primary ring-2 ring-card', className)} title={name}>
      {initials(name)}
    </span>
  );
}
export function AvatarStack({ names, max = 3 }: { names: string[]; max?: number }) {
  if (!names.length) return null;
  return (
    <div className="flex -space-x-2 space-x-reverse">
      {names.slice(0, max).map((n, i) => <Avatar key={i} name={n} />)}
      {names.length > max && <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-soft text-[11px] text-muted ring-2 ring-card">+{names.length - max}</span>}
    </div>
  );
}
