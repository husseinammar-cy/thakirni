import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useUser } from '@/hooks/useUser';
import { Button } from '@/components/ui';
import { AuthShell } from './AuthShell';

export default function Pending() {
  const { profile } = useUser();
  const suspended = profile?.status === 'suspended';
  return (
    <AuthShell
      title={suspended ? 'الحساب موقوف' : 'حسابك قيد المراجعة'}
      subtitle={suspended ? 'تواصل مع المشرف لإعادة تفعيله.' : 'سيصلك إشعار عند القبول. يمكنك إغلاق التطبيق والعودة لاحقاً.'}
    >
      <div className="flex flex-col items-center gap-6">
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-primary-soft text-5xl">{suspended ? '🌙' : '⏳'}</div>
        {!suspended && <p className="px-4 text-center text-[14px] text-muted">هذه الشاشة تتحدّث تلقائياً فور موافقة المشرف.</p>}
        <Button variant="ghost" onClick={() => signOut(auth)}>تسجيل الخروج</Button>
      </div>
    </AuthShell>
  );
}
