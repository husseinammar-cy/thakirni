import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui';
import { AuthShell } from './AuthShell';

/** يظهر فقط لحساب أوقفه المشرف. */
export default function Suspended() {
  return (
    <AuthShell title="الحساب موقوف" subtitle="تواصل مع المشرف لإعادة تفعيله.">
      <div className="flex flex-col items-center gap-6">
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-primary-soft text-5xl">🌙</div>
        <Button variant="ghost" onClick={() => signOut(auth)}>تسجيل الخروج</Button>
      </div>
    </AuthShell>
  );
}
