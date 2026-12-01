import { useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, onSnapshot, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { DEFAULT_SETTINGS, type UserDoc } from '@/lib/types';
import { UserContext } from '@/hooks/useUser';
import { session } from '@/lib/db';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserDoc | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => onAuthStateChanged(auth, (u) => {
    setUser(u);
    if (!u) { setProfile(null); setLoading(false); }
  }), []);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const ref = doc(db, 'users', user.uid);
    let touched = false;
    return onSnapshot(ref, (snap) => {
      if (!snap.exists()) {
        if (snap.metadata.fromCache || session.deleting) return; // انتظر الخادم قبل الإنشاء
        // مستند جديد: حساب بانتظار موافقة الأدمن
        const fresh = {
          name: user.displayName || '', email: user.email || '', role: 'student', status: 'pending',
          createdAt: serverTimestamp(), lastActiveAt: serverTimestamp(), onboarded: false,
          settings: DEFAULT_SETTINGS, stats: { projectsCount: 0, examsCount: 0, tasksCount: 0 }, fcmTokens: [],
        };
        setDoc(ref, fresh).catch(console.error);
        return;
      }
      const data = snap.data() as UserDoc;
      setProfile({ ...data, settings: { ...DEFAULT_SETTINGS, ...data.settings } });
      setLoading(false);
      if (!touched && data.status === 'active') {
        touched = true;
        updateDoc(ref, { lastActiveAt: serverTimestamp() }).catch(() => {});
      }
    }, (err) => { console.error(err); setLoading(false); });
  }, [user]);

  return (
    <UserContext.Provider value={{ user, profile, loading, isAdmin: profile?.role === 'admin' && profile.status === 'active' }}>
      {children}
    </UserContext.Provider>
  );
}
