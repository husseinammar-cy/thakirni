// ينشئ حسابات تجريبية في محاكي Firebase المحلي فقط (لا يلمس أي مشروع حقيقي).
// الاستخدام: npm run emulators  (في نافذة)  ثم  npm run seed
const PROJECT = 'demo-thakirni';
const AUTH = 'http://127.0.0.1:9099';
const FS = `http://127.0.0.1:8080/v1/projects/${PROJECT}/databases/(default)/documents`;
const PASSWORD = 'test1234';

async function signUp(email, name) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: PASSWORD, displayName: name, returnSecureToken: true }),
  });
  const j = await r.json();
  if (j.localId) return j.localId;
  const s = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: PASSWORD, returnSecureToken: true }),
  });
  return (await s.json()).localId;
}

const v = (x) => {
  if (x === null) return { nullValue: null };
  if (Array.isArray(x)) return { arrayValue: { values: x.map(v) } };
  if (x instanceof Date) return { timestampValue: x.toISOString() };
  if (typeof x === 'boolean') return { booleanValue: x };
  if (typeof x === 'number') return Number.isInteger(x) ? { integerValue: String(x) } : { doubleValue: x };
  if (typeof x === 'object') return { mapValue: { fields: Object.fromEntries(Object.entries(x).map(([k, y]) => [k, v(y)])) } };
  return { stringValue: String(x) };
};
async function put(path, data) {
  const r = await fetch(`${FS}/${path}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' }, body: JSON.stringify({ fields: v(data).mapValue.fields }) });
  if (!r.ok) throw new Error(`${path}: ${await r.text()}`);
}

const settings = { theme: 'auto', studyDays: [6, 0, 1, 2, 3, 4], lectureReminderMin: 15, defaultReminders: { project: [1440, 60], exam: [10080, 1440, 120] }, notifications: false };
const user = (name, email, role, status, onboarded = true) => ({ name, email, role, status, onboarded, createdAt: new Date(), lastActiveAt: new Date(), settings, stats: { projectsCount: 0, examsCount: 0, tasksCount: 0 }, fcmTokens: [] });

const admin = await signUp('admin@test.local', 'المشرف');
await put(`users/${admin}`, user('المشرف', 'admin@test.local', 'admin', 'active'));
const ali = await signUp('ali@test.local', 'علي');
await put(`users/${ali}`, user('علي حسن', 'ali@test.local', 'student', 'active'));
const sara = await signUp('sara@test.local', 'سارة');
await put(`users/${sara}`, user('سارة', 'sara@test.local', 'student', 'active', false));

// بيانات نموذجية لعلي
const day = new Date().getDay();
const at = (days, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d; };
await put(`users/${ali}/subjects/ds`, { name: 'هياكل البيانات', doctor: 'د. أحمد', color: 0 });
await put(`users/${ali}/subjects/db`, { name: 'قواعد البيانات', doctor: 'د. ليلى', color: 1 });
await put(`users/${ali}/subjects/net`, { name: 'الشبكات', doctor: 'د. كريم', color: 3 });
await put(`users/${ali}/lectures/l1`, { subjectId: 'ds', day, start: '08:30', end: '10:00', room: 'B204', doctor: 'د. أحمد', kind: 'theory' });
await put(`users/${ali}/lectures/l2`, { subjectId: 'db', day, start: '12:00', end: '13:30', room: 'مختبر 3', doctor: 'د. ليلى', kind: 'lab' });
await put(`users/${ali}/lectures/l3`, { subjectId: 'net', day, start: '22:00', end: '23:30', room: 'A101', doctor: 'د. كريم', kind: 'theory' });
await put(`users/${ali}/projects/p1`, { title: 'مشروع نظام المكتبة', subjectId: 'db', type: 'project', dueAt: at(2, 23, 59), status: 'doing', notes: 'تصميم ERD أولاً', subtasks: [{ id: 'a', text: 'تصميم ERD', done: true }, { id: 'b', text: 'كتابة الاستعلامات', done: false }], teammates: [{ name: 'محمد علي', phone: '+9647700000000' }, { name: 'زينب' }], reminders: [1440, 60] });
await put(`users/${ali}/projects/p2`, { title: 'تقرير بروتوكول TCP', subjectId: 'net', type: 'report', dueAt: at(6, 12), status: 'todo', notes: '', subtasks: [], teammates: [], reminders: [1440, 60] });
await put(`users/${ali}/exams/e1`, { subjectId: 'ds', type: 'monthly', at: at(4, 9), room: 'القاعة الكبرى', notes: 'الفصول 1–4', grade: '', reminders: [10080, 1440, 120] });
const wk = (() => { const d = new Date(); d.setDate(d.getDate() + 2); const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y = t.getUTCFullYear(); const w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7); return `${y}-W${String(w).padStart(2, '0')}`; })();
await put(`users/${ali}/tasks/t1`, { title: 'مراجعة محاضرة الأشجار', weekKey: wk, done: false, subjectId: 'ds', dueAt: null, reminder: null });
await put(`users/${ali}/tasks/t2`, { title: 'طباعة التقرير', weekKey: wk, done: false, subjectId: null, dueAt: null, reminder: null });
await put(`users/${ali}`, { ...user('علي حسن', 'ali@test.local', 'student', 'active'), stats: { projectsCount: 2, examsCount: 1, tasksCount: 2 } });
await put(`announcements/welcome`, { title: 'أهلاً بكم في ذكّرني', body: 'بالتوفيق في الفصل الدراسي 🌿', priority: 'normal', createdAt: new Date(), createdBy: admin });

console.log(`تم. كلمة المرور لكل الحسابات: ${PASSWORD}\n  admin@test.local (أدمن)\n  ali@test.local (طالب نشط ببيانات)\n  sara@test.local (طالبة جديدة لم تكمل الإعداد الأولي)`);
