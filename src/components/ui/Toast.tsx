import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface ToastItem { id: number; text: string; action?: { label: string; run: () => void } }
const Ctx = createContext<(text: string, action?: ToastItem['action'], ms?: number) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [item, setItem] = useState<ToastItem | null>(null);
  const timer = useRef<number>();
  const show = useCallback((text: string, action?: ToastItem['action'], ms = 5000) => {
    window.clearTimeout(timer.current);
    const id = Date.now();
    setItem({ id, text, action });
    timer.current = window.setTimeout(() => setItem((t) => (t?.id === id ? null : t)), ms);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(88px+env(safe-area-inset-bottom))] z-[60] flex justify-center px-5">
        <AnimatePresence>
          {item && (
            <motion.div
              key={item.id}
              role="status"
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.2 }}
              className="pointer-events-auto flex w-full max-w-[440px] items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-[15px] text-bg shadow-sheet"
            >
              <span>{item.text}</span>
              {item.action && (
                <button
                  className="h-9 shrink-0 rounded-xl px-3 font-medium text-[#9fd3c9] dark:text-primary"
                  onClick={() => { item.action!.run(); setItem(null); }}
                >
                  {item.action.label}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
