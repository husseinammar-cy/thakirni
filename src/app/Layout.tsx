import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { TabBar } from './TabBar';
import { DataProvider } from './DataProvider';
import { ListSkeleton } from '@/components/ui';
import { InstallCard } from '@/features/install/InstallCard';
import { ReminderScheduler } from '@/features/settings/ReminderScheduler';
import { AnnouncementWatcher } from '@/features/announcements/useAnnouncements';

export function Layout() {
  return (
    <DataProvider>
      <ReminderScheduler />
      <AnnouncementWatcher />
      <main className="mx-auto min-h-dvh max-w-[480px] px-5 pb-[calc(96px+env(safe-area-inset-bottom))]">
        <Suspense fallback={<div className="pt-20"><ListSkeleton /></div>}>
          <Outlet />
        </Suspense>
      </main>
      <InstallCard />
      <TabBar />
    </DataProvider>
  );
}
