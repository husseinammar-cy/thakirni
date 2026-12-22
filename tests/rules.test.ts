import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, getDocs, collection, setDoc, updateDoc, addDoc, serverTimestamp } from 'firebase/firestore';

let env: RulesTestEnvironment;

const base = (email: string, status: string, role = 'student') => ({
  name: email, email, role, status, settings: {}, stats: { projectsCount: 0, examsCount: 0, tasksCount: 0 }, fcmTokens: [],
});

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-thakirni-rules', // مشروع منفصل حتى لا تمسح الاختبارات بيانات التطوير
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
afterAll(async () => { await env?.cleanup(); });

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users/alice'), base('alice@x.com', 'active'));
    await setDoc(doc(db, 'users/bob'), base('bob@x.com', 'active'));
    await setDoc(doc(db, 'users/sam'), base('sam@x.com', 'suspended'));
    await setDoc(doc(db, 'users/admin'), base('admin@x.com', 'active', 'admin'));
    await setDoc(doc(db, 'users/alice/projects/p1'), { title: 'سري' });
    await setDoc(doc(db, 'users/bob/projects/p1'), { title: 'سري' });
    await setDoc(doc(db, 'announcements/a1'), { title: 'مرحبا', body: '...', priority: 'normal', createdBy: 'admin' });
  });
});

const as = (uid: string, email = `${uid}@x.com`) => env.authenticatedContext(uid, { email }).firestore();

describe('بيانات الطالب الخاصة', () => {
  it('الطالب النشط يقرأ ويكتب بياناته', async () => {
    const db = as('alice');
    await assertSucceeds(getDoc(doc(db, 'users/alice/projects/p1')));
    await assertSucceeds(setDoc(doc(db, 'users/alice/tasks/t1'), { title: 'مهمة' }));
    await assertSucceeds(getDocs(collection(db, 'users/alice/lectures')));
  });
  it('الطالب لا يقرأ ولا يكتب بيانات طالب آخر', async () => {
    const db = as('alice');
    await assertFails(getDoc(doc(db, 'users/bob/projects/p1')));
    await assertFails(getDocs(collection(db, 'users/bob/projects')));
    await assertFails(setDoc(doc(db, 'users/bob/tasks/t1'), { title: 'x' }));
    await assertFails(getDoc(doc(db, 'users/bob')));
  });
  it('الأدمن لا يستطيع قراءة المجموعات الفرعية للطلاب', async () => {
    const db = as('admin');
    await assertFails(getDoc(doc(db, 'users/alice/projects/p1')));
    await assertFails(getDocs(collection(db, 'users/alice/projects')));
    await assertFails(setDoc(doc(db, 'users/alice/notes/n'), { text: 'x' }));
  });
  it('الحساب الموقوف لا يصل لبياناته', async () => {
    await assertFails(setDoc(doc(as('sam'), 'users/sam/tasks/t1'), { title: 'x' }));
    await assertFails(getDocs(collection(as('sam'), 'users/sam/projects')));
  });
  it('غير المسجّل لا يقرأ شيئاً', async () => {
    const db = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, 'users/alice')));
    await assertFails(getDoc(doc(db, 'announcements/a1')));
  });
});

describe('مستند المستخدم', () => {
  it('التسجيل ينشئ طالباً نشطاً مباشرة، ولا شيء غير ذلك', async () => {
    const db = as('newbie');
    await assertFails(setDoc(doc(db, 'users/newbie'), base('newbie@x.com', 'active', 'admin')));
    await assertFails(setDoc(doc(db, 'users/newbie'), base('newbie@x.com', 'pending')));
    await assertFails(setDoc(doc(db, 'users/newbie'), base('newbie@x.com', 'suspended')));
    await assertFails(setDoc(doc(db, 'users/other'), base('newbie@x.com', 'active')));
    await assertFails(setDoc(doc(db, 'users/newbie'), base('someone-else@x.com', 'active')));
    await assertSucceeds(setDoc(doc(db, 'users/newbie'), base('newbie@x.com', 'active')));
    // الحساب الجديد يصل لبياناته فوراً
    await assertSucceeds(setDoc(doc(db, 'users/newbie/tasks/t1'), { title: 'أول مهمة' }));
  });
  it('الموقوف لا يستطيع إعادة إنشاء مستنده ليتجاوز الإيقاف', async () => {
    const db = as('sam');
    await assertFails(setDoc(doc(db, 'users/sam'), base('sam@x.com', 'active')));
    await assertFails(deleteDoc(doc(db, 'users/sam')));
  });
  it('الطالب النشط يستطيع حذف حسابه', async () => {
    await assertSucceeds(deleteDoc(doc(as('alice'), 'users/alice')));
  });
  it('الطالب يقرأ ملفه ويعدّل اسمه وإعداداته، والموقوف يقرأ ملفه ليعرف حالته', async () => {
    await assertSucceeds(getDoc(doc(as('sam'), 'users/sam')));
    await assertSucceeds(updateDoc(doc(as('alice'), 'users/alice'), { name: 'أليس', 'settings.theme': 'dark' }));
  });
  it('الطالب لا يغيّر role أو status', async () => {
    await assertFails(updateDoc(doc(as('alice'), 'users/alice'), { role: 'admin' }));
    await assertFails(updateDoc(doc(as('sam'), 'users/sam'), { status: 'active', name: 'x' }));
    // تصعيد على مرحلتين (role ثم status) يجب أن يفشل من أوله
    await assertFails(updateDoc(doc(as('sam'), 'users/sam'), { role: 'admin' }));
    await assertFails(updateDoc(doc(as('alice'), 'users/alice'), { role: 'admin', status: 'active' }));
  });
  it('الأدمن يقرأ قائمة المستخدمين ويعدّل status و role فقط', async () => {
    const db = as('admin');
    await assertSucceeds(getDocs(collection(db, 'users')));
    await assertSucceeds(updateDoc(doc(db, 'users/alice'), { status: 'suspended' }));
    await assertSucceeds(updateDoc(doc(db, 'users/sam'), { status: 'active' }));
    await assertSucceeds(updateDoc(doc(db, 'users/bob'), { role: 'admin' }));
    await assertFails(updateDoc(doc(db, 'users/alice'), { name: 'تغيير' }));
    await assertFails(updateDoc(doc(db, 'users/alice'), { status: 'suspended', settings: { theme: 'dark' } }));
    await assertFails(updateDoc(doc(db, 'users/admin'), { status: 'suspended' }));
    await assertFails(updateDoc(doc(db, 'users/bob'), { status: 'pending' }));
    await assertSucceeds(deleteDoc(doc(db, 'users/sam')));
  });
  it('الطالب العادي لا يقرأ قائمة المستخدمين', async () => {
    await assertFails(getDocs(collection(as('alice'), 'users')));
  });
  it('الأدمن الموقوف يفقد صلاحياته', async () => {
    await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'users/admin'), { status: 'suspended' }));
    await assertFails(getDocs(collection(as('admin'), 'users')));
  });
});

describe('الإعلانات', () => {
  it('كل مستخدم نشط يقرأ الإعلانات، وغير النشط لا', async () => {
    await assertSucceeds(getDocs(collection(as('alice'), 'announcements')));
    await assertFails(getDocs(collection(as('sam'), 'announcements')));
  });
  it('الأدمن فقط ينشئ ويحذف الإعلانات', async () => {
    const ann = (by: string) => ({ title: 'عنوان', body: 'نص', priority: 'important', createdBy: by, createdAt: serverTimestamp() });
    await assertFails(addDoc(collection(as('alice'), 'announcements'), ann('alice')));
    await assertFails(deleteDoc(doc(as('alice'), 'announcements/a1')));
    await assertSucceeds(addDoc(collection(as('admin'), 'announcements'), ann('admin')));
    await assertSucceeds(deleteDoc(doc(as('admin'), 'announcements/a1')));
  });
});
