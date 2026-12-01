import { useEffect, useState } from 'react';
import { onSnapshot, query, type QueryConstraint } from 'firebase/firestore';
import { collRef, type Coll } from '@/lib/db';
import { useUser } from './useUser';

export interface CollState<T> { data: T[]; loading: boolean; error: Error | null }

/** اشتراك حي في مجموعة فرعية للمستخدم الحالي. */
export function useCollection<T>(c: Coll, ...constraints: QueryConstraint[]): CollState<T> {
  const { user, profile } = useUser();
  const [state, setState] = useState<CollState<T>>({ data: [], loading: true, error: null });
  const active = profile?.status === 'active';
  useEffect(() => {
    if (!user || !active) return;
    const q = query(collRef(c), ...constraints);
    return onSnapshot(
      q,
      (snap) => setState({ data: snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T), loading: false, error: null }),
      (error) => setState((s) => ({ ...s, loading: false, error })),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, active, c]);
  return state;
}
