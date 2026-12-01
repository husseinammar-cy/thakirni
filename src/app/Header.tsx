import type { ReactNode } from 'react';

export function Header({ title, subtitle, actions, leading }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; leading?: ReactNode }) {
  return (
    <header className="flex items-start justify-between gap-3 pb-2 pt-[calc(16px+env(safe-area-inset-top))]">
      <div className="flex min-w-0 items-center gap-1">
        {leading}
        <div className="min-w-0">
          <h1 className="truncate text-[22px]">{title}</h1>
          {subtitle && <p className="text-[14px] text-muted">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="-me-2 flex shrink-0 items-center">{actions}</div>}
    </header>
  );
}
