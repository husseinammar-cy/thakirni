import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronRight, Megaphone, Trash2, X } from 'lucide-react';
import { Header } from '@/app/Header';
import { db } from '@/lib/firebase';
import { useUser } from '@/hooks/useUser';
import { BottomSheet, Button, Card, Chip, EmptyState, ErrorState, IconButton, Input, ListSkeleton, Segmented, SectionTitle, Textarea, cn, useToast } from '@/components/ui';
import { shortDate } from '@/lib/dates';
import type { Announcement, Status, UserDoc } from '@/lib/types';

type U = UserDoc & { id: string };
const STATUS: Record<Status, { label: string; cls: string }> = {
  pending: { label: 'بانتظار الموافقة', cls: 'bg-warn/12 text-warn' },
  active: { label: 'نشط', cls: 'bg-primary-soft text-primary' },
  suspended: { label: 'موقوف', cls: 'bg-late/10 text-late' },
};
const fmtTs = (t: UserDoc['createdAt']) => (t ? shortDate(t.toDate()) : '—');

function useUsers() {
  const [state, setState] = useState<{ data: U[]; loading: boolean; error: boolean }>({ data: [], loading: true, error: false });
  useEffect(() => onSnapshot(query(collection(db, 'users'), orderBy('createdAt', 'desc')),
    (s) => setState({ data: s.docs.map((d) => ({ id: d.id, ...(d.data() as UserDoc) })), loading: false, error: false }),
    () => setState((x) => ({ ...x, loading: false, error: true }))), []);
  return state;
}

function StatusPill({ s }: { s: Status }) {
  return <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-[12px]', STATUS[s].cls)}>{STATUS[s].label}</span>;
}

function UserRow({ u, onClick, children }: { u: U; onClick?: () => void; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-card">
      <button onClick={onClick} className="min-w-0 flex-1 text-start">
        <div className="flex items-center gap-2"><span className="truncate font-medium">{u.name || 'بدون اسم'}</span>{u.role === 'admin' && <span className="text-[12px] text-primary">أدمن</span>}</div>
        <div className="truncate text-[13px] text-muted" dir="ltr" style={{ textAlign: 'right' }}>{u.email}</div>
        <div className="mt-1 text-[12.5px] text-muted">سجّل {fmtTs(u.createdAt)} · آخر نشاط {fmtTs(u.lastActiveAt)}</div>
      </button>
      {children ?? <StatusPill s={u.status} />}
    </div>
  );
}

function Students({ users, me }: { users: U[]; me: string }) {
  const toast = useToast();
  const [sel, setSel] = useState<U | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const pending = users.filter((u) => u.status === 'pending');
  const others = users.filter((u) => u.status !== 'pending' && (filter === 'all' || u.status === filter));
  const set = (u: U, data: Partial<UserDoc>) => updateDoc(doc(db, 'users', u.id), data).catch(() => toast('تعذّر التحديث'));
  const remove = (u: U) => deleteDoc(doc(db, 'users', u.id)).then(() => toast('حُذف الحساب')).catch(() => toast('تعذّر الحذف'));
  const close = () => { setSel(null); setConfirm(false); };
  const live = sel ? users.find((u) => u.id === sel.id) ?? null : null;

  return (
    <>
      {pending.length > 0 && (
        <>
          <SectionTitle action={<span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-warn px-2 text-[12px] font-medium text-white">{pending.length}</span>}>طلبات التسجيل الجديدة</SectionTitle>
          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {pending.map((u) => (
                <motion.div key={u.id} layout exit={{ opacity: 0, height: 0 }}>
                  <UserRow u={u} onClick={() => setSel(u)}>
                    <div className="flex shrink-0 gap-1.5">
                      <button aria-label="رفض" onClick={() => remove(u)} className="flex h-11 w-11 items-center justify-center rounded-full bg-late/10 text-late"><X size={18} /></button>
                      <button aria-label="قبول" onClick={() => set(u, { status: 'active' })} className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white dark:text-[#141517]"><Check size={18} /></button>
                    </div>
                  </UserRow>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}
      <SectionTitle>الطلاب</SectionTitle>
      <div className="mb-3 flex gap-2">
        {(['all', 'active', 'suspended'] as const).map((f) => <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>{f === 'all' ? 'الكل' : STATUS[f].label}</Chip>)}
      </div>
      <div className="space-y-2">
        {others.length === 0 ? <EmptyState emoji="👥" title="لا يوجد طلاب هنا" /> : others.map((u) => <UserRow key={u.id} u={u} onClick={() => setSel(u)} />)}
      </div>

      <BottomSheet open={!!live} onClose={close} title={live?.name || 'الحساب'}>
        {live && (
          <div className="space-y-2 pb-2">
            <div className="mb-3 flex items-center justify-between"><span className="text-[14px] text-muted" dir="ltr">{live.email}</span><StatusPill s={live.status} /></div>
            {live.status === 'pending' && <Button block onClick={() => { set(live, { status: 'active' }); close(); }}>قبول</Button>}
            {live.status === 'active' && live.id !== me && <Button block variant="soft" onClick={() => set(live, { status: 'suspended' })}>إيقاف الحساب</Button>}
            {live.status === 'suspended' && <Button block onClick={() => set(live, { status: 'active' })}>إعادة التفعيل</Button>}
            {live.id !== me && (live.role === 'admin'
              ? <Button block variant="soft" onClick={() => set(live, { role: 'student' })}>إزالة صلاحية الأدمن</Button>
              : live.status === 'active' && <Button block variant="soft" onClick={() => set(live, { role: 'admin' })}>ترقية إلى أدمن</Button>)}
            {live.id !== me && (confirm
              ? <div className="rounded-2xl bg-late/10 p-4"><p className="mb-3 text-[14px] text-late">سيُحذف ملف الطالب ولن يستطيع استخدام التطبيق إلا بطلب تسجيل جديد. متأكد؟</p><div className="flex gap-2"><Button block variant="danger" className="bg-late text-white" onClick={() => { remove(live); close(); }}>نعم، احذف</Button><Button variant="ghost" onClick={() => setConfirm(false)}>إلغاء</Button></div></div>
              : <Button block variant="danger" onClick={() => setConfirm(true)}><Trash2 size={18} />{live.status === 'pending' ? 'رفض الطلب' : 'حذف الحساب'}</Button>)}
          </div>
        )}
      </BottomSheet>
    </>
  );
}

function Announcements({ me }: { me: string }) {
  const toast = useToast();
  const [list, setList] = useState<Announcement[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState<'normal' | 'important'>('normal');
  useEffect(() => onSnapshot(query(collection(db, 'announcements'), orderBy('createdAt', 'desc')), (s) => setList(s.docs.map((d) => ({ id: d.id, ...d.data() }) as Announcement))), []);
  const send = () => {
    if (!title.trim() || !body.trim()) return;
    addDoc(collection(db, 'announcements'), { title: title.trim(), body: body.trim(), priority, createdAt: serverTimestamp(), createdBy: me })
      .then(() => toast('أُرسل الإعلان لكل الطلاب النشطين')).catch(() => toast('تعذّر الإرسال'));
    setTitle(''); setBody(''); setPriority('normal');
  };
  return (
    <>
      <SectionTitle>إعلان جديد</SectionTitle>
      <Card className="space-y-4">
        <Input id="a-title" label="العنوان" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea id="a-body" label="النص" value={body} onChange={(e) => setBody(e.target.value)} rows={3} />
        <Segmented value={priority} onChange={setPriority} options={[{ value: 'normal', label: 'عادي' }, { value: 'important', label: 'مهم' }]} />
        <Button block onClick={send} disabled={!title.trim() || !body.trim()}><Megaphone size={18} />إرسال</Button>
      </Card>
      <SectionTitle>الإعلانات السابقة</SectionTitle>
      <div className="space-y-2">
        {list.length === 0 ? <EmptyState emoji="📢" title="لا إعلانات بعد" /> : list.map((a) => (
          <div key={a.id} className="flex items-start gap-3 rounded-2xl bg-card p-4 shadow-card">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2"><span className="font-medium">{a.title}</span>{a.priority === 'important' && <span className="rounded-full bg-warn/12 px-2 text-[12px] text-warn">مهم</span>}</div>
              <p className="mt-1 whitespace-pre-line text-[14px] text-muted">{a.body}</p>
              <p className="mt-1 text-[12px] text-muted">{a.createdAt ? shortDate(a.createdAt.toDate()) : 'الآن'}</p>
            </div>
            <IconButton label="حذف الإعلان" onClick={() => deleteDoc(doc(db, 'announcements', a.id))}><Trash2 size={18} strokeWidth={1.75} /></IconButton>
          </div>
        ))}
      </div>
    </>
  );
}

function Stats({ users }: { users: U[] }) {
  const s = useMemo(() => {
    const weekAgo = Date.now() - 7 * 86400_000;
    const students = users.filter((u) => u.status !== 'pending');
    return [
      { label: 'الطلاب', value: students.length },
      { label: 'نشطون خلال 7 أيام', value: users.filter((u) => (u.lastActiveAt?.toMillis() ?? 0) > weekAgo).length },
      { label: 'المشاريع', value: users.reduce((n, u) => n + Math.max(0, u.stats?.projectsCount ?? 0), 0) },
      { label: 'الامتحانات', value: users.reduce((n, u) => n + Math.max(0, u.stats?.examsCount ?? 0), 0) },
      { label: 'المهام', value: users.reduce((n, u) => n + Math.max(0, u.stats?.tasksCount ?? 0), 0) },
      { label: 'بانتظار الموافقة', value: users.filter((u) => u.status === 'pending').length },
    ];
  }, [users]);
  return (
    <>
      <SectionTitle>الإحصائيات</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        {s.map((x) => (
          <Card key={x.label} className="p-4">
            <div className="text-[28px] font-semibold tabular leading-none">{x.value}</div>
            <div className="mt-2 text-[13.5px] text-muted">{x.label}</div>
          </Card>
        ))}
      </div>
      <p className="mt-4 px-1 text-[13px] text-muted">أعداد فقط — لا يمكن للمشرف الاطلاع على محتوى بيانات الطلاب.</p>
    </>
  );
}

export default function AdminPage() {
  const nav = useNavigate();
  const { user } = useUser();
  const users = useUsers();
  const [tab, setTab] = useState<'students' | 'ann' | 'stats'>('students');
  const pendingCount = users.data.filter((u) => u.status === 'pending').length;
  return (
    <>
      <Header title="لوحة الإدارة" leading={<IconButton label="رجوع" onClick={() => nav(-1)} className="-ms-2"><ChevronRight size={24} /></IconButton>} />
      <Segmented value={tab} onChange={setTab} options={[{ value: 'students', label: pendingCount ? `الطلاب (${pendingCount})` : 'الطلاب' }, { value: 'ann', label: 'الإعلانات' }, { value: 'stats', label: 'الإحصائيات' }]} />
      {users.error ? <ErrorState /> : users.loading ? <div className="mt-6"><ListSkeleton /></div> : (
        tab === 'students' ? <Students users={users.data} me={user!.uid} /> : tab === 'ann' ? <Announcements me={user!.uid} /> : <Stats users={users.data} />
      )}
    </>
  );
}
