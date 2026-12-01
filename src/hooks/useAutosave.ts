import { useEffect, useRef, useState } from 'react';

/** حقل نصي يحفظ تلقائياً بعد توقف الكتابة (ويحفظ فوراً عند المغادرة). */
export function useAutosave(remote: string, save: (v: string) => void, delay = 600) {
  const [value, setValue] = useState(remote);
  const [saved, setSaved] = useState(true);
  const pending = useRef<string | null>(null);
  const saveRef = useRef(save);
  saveRef.current = save;

  // استقبل التحديثات البعيدة فقط إن لم يكن هناك تعديل محلي معلّق
  useEffect(() => { if (pending.current === null) setValue(remote); }, [remote]);

  useEffect(() => {
    if (pending.current === null) return;
    const t = setTimeout(() => { saveRef.current(pending.current!); pending.current = null; setSaved(true); }, delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  useEffect(() => () => { if (pending.current !== null) saveRef.current(pending.current); }, []);

  const onChange = (v: string) => { pending.current = v; setSaved(false); setValue(v); };
  return { value, onChange, saved };
}
