import { NavLink } from 'react-router-dom';
import { Home, CalendarDays, FolderOpen, GraduationCap, ListChecks } from 'lucide-react';
import { cn } from '@/components/ui';

const tabs = [
  { to: '/', label: 'اليوم', icon: Home, end: true },
  { to: '/schedule', label: 'الجدول', icon: CalendarDays },
  { to: '/projects', label: 'المشاريع', icon: FolderOpen },
  { to: '/exams', label: 'الامتحانات', icon: GraduationCap },
  { to: '/tasks', label: 'المهام', icon: ListChecks },
];

export function TabBar() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 bg-card/90 pb-safe backdrop-blur-md" aria-label="التنقل الرئيسي">
      <div className="mx-auto flex max-w-[480px] items-stretch justify-around px-2">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => cn('flex h-16 flex-1 flex-col items-center justify-center gap-0.5 transition-colors duration-150', isActive ? 'text-primary' : 'text-muted')}>
            {({ isActive }) => (
              <>
                <span className={cn('flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-200', isActive && 'bg-primary-soft')}>
                  <Icon size={21} strokeWidth={isActive ? 2 : 1.6} />
                </span>
                <span className={cn('text-[11.5px] leading-none', isActive && 'font-medium')}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
