import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button, Input } from '@/components/ui';
import { AuthShell, FormError, authError } from './AuthShell';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(undefined); setBusy(true);
    try { await signInWithEmailAndPassword(auth, email.trim(), password); }
    catch (x) { setErr(authError(x)); setBusy(false); }
  };

  return (
    <AuthShell title="ذكّرني" subtitle="دراستك مرتّبة وهادئة" footer={<>ليس لديك حساب؟ <Link to="/register" className="font-medium text-primary">إنشاء حساب</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <Input id="email" label="البريد الإلكتروني" type="email" inputMode="email" autoComplete="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input id="password" label="كلمة المرور" type="password" autoComplete="current-password" dir="ltr" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <div className="flex justify-start px-1"><Link to="/forgot" className="text-[14px] text-muted">نسيت كلمة المرور؟</Link></div>
        <FormError text={err} />
        <Button block type="submit" disabled={busy}>{busy ? 'جارٍ الدخول…' : 'دخول'}</Button>
      </form>
    </AuthShell>
  );
}
