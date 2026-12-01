import { ar } from 'date-fns/locale';
import {
  format, differenceInCalendarDays, getISOWeek, getISOWeekYear, addWeeks, startOfDay, setISOWeek, setISOWeekYear,
  startOfISOWeek, addDays,
} from 'date-fns';

// date-fns/ar يستخدم الأرقام الغربية، ونضمن ذلك بتحويل أي رقم هندي.
const toWestern = (s: string) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
export const fmt = (d: Date, f: string) => toWestern(format(d, f, { locale: ar }));

// أسماء الأشهر بالصيغة الشامية/العراقية (كانون الأول…)
const LEVANT_MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
export const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const DAY_SHORT = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
/** ترتيب أيام الأسبوع الدراسي: السبت أولاً */
export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];

export const longDate = (d: Date) => `${DAY_NAMES[d.getDay()]} ${d.getDate()} ${LEVANT_MONTHS[d.getMonth()]}`;
export const shortDate = (d: Date) => `${d.getDate()} ${LEVANT_MONTHS[d.getMonth()]}`;
export const timeStr = (d: Date) => format(d, 'HH:mm');
export const dateInput = (d: Date) => format(d, 'yyyy-MM-dd');

export function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 12) return 'صباح الخير';
  return 'مساء الخير';
}

export const daysUntil = (d: Date, now = new Date()) => differenceInCalendarDays(startOfDay(d), startOfDay(now));

export function daysLabel(n: number) {
  if (n < 0) return n === -1 ? 'متأخر يوماً' : `متأخر ${-n} ${-n <= 10 ? 'أيام' : 'يوماً'}`;
  if (n === 0) return 'اليوم';
  if (n === 1) return 'غداً';
  if (n === 2) return 'بعد يومين';
  return `بعد ${n} ${n <= 10 ? 'أيام' : 'يوماً'}`;
}

/** لون القرب: متأخر = طيني، ≤3 أيام = كهرماني، غير ذلك = رئيسي */
export const urgencyClass = (n: number) => (n < 0 ? 'text-late' : n <= 3 ? 'text-warn' : 'text-primary');

export function minutesLabel(m: number) {
  if (m % 10080 === 0) return m === 10080 ? 'قبل أسبوع' : `قبل ${m / 10080} أسابيع`;
  if (m % 1440 === 0) return m === 1440 ? 'قبل يوم' : m === 2880 ? 'قبل يومين' : `قبل ${m / 1440} أيام`;
  if (m % 60 === 0) return m === 60 ? 'قبل ساعة' : m === 120 ? 'قبل ساعتين' : `قبل ${m / 60} ساعات`;
  return `قبل ${m} دقيقة`;
}

export function relMinutes(min: number) {
  if (min < 1) return 'الآن';
  if (min < 60) return `${min} دقيقة`;
  const h = Math.floor(min / 60), m = min % 60;
  const hs = h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : `${h} ساعات`;
  return m ? `${hs} و${m} دقيقة` : hs;
}

/** مفتاح الأسبوع بصيغة ISO "2026-W49". الأسبوع الدراسي يبدأ السبت، لذا نزحزح السبت ليتبع الأسبوع التالي. */
export function weekKeyOf(d: Date) {
  // إزاحة يومين تجعل (السبت…الجمعة) تقع كلها داخل أسبوع ISO واحد (الاثنين…الأحد).
  const shifted = addDays(d, 2);
  return `${getISOWeekYear(shifted)}-W${String(getISOWeek(shifted)).padStart(2, '0')}`;
}
export function weekStart(key: string) {
  const [y, w] = key.split('-W').map(Number);
  const monday = startOfISOWeek(setISOWeek(setISOWeekYear(new Date(y, 5, 1), y), w));
  return addDays(monday, -2); // السبت
}
export const shiftWeek = (key: string, n: number) => weekKeyOf(addWeeks(weekStart(key), n));

export const minutesOf = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
