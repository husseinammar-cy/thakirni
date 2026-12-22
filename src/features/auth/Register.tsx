import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button, Input } from '@/components/ui';
import { AuthShell, FormError, authError } from './AuthShell';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(undefined); setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: name.trim() });
      // مستند المستخدم (نشط مباشرة) يُنشأ تلقائياً في AuthProvider
    } catch (x) { setErr(authError(x)); setBusy(false); }
  };

  return (
    <AuthShell title="حساب جديد" subtitle="دقيقة واحدة وتبدأ بتنظيم دراستك" footer={<>لديك حساب؟ <Link to="/login" className="font-medium text-primary">تسجيل الدخول</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <Input id="name" label="الاسم" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
        <Input id="email" label="البريد الإلكتروني" type="email" inputMode="email" autoComplete="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input id="password" label="كلمة المرور (6 أحرف على الأقل)" type="password" autoComplete="new-password" dir="ltr" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
        <FormError text={err} />
        <Button block type="submit" disabled={busy}>{busy ? 'جارٍ الإنشاء…' : 'إنشاء الحساب'}</Button>
      </form>
    </AuthShell>
  );
}
