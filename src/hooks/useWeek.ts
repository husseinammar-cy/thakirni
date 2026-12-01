import { useState } from 'react';
import { weekKeyOf, shiftWeek } from '@/lib/dates';
export function useWeek() {
  const current = weekKeyOf(new Date());
  const [key, setKey] = useState(current);
  const offset = (() => { let k = current, n = 0; while (k < key && n < 60) { k = shiftWeek(k, 1); n++; } while (k > key && n > -60) { k = shiftWeek(k, -1); n--; } return n; })();
  const label = offset === 0 ? 'هذا الأسبوع' : offset === 1 ? 'الأسبوع القادم' : offset === -1 ? 'الأسبوع الماضي' : offset > 0 ? `بعد ${offset} أسابيع` : `قبل ${-offset} أسابيع`;
  return { key, current, offset, label, next: () => setKey((k) => shiftWeek(k, 1)), prev: () => setKey((k) => shiftWeek(k, -1)), reset: () => setKey(current) };
}
