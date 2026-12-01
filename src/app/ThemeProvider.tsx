import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { ThemePref } from '@/lib/types';

const Ctx = createContext<{ pref: ThemePref; dark: boolean; setPref: (p: ThemePref) => void }>({ pref: 'auto', dark: false, setPref: () => {} });
export const useTheme = () => useContext(Ctx);

const mq = () => matchMedia('(prefers-color-scheme: dark)');

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [pref, setPrefState] = useState<ThemePref>(() => (localStorage.getItem('theme') as ThemePref) || 'auto');
  const [sysDark, setSysDark] = useState(() => mq().matches);
  useEffect(() => {
    const m = mq(); const on = () => setSysDark(m.matches);
    m.addEventListener('change', on); return () => m.removeEventListener('change', on);
  }, []);
  const dark = pref === 'dark' || (pref === 'auto' && sysDark);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#141517' : '#F7F6F3');
  }, [dark]);
  const setPref = (p: ThemePref) => { localStorage.setItem('theme', p); setPrefState(p); };
  return <Ctx.Provider value={{ pref, dark, setPref }}>{children}</Ctx.Provider>;
}
