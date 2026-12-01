import {
  collection, doc, addDoc, setDoc, updateDoc, deleteDoc, getDocs, writeBatch, increment, serverTimestamp,
  type DocumentData,
} from 'firebase/firestore';
import { db, auth } from './firebase';

export type Coll = 'subjects' | 'lectures' | 'projects' | 'exams' | 'tasks' | 'weekNotes';
const STAT: Partial<Record<Coll, string>> = { projects: 'stats.projectsCount', exams: 'stats.examsCount', tasks: 'stats.tasksCount' };

const uid = () => { const u = auth.currentUser?.uid; if (!u) throw new Error('not signed in'); return u; };
export const userRef = (id = uid()) => doc(db, 'users', id);
export const collRef = (c: Coll) => collection(db, 'users', uid(), c);
export const itemRef = (c: Coll, id: string) => doc(db, 'users', uid(), c, id);

const bump = (c: Coll, by: number) => {
  const field = STAT[c];
  if (field) updateDoc(userRef(), { [field]: increment(by) }).catch(() => {});
};

// الكتابات لا تُنتظر عمداً: Firestore يحدّث الذاكرة المحلية فوراً ويتزامن لاحقاً (يعمل دون إنترنت).
export function addItem(c: Coll, data: DocumentData) {
  const ref = doc(collRef(c));
  setDoc(ref, { ...data, createdAt: serverTimestamp() }).catch(console.error);
  bump(c, 1);
  return ref.id;
}
export function updateItem(c: Coll, id: string, data: DocumentData) {
  updateDoc(itemRef(c, id), data).catch(console.error);
}
export function setItem(c: Coll, id: string, data: DocumentData) {
  setDoc(itemRef(c, id), data, { merge: true }).catch(console.error);
}
export function removeItem(c: Coll, id: string) {
  deleteDoc(itemRef(c, id)).catch(console.error);
  bump(c, -1);
}
/** يعيد إنشاء عنصر محذوف بنفس المعرّف (لزر التراجع) */
export function restoreItem(c: Coll, id: string, data: DocumentData) {
  setDoc(itemRef(c, id), data).catch(console.error);
  bump(c, 1);
}

export async function exportAll() {
  const out: Record<string, unknown[]> = {};
  for (const c of ['subjects', 'lectures', 'projects', 'exams', 'tasks', 'weekNotes'] as Coll[]) {
    const snap = await getDocs(collRef(c));
    out[c] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return out;
}

/** يمنع إعادة إنشاء مستند المستخدم أثناء حذف الحساب */
export const session = { deleting: false };

export async function deleteAllMyData() {
  session.deleting = true;
  for (const c of ['subjects', 'lectures', 'projects', 'exams', 'tasks', 'weekNotes'] as Coll[]) {
    const snap = await getDocs(collRef(c));
    for (let i = 0; i < snap.docs.length; i += 400) {
      const b = writeBatch(db);
      snap.docs.slice(i, i + 400).forEach((d) => b.delete(d.ref));
      await b.commit();
    }
  }
  await deleteDoc(userRef());
}

export { addDoc };
