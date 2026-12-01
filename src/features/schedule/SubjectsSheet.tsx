import { useState } from 'react';
import { ChevronLeft, Plus } from 'lucide-react';
import { BottomSheet, Button, EmptyState, useSubjectColor, useToast } from '@/components/ui';
import { useData } from '@/app/DataProvider';
import { addItem, removeItem, restoreItem, updateItem } from '@/lib/db';
import type { Subject } from '@/lib/types';
import { SubjectForm } from './SubjectForm';

function Row({ s, onClick }: { s: Subject; onClick: () => void }) {
  const c = useSubjectColor(s);
  return (
    <button onClick={onClick} className="flex min-h-[56px] w-full items-center gap-3 rounded-2xl bg-soft/60 px-4 py-2 text-start">
      <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: c.fg }} />
      <span className="min-w-0 flex-1">
        <span className="block truncate">{s.name}</span>
        {s.doctor && <span className="block truncate text-[13px] text-muted">{s.doctor}</span>}
      </span>
      <ChevronLeft size={18} className="text-muted" />
    </button>
  );
}

export function SubjectsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { subjects } = useData();
  const toast = useToast();
  const [mode, setMode] = useState<'list' | 'new' | Subject>('list');
  const close = () => { setMode('list'); onClose(); };
  const editing = typeof mode === 'object' ? mode : null;

  return (
    <BottomSheet open={open} onClose={close} title={mode === 'list' ? 'المواد' : editing ? 'تعديل المادة' : 'مادة جديدة'}>
      {mode === 'list' ? (
        <div className="space-y-2">
          {subjects.data.length === 0 && <EmptyState emoji="📚" title="لا توجد مواد بعد" hint="أضف موادك لتلوين جدولك ومشاريعك." />}
          {subjects.data.map((s) => <Row key={s.id} s={s} onClick={() => setMode(s)} />)}
          <Button variant="soft" block className="mt-3" onClick={() => setMode('new')}><Plus size={18} />إضافة مادة</Button>
        </div>
      ) : (
        <SubjectForm
          key={editing?.id ?? 'new'}
          initial={editing ?? undefined}
          onSubmit={(s) => { if (editing) updateItem('subjects', editing.id, s); else addItem('subjects', s); setMode('list'); }}
          onDelete={editing ? () => {
            const { id, ...data } = editing;
            removeItem('subjects', id); setMode('list');
            toast('حُذفت المادة', { label: 'تراجع', run: () => restoreItem('subjects', id, data) });
          } : undefined}
        />
      )}
    </BottomSheet>
  );
}
