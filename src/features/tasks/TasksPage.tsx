import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { addDays } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, SlidersHorizontal } from 'lucide-react';
import { Header } from '@/app/Header';
import { Fab } from '@/app/Fab';
import { useData } from '@/app/DataProvider';
import { useUser } from '@/hooks/useUser';
import { useWeek } from '@/hooks/useWeek';
import { useAutosave } from '@/hooks/useAutosave';
import { Button, EmptyState, ErrorState, IconButton, ListSkeleton, SectionTitle, Textarea } from '@/components/ui';
import { addItem, updateItem } from '@/lib/db';
import { db } from '@/lib/firebase';
import { shiftWeek, shortDate, weekStart } from '@/lib/dates';
import type { Task } from '@/lib/types';
import { TaskRow } from './TaskRow';
import { TaskSheet } from './TaskSheet';

function WeekNotes({ weekKey }: { weekKey: string }) {
  const { user } = useUser();
  const [remote, setRemote] = useState('');
  const ref = useMemo(() => doc(db, 'users', user!.uid, 'weekNotes', weekKey), [user, weekKey]);
  useEffect(() => onSnapshot(ref, (s) => setRemote((s.data()?.text as string) ?? '')), [ref]);
  const notes = useAutosave(remote, (text) => { setDoc(ref, { text }, { merge: true }).catch(console.error); });
  return (
    <>
      <SectionTitle action={<span className="text-[13px] text-muted">{notes.saved ? '' : 'جارٍ الحفظ…'}</span>}>ملاحظات الأسبوع</SectionTitle>
      <Textarea aria-label="ملاحظات الأسبوع" value={notes.value} onChange={(e) => notes.onChange(e.target.value)} placeholder="أفكار، أهداف الأسبوع، أشياء لا تريد نسيانها…" rows={5} className="[&_textarea]:bg-card [&_textarea]:shadow-card" />
    </>
  );
}

export default function TasksPage() {
  const week = useWeek();
  const { tasks } = useData();
  const [text, setText] = useState('');
  const [open, setOpen] = useState<Task | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const start = weekStart(week.key);
  const range = `${shortDate(start)} – ${shortDate(addDays(start, 6))}`;
  const list = useMemo(() => tasks.data.filter((t) => t.weekKey === week.key).sort((a, b) => Number(a.done) - Number(b.done) || (a.createdAt?.toMillis() ?? Date.now()) - (b.createdAt?.toMillis() ?? Date.now())), [tasks.data, week.key]);
  const leftover = useMemo(() => week.offset === 0 ? tasks.data.filter((t) => t.weekKey === shiftWeek(week.current, -1) && !t.done) : [], [tasks.data, week.offset, week.current]);
  const pending = list.filter((t) => !t.done);
  const done = list.filter((t) => t.done);

  const add = () => {
    if (!text.trim()) return;
    addItem('tasks', { title: text.trim(), weekKey: week.key, done: false, subjectId: null, dueAt: null, reminder: null });
    setText('');
  };
  const moveLeftover = () => leftover.forEach((t) => updateItem('tasks', t.id, { weekKey: week.current }));

  return (
    <>
      <Header title="المهام" subtitle={range} />
      <div className="mb-4 flex items-center justify-between rounded-2xl bg-card p-1 shadow-card">
        <IconButton label="الأسبوع السابق" onClick={week.prev}><ChevronRight size={22} /></IconButton>
        <button onClick={week.reset} className="h-11 flex-1 font-medium">{week.label}</button>
        <IconButton label="الأسبوع التالي" onClick={week.next}><ChevronLeft size={22} /></IconButton>
      </div>

      <AnimatePresence>
        {leftover.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-warn/10 px-4 py-3">
            <span className="text-[14.5px]">{leftover.length === 1 ? 'مهمة واحدة' : leftover.length === 2 ? 'مهمتان' : `${leftover.length} مهام`} من الأسبوع الماضي — نقلها؟</span>
            <Button small variant="soft" onClick={moveLeftover} className="bg-card">نقل</Button>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={(e) => { e.preventDefault(); add(); }} className="mb-4 flex items-center gap-2 rounded-2xl bg-card px-3 shadow-card">
        <Plus size={20} className="shrink-0 text-muted" />
        <input ref={inputRef} value={text} onChange={(e) => setText(e.target.value)} placeholder="أضف مهمة واضغط Enter" enterKeyHint="done" className="h-14 flex-1 bg-transparent outline-none placeholder:text-muted/70" />
        {text && <Button small type="submit">إضافة</Button>}
      </form>

      {tasks.error ? <ErrorState /> : tasks.loading ? <ListSkeleton /> : list.length === 0 ? (
        <EmptyState emoji="✨" title="لا مهام لهذا الأسبوع" hint="اكتب مهمة في الحقل أعلاه واضغط Enter" />
      ) : (
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {[...pending, ...done].map((t) => (
              <motion.div key={t.id} layout="position" initial={{ opacity: 0, y: 8 }} animate={{ opacity: t.done ? 0.6 : 1, y: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.22, opacity: { delay: t.done ? 0.25 : 0 } }}>
                <TaskRow t={t} onOpen={() => setOpen(t)} />
              </motion.div>
            ))}
          </AnimatePresence>
          {pending.length > 0 && <p className="flex items-center gap-1.5 px-1 pt-1 text-[12.5px] text-muted"><SlidersHorizontal size={12} />اضغط على المهمة لربطها بمادة أو موعد وتذكير</p>}
        </div>
      )}

      <WeekNotes key={week.key} weekKey={week.key} />
      <Fab label="إضافة مهمة" onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); inputRef.current?.focus(); }} />
      <TaskSheet task={open} onClose={() => setOpen(null)} />
    </>
  );
}
