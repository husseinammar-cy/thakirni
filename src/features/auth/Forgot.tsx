import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button, Input } from '@/components/ui';
import { AuthShell, FormError, authError } from './AuthShell';

export default function Forgot() {
  const [email, setEmail] = useState('');
  const [err, setErr] = useState<string>();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(undefined); setBusy(true);
    try { await sendPasswordResetEmail(auth, email.trim()); setSent(true); }
    catch (x) { setErr(authError(x)); }
    setBusy(false);
  };

  return (
    <AuthShell title="استعادة كلمة المرور" subtitle="سنرسل لك رابطاً لتعيين كلمة جديدة" footer={<Link to="/login" className="font-medium text-primary">العودة لتسجيل الدخول</Link>}>
      {sent ? (
        <p className="rounded-2xl bg-primary-soft px-4 py-4 text-center text-primary">أرسلنا الرابط إلى بريدك. تفقّد صندوق الوارد (والرسائل غير المرغوبة).</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Input id="email" label="البريد الإلكتروني" type="email" inputMode="email" autoComplete="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <FormError text={err} />
          <Button block type="submit" disabled={busy}>إرسال الرابط</Button>
        </form>
      )}
    </AuthShell>
  );
}
