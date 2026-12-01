import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { updateDoc } from 'firebase/firestore';
import { Bell, X } from 'lucide-react';
import { useUser } from '@/hooks/useUser';
import { useCollection } from '@/hooks/useCollection';
import { addItem, removeItem, userRef } from '@/lib/db';
import { requestNotifications } from '@/lib/notifications';
import { registerFcmToken } from '@/lib/fcm';
import { Button, Input, SubjectTag } from '@/components/ui';
import { SubjectForm } from '@/features/schedule/SubjectForm';
import { Logo } from '@/app/Logo';
import type { Subject } from '@/lib/types';

const STEPS = ['اسمك', 'موادك', 'التذكيرات'];

export default function Onboarding() {
  const { user, profile } = useUser();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile?.name || user?.displayName || '');
  const subjects = useCollection<Subject>('subjects');

  const finish = async (notifications: boolean) => {
    await updateDoc(userRef(), { name: name.trim(), onboarded: true, 'settings.notifications': notifications });
    if (notifications) registerFcmToken().catch(() => {});
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-[440px] flex-col px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-[calc(32px+env(safe-area-inset-top))]">
      <div className="mb-8 flex items-center gap-3">
        <Logo size={36} />
        <div className="flex flex-1 gap-1.5" aria-label={`الخطوة ${step + 1} من 3`}>
          {STEPS.map((s, i) => <div key={s} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= step ? 'bg-primary' : 'bg-soft'}`} />)}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.2 }} className="flex flex-1 flex-col">
          {step === 0 && (
            <>
              <h1 className="text-[24px]">أهلاً بك 👋</h1>
              <p className="mb-6 mt-1 text-muted">تم قبول حسابك. بماذا نناديك؟</p>
              <Input id="ob-name" label="الاسم" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
              <div className="flex-1" />
              <Button block disabled={!name.trim()} onClick={() => setStep(1)}>التالي</Button>
            </>
          )}
          {step === 1 && (
            <>
              <h1 className="text-[24px]">أضف موادك</h1>
              <p className="mb-5 mt-1 text-muted">يمكنك تعديلها لاحقاً من شاشة الجدول.</p>
              {subjects.data.length > 0 && (
                <div className="mb-5 flex flex-wrap gap-2">
                  {subjects.data.map((s) => (
                    <span key={s.id} className="inline-flex items-center gap-1">
                      <SubjectTag subject={s} />
                      <button aria-label={`حذف ${s.name}`} onClick={() => removeItem('subjects', s.id)} className="flex h-8 w-8 items-center justify-center text-muted"><X size={14} /></button>
                    </span>
                  ))}
                </div>
              )}
              <div className="rounded-2xl bg-card p-4 shadow-card">
                <SubjectForm submitLabel="إضافة المادة" onSubmit={(s) => addItem('subjects', s)} />
              </div>
              <div className="min-h-6 flex-1" />
              <div className="flex gap-2 pt-4">
                <Button variant="soft" onClick={() => setStep(0)}>السابق</Button>
                <Button block onClick={() => setStep(2)}>{subjects.data.length ? 'التالي' : 'تخطّي الآن'}</Button>
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <div className="mx-auto mb-6 mt-4 flex h-24 w-24 items-center justify-center rounded-full bg-primary-soft text-primary"><Bell size={40} strokeWidth={1.5} /></div>
              <h1 className="text-center text-[24px]">لا تفوّت موعداً</h1>
              <p className="mt-2 text-center text-muted">نذكّرك قبل المحاضرات، ومواعيد التسليم، والامتحانات. سنطلب إذن الإشعارات من جهازك.</p>
              <p className="mt-4 rounded-2xl bg-soft px-4 py-3 text-[14px] text-muted">على الآيفون تصل التذكيرات بعد إضافة التطبيق للشاشة الرئيسية. أبقِ التطبيق في الخلفية لضمان وصولها.</p>
              <div className="flex-1" />
              <div className="space-y-2 pt-6">
                <Button block onClick={async () => finish(await requestNotifications())}>تفعيل الإشعارات</Button>
                <Button block variant="ghost" onClick={() => finish(false)}>لاحقاً</Button>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
