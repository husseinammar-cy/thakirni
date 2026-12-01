import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Timestamp } from 'firebase/firestore';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, MessageCircle, Plus, Trash2, X } from 'lucide-react';
import { Header } from '@/app/Header';
import { useData } from '@/app/DataProvider';
import { Avatar, Button, Card, Checkbox, EmptyState, IconButton, Input, Segmented, SectionTitle, Skeleton, SubjectTag, Textarea, cn, useToast } from '@/components/ui';
import { SubjectPicker } from '@/features/schedule/SubjectPicker';
import { useAutosave } from '@/hooks/useAutosave';
import { removeItem, restoreItem, updateItem } from '@/lib/db';
import { dateInput, daysLabel, daysUntil, urgencyClass } from '@/lib/dates';
import type { Project, ProjectStatus, ProjectType, Subtask, Teammate } from '@/lib/types';
import { RemindersEditor } from './RemindersEditor';
import { STATUS_LABEL, TYPE_LABEL, combine } from './meta';

const uid = () => Math.random().toString(36).slice(2, 10);
const waLink = (phone: string) => `https://wa.me/${phone.replace(/[^\d]/g, '').replace(/^00/, '')}`;

export default function ProjectDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { projects, subjectById } = useData();
  const p = projects.data.find((x) => x.id === id);

  if (projects.loading) return <div className="space-y-3 pt-20"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-40" /></div>;
  if (!p) return <><Back onClick={() => nav('/projects')} /><EmptyState emoji="🔍" title="العنصر غير موجود" hint="ربما حُذف." /></>;
  return <Detail key={p.id} p={p} subjectName={subjectById.get(p.subjectId)?.name} />;
}

function Back({ onClick }: { onClick: () => void }) {
  return <Header title="" leading={<IconButton label="رجوع" onClick={onClick} className="-ms-2"><ChevronRight size={24} /></IconButton>} />;
}

function Detail({ p }: { p: Project; subjectName?: string }) {
  const nav = useNavigate();
  const toast = useToast();
  const { subjectById } = useData();
  const up = (data: Partial<Project> | Record<string, unknown>) => updateItem('projects', p.id, data);
  const title = useAutosave(p.title, (v) => v.trim() && up({ title: v.trim() }));
  const notes = useAutosave(p.notes ?? '', (v) => up({ notes: v }));
  const [newTask, setNewTask] = useState('');
  const [mate, setMate] = useState<Teammate>({ name: '', phone: '' });
  const [editMeta, setEditMeta] = useState(false);

  const due = p.dueAt?.toDate() ?? new Date();
  const n = daysUntil(due);
  const subtasks = p.subtasks ?? [];
  const doneCount = subtasks.filter((s) => s.done).length;

  const setSubtasks = (s: Subtask[]) => up({ subtasks: s });
  const addSubtask = () => { if (!newTask.trim()) return; setSubtasks([...subtasks, { id: uid(), text: newTask.trim(), done: false }]); setNewTask(''); };
  const addMate = () => { if (!mate.name.trim()) return; up({ teammates: [...(p.teammates ?? []), { name: mate.name.trim(), ...(mate.phone?.trim() ? { phone: mate.phone.trim() } : {}) }] }); setMate({ name: '', phone: '' }); };

  const del = () => {
    const { id, ...data } = p;
    removeItem('projects', id); nav('/projects', { replace: true });
    toast('حُذف العنصر', { label: 'تراجع', run: () => restoreItem('projects', id, data) });
  };

  return (
    <>
      <Header
        title=""
        leading={<IconButton label="رجوع" onClick={() => nav(-1)} className="-ms-2"><ChevronRight size={24} /></IconButton>}
        actions={<IconButton label="حذف" onClick={del}><Trash2 size={20} strokeWidth={1.75} /></IconButton>}
      />
      <input
        aria-label="العنوان" value={title.value} onChange={(e) => title.onChange(e.target.value)}
        className="w-full bg-transparent text-[24px] font-semibold leading-snug outline-none"
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <SubjectTag subject={subjectById.get(p.subjectId)} />
        <span className="rounded-full bg-soft px-2.5 py-0.5 text-[13px] text-muted">{TYPE_LABEL[p.type]}</span>
        <span className={cn('text-[14px] font-medium', urgencyClass(n))}>{p.status === 'submitted' ? 'تم التسليم' : daysLabel(n)}</span>
        <button className="text-[14px] text-primary" onClick={() => setEditMeta((v) => !v)}>{editMeta ? 'إخفاء' : 'تعديل'}</button>
      </div>

      <AnimatePresence initial={false}>
        {editMeta && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="mt-4 space-y-4 rounded-2xl bg-card p-4 shadow-card">
              <Segmented<ProjectType> value={p.type} onChange={(v) => up({ type: v })} options={[{ value: 'project', label: 'مشروع' }, { value: 'report', label: 'تقرير' }, { value: 'homework', label: 'واجب' }]} />
              <SubjectPicker value={p.subjectId || null} onChange={(v) => up({ subjectId: v ?? '' })} optional />
              <div className="grid grid-cols-2 gap-3">
                <Input id="d-date" label="الموعد" type="date" value={dateInput(due)} onChange={(e) => e.target.value && up({ dueAt: Timestamp.fromDate(combine(e.target.value, `${due.getHours()}:${due.getMinutes()}`)) })} />
                <Input id="d-time" label="الساعة" type="time" value={`${String(due.getHours()).padStart(2, '0')}:${String(due.getMinutes()).padStart(2, '0')}`} onChange={(e) => e.target.value && up({ dueAt: Timestamp.fromDate(combine(dateInput(due), e.target.value)) })} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SectionTitle>الحالة</SectionTitle>
      <div className="grid grid-cols-4 gap-1 rounded-2xl bg-soft p-1">
        {(Object.keys(STATUS_LABEL) as ProjectStatus[]).map((s) => (
          <button key={s} onClick={() => up({ status: s })} className={cn('h-10 rounded-xl text-[13.5px] transition-colors duration-150', p.status === s ? 'bg-card font-medium text-ink shadow-card' : 'text-muted')}>{STATUS_LABEL[s]}</button>
        ))}
      </div>

      <SectionTitle action={<span className="text-[13px] text-muted">{notes.saved ? 'محفوظ' : 'جارٍ الحفظ…'}</span>}>ملاحظات</SectionTitle>
      <Textarea aria-label="ملاحظات" value={notes.value} onChange={(e) => notes.onChange(e.target.value)} placeholder="اكتب أي شيء… المتطلبات، الروابط، الأفكار" rows={5} />

      <SectionTitle action={subtasks.length ? <span className="text-[13px] tabular text-muted">{doneCount}/{subtasks.length}</span> : undefined}>المهام الفرعية</SectionTitle>
      <Card className="p-2">
        <AnimatePresence initial={false}>
          {subtasks.map((s) => (
            <motion.div key={s.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className="flex min-h-[48px] items-center gap-2 px-2">
              <Checkbox checked={s.done} label={s.text} onChange={(v) => setSubtasks(subtasks.map((x) => (x.id === s.id ? { ...x, done: v } : x)))} />
              <span className={cn('flex-1 transition-colors duration-200', s.done && 'text-muted line-through decoration-muted/50')}>{s.text}</span>
              <button aria-label="حذف" onClick={() => setSubtasks(subtasks.filter((x) => x.id !== s.id))} className="flex h-10 w-10 items-center justify-center text-muted/60"><X size={16} /></button>
            </motion.div>
          ))}
        </AnimatePresence>
        <div className="flex items-center gap-2 px-2">
          <Plus size={20} className="mx-1 shrink-0 text-muted" />
          <input value={newTask} onChange={(e) => setNewTask(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addSubtask()} onBlur={addSubtask} placeholder="أضف مهمة فرعية" className="h-12 flex-1 bg-transparent outline-none placeholder:text-muted/70" />
        </div>
      </Card>

      <SectionTitle>زملاء التيم</SectionTitle>
      <Card className="space-y-1 p-2">
        {(p.teammates ?? []).map((t, i) => (
          <div key={i} className="flex min-h-[52px] items-center gap-3 px-2">
            <Avatar name={t.name} className="h-9 w-9 ring-0" />
            <div className="min-w-0 flex-1"><div className="truncate">{t.name}</div>{t.phone && <div dir="ltr" className="text-end text-[13px] text-muted">{t.phone}</div>}</div>
            {t.phone && <a href={waLink(t.phone)} target="_blank" rel="noopener noreferrer" aria-label={`واتساب ${t.name}`} className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366]/12 text-[#1f9e50]"><MessageCircle size={18} /></a>}
            <button aria-label="إزالة" onClick={() => up({ teammates: p.teammates.filter((_, j) => j !== i) })} className="flex h-10 w-10 items-center justify-center text-muted/60"><X size={16} /></button>
          </div>
        ))}
        <div className="grid grid-cols-[1fr_1fr_auto] gap-2 p-1">
          <input value={mate.name} onChange={(e) => setMate({ ...mate, name: e.target.value })} placeholder="الاسم" className="h-11 min-w-0 rounded-xl bg-soft px-3 outline-none" />
          <input value={mate.phone} onChange={(e) => setMate({ ...mate, phone: e.target.value })} placeholder="الهاتف (اختياري)" type="tel" inputMode="tel" dir="ltr" className="h-11 min-w-0 rounded-xl bg-soft px-3 text-end outline-none" />
          <Button small variant="soft" onClick={addMate} aria-label="إضافة زميل" className="h-11 px-3"><Plus size={18} /></Button>
        </div>
      </Card>

      <SectionTitle>تذكير قبل الموعد</SectionTitle>
      <Card><RemindersEditor hideLabel value={p.reminders ?? []} onChange={(v) => up({ reminders: v })} /></Card>
    </>
  );
}
