import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

export function EmptyState({ emoji = '☕', title, hint, action }: { emoji?: string; title: string; hint?: string; action?: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-soft text-3xl">{emoji}</div>
      <p className="font-medium">{title}</p>
      {hint && <p className="mt-1 text-[14px] text-muted">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-late/10 text-2xl">🌧️</div>
      <p className="font-medium">تعذّر تحميل البيانات</p>
      <p className="mt-1 text-[14px] text-muted">تأكد من الاتصال ثم حاول مرة أخرى.</p>
      {onRetry && <button onClick={onRetry} className="mt-4 text-[15px] text-primary">إعادة المحاولة</button>}
    </div>
  );
}
