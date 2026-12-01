import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Logo } from '@/app/Logo';
import { Credit } from '@/app/Credit';

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[420px] flex-col px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-[calc(48px+env(safe-area-inset-top))]">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="flex-1">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size={60} />
          <h1 className="mt-4 text-[24px]">{title}</h1>
          {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
        </div>
        {children}
        {footer && <div className="mt-6 text-center text-[15px] text-muted">{footer}</div>}
      </motion.div>
      <div className="mt-10 flex justify-center"><Credit small /></div>
    </div>
  );
}

const MESSAGES: Record<string, string> = {
  'auth/invalid-email': 'صيغة البريد الإلكتروني غير صحيحة.',
  'auth/invalid-credential': 'البريد أو كلمة المرور غير صحيحة.',
  'auth/wrong-password': 'البريد أو كلمة المرور غير صحيحة.',
  'auth/user-not-found': 'لا يوجد حساب بهذا البريد.',
  'auth/email-already-in-use': 'هذا البريد مسجّل مسبقاً.',
  'auth/weak-password': 'كلمة المرور قصيرة، استخدم 6 أحرف على الأقل.',
  'auth/too-many-requests': 'محاولات كثيرة، انتظر قليلاً ثم حاول مجدداً.',
  'auth/network-request-failed': 'لا يوجد اتصال بالإنترنت.',
  'auth/missing-password': 'اكتب كلمة المرور.',
};
export const authError = (e: unknown) => MESSAGES[(e as { code?: string })?.code ?? ''] ?? 'حدث خطأ غير متوقع، حاول مرة أخرى.';

export function FormError({ text }: { text?: string }) {
  if (!text) return null;
  return <p role="alert" className="rounded-2xl bg-late/10 px-4 py-3 text-[14px] text-late">{text}</p>;
}
