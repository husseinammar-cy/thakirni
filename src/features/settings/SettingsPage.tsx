import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateDoc } from 'firebase/firestore';
import { EmailAuthProvider, deleteUser, reauthenticateWithCredential, signOut } from 'firebase/auth';
import { ChevronLeft, ChevronRight, Download, LogOut, Shield, Trash2 } from 'lucide-react';
import { Header } from '@/app/Header';
import { useTheme } from '@/app/ThemeProvider';
import { Logo } from '@/app/Logo';
import { Credit } from '@/app/Credit';
import { BottomSheet, Button, Card, Chip, IconButton, Input, Label, Segmented, SectionTitle, cn, useToast } from '@/components/ui';
import { RemindersEditor } from '@/features/projects/RemindersEditor';
import { useUser } from '@/hooks/useUser';
import { useAutosave } from '@/hooks/useAutosave';
import { auth } from '@/lib/firebase';
import { deleteAllMyData, exportAll, session, userRef } from '@/lib/db';
import { DAY_SHORT, WEEK_ORDER } from '@/lib/dates';
import { notificationsSupported, requestNotifications, showNow } from '@/lib/notifications';
import { registerFcmToken } from '@/lib/fcm';
import type { ThemePref } from '@/lib/types';

const APP_VERSION = '1.0.0';

function Row({ children, onClick, danger }: { children: ReactNode; onClick?: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} className={cn('flex min-h-[52px] w-full items-center gap-3 px-1 text-start', danger && 'text-late')}>
      {children}
      {!danger && <ChevronLeft size={18} className="ms-auto text-muted" />}
    </button>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={cn('relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-200', checked ? 'bg-primary' : 'bg-muted/25')}>
      <span className={cn('absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-[inset-inline-start] duration-200', checked ? 'start-[24px]' : 'start-1')} />
    </button>
  );
}

export default function SettingsPage() {
  const { profile, isAdmin, user } = useUser();
  const { pref, setPref } = useTheme();
  const toast = useToast();
  const nav = useNavigate();
  const s = profile!.settings;
  const set = (data: Record<string, unknown>) => updateDoc(userRef(), data).catch(console.error);
  const name = useAutosave(profile?.name ?? '', (v) => v.trim() && set({ name: v.trim() }));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const theme = (t: ThemePref) => { setPref(t); set({ 'settings.theme': t }); };
  const toggleDay = (d: number) => set({ 'settings.studyDays': s.studyDays.includes(d) ? s.studyDays.filter((x) => x !== d) : [...s.studyDays, d] });
  const toggleNotif = async (v: boolean) => {
    if (!v) return set({ 'settings.notifications': false });
    const ok = await requestNotifications();
    set({ 'settings.notifications': ok });
    if (ok) { showNow('ذكّرني', 'تم تفعيل التذكيرات ✓', 'thk-test'); registerFcmToken().catch(() => {}); }
    else toast(notificationsSupported() ? 'الإذن مرفوض من المتصفح. فعّله من إعدادات الموقع.' : 'المتصفح لا يدعم الإشعارات. على الآيفون أضف التطبيق للشاشة الرئيسية أولاً.');
  };

  const doExport = async () => {
    const data = { exportedAt: new Date().toISOString(), profile: { name: profile?.name, email: profile?.email, settings: s }, ...(await exportAll()) };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `thakirni-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const doDelete = async () => {
    if (!user?.email) return;
    setBusy(true); setErr('');
    try {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
      await deleteAllMyData();
      await deleteUser(user);
      localStorage.clear();
    } catch (e) {
      const code = (e as { code?: string }).code;
      session.deleting = false;
      setErr(code === 'auth/invalid-credential' || code === 'auth/wrong-password' ? 'كلمة المرور غير صحيحة.' : 'تعذّر حذف الحساب، حاول مجدداً.');
      setBusy(false);
    }
  };

  return (
    <>
      <Header title="الإعدادات" leading={<IconButton label="رجوع" onClick={() => nav(-1)} className="-ms-2"><ChevronRight size={24} /></IconButton>} />

      <SectionTitle>الحساب</SectionTitle>
      <Card className="space-y-3">
        <Input id="st-name" label="الاسم" value={name.value} onChange={(e) => name.onChange(e.target.value)} />
        <p className="px-1 text-[13.5px] text-muted" dir="ltr" style={{ textAlign: 'right' }}>{profile?.email}</p>
      </Card>

      <SectionTitle>المظهر</SectionTitle>
      <Card>
        <Segmented<ThemePref> value={pref} onChange={theme} options={[{ value: 'auto', label: 'تلقائي' }, { value: 'light', label: 'فاتح' }, { value: 'dark', label: 'داكن' }]} />
      </Card>

      <SectionTitle>أيام الدراسة</SectionTitle>
      <Card>
        <div className="flex flex-wrap gap-2">{WEEK_ORDER.map((d) => <Chip key={d} active={s.studyDays.includes(d)} onClick={() => toggleDay(d)}>{DAY_SHORT[d]}</Chip>)}</div>
      </Card>

      <SectionTitle>التذكيرات</SectionTitle>
      <Card className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div><div>تفعيل الإشعارات</div><div className="text-[13px] text-muted">تذكيرات المحاضرات والمواعيد والإعلانات</div></div>
          <Switch label="تفعيل الإشعارات" checked={!!s.notifications} onChange={toggleNotif} />
        </div>
        <div>
          <Label>التذكير قبل المحاضرة</Label>
          <Segmented<number> value={s.lectureReminderMin} onChange={(v) => set({ 'settings.lectureReminderMin': v })} options={[{ value: 0, label: 'إيقاف' }, { value: 10, label: '10 د' }, { value: 15, label: '15 د' }, { value: 30, label: '30 د' }]} />
        </div>
        <div><p className="mb-2 px-1 text-[14px] font-medium">للمشاريع والواجبات</p><RemindersEditor hideLabel value={s.defaultReminders.project} onChange={(v) => set({ 'settings.defaultReminders.project': v })} /></div>
        <div><p className="mb-2 px-1 text-[14px] font-medium">للامتحانات</p><RemindersEditor hideLabel value={s.defaultReminders.exam} onChange={(v) => set({ 'settings.defaultReminders.exam': v })} /></div>
        <p className="rounded-2xl bg-soft px-4 py-3 text-[13.5px] text-muted">على الآيفون تصل التذكيرات بعد إضافة التطبيق للشاشة الرئيسية. أبقِ التطبيق في الخلفية لضمان وصولها.</p>
      </Card>

      <SectionTitle>البيانات</SectionTitle>
      <Card className="py-1">
        {isAdmin && <Row onClick={() => nav('/admin')}><Shield size={20} strokeWidth={1.6} className="text-primary" />لوحة الإدارة</Row>}
        <Row onClick={doExport}><Download size={20} strokeWidth={1.6} className="text-muted" />تصدير بياناتي (JSON)</Row>
        <Row onClick={() => signOut(auth)}><LogOut size={20} strokeWidth={1.6} className="text-muted" />تسجيل الخروج</Row>
        <Row danger onClick={() => setConfirmDelete(true)}><Trash2 size={20} strokeWidth={1.6} />حذف الحساب</Row>
      </Card>

      <div className="mt-10 flex flex-col items-center gap-2 pb-4 text-center">
        <Logo size={44} />
        <div className="font-semibold">ذكّرني</div>
        <div className="text-[13px] text-muted">الإصدار <span className="tabular">{APP_VERSION}</span></div>
        <div className="mt-2"><Credit /></div>
      </div>

      <BottomSheet open={confirmDelete} onClose={() => setConfirmDelete(false)} title="حذف الحساب" footer={<Button block variant="danger" disabled={busy || !password} onClick={doDelete}>{busy ? 'جارٍ الحذف…' : 'حذف نهائي'}</Button>}>
        <p className="mb-4 text-muted">سيُحذف حسابك وكل بياناتك (الجدول، المشاريع، الامتحانات، المهام) نهائياً ولا يمكن التراجع. اكتب كلمة المرور للتأكيد.</p>
        <Input type="password" dir="ltr" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور" />
        {err && <p role="alert" className="mt-3 text-[14px] text-late">{err}</p>}
      </BottomSheet>
    </>
  );
}
