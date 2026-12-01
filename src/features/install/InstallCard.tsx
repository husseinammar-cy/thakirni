import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Share, SquarePlus, MoreVertical, Download } from 'lucide-react';
import { Button } from '@/components/ui';
import { Logo } from '@/app/Logo';

const KEY = 'thk-install-dismissed';
interface BIPEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

const isStandalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
const ua = navigator.userAgent;
const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isMobile = isIOS || /Android/.test(ua);

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[13px] font-medium text-primary">{n}</span>
      <span className="flex flex-wrap items-center gap-1.5 text-[14.5px]">{children}</span>
    </li>
  );
}
const Key = ({ children }: { children: React.ReactNode }) => <span className="inline-flex items-center gap-1 rounded-lg bg-soft px-2 py-0.5 text-[13.5px]">{children}</span>;

/** بطاقة ودّية تشرح إضافة التطبيق للشاشة الرئيسية (أول زيارة من متصفح جوال). */
export function InstallCard() {
  const [show, setShow] = useState(false);
  const [bip, setBip] = useState<BIPEvent | null>(null);

  useEffect(() => {
    if (isStandalone() || localStorage.getItem(KEY)) return;
    const onBip = (e: Event) => { e.preventDefault(); setBip(e as BIPEvent); };
    const onInstalled = () => { localStorage.setItem(KEY, '1'); setShow(false); };
    window.addEventListener('beforeinstallprompt', onBip);
    window.addEventListener('appinstalled', onInstalled);
    const t = setTimeout(() => setShow(isMobile), 1500);
    return () => { clearTimeout(t); window.removeEventListener('beforeinstallprompt', onBip); window.removeEventListener('appinstalled', onInstalled); };
  }, []);

  const later = () => { localStorage.setItem(KEY, '1'); setShow(false); };
  const install = async () => { if (!bip) return; await bip.prompt(); const r = await bip.userChoice; if (r.outcome === 'accepted') later(); };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} transition={{ duration: 0.25 }}
          className="fixed inset-x-0 bottom-[calc(76px+env(safe-area-inset-bottom))] z-40 mx-auto max-w-[480px] px-3"
          role="dialog" aria-label="ثبّت التطبيق"
        >
          <div className="rounded-3xl bg-card p-5 shadow-sheet ring-1 ring-black/5 dark:ring-white/5">
            <div className="mb-4 flex items-center gap-3">
              <Logo size={44} />
              <div>
                <div className="font-semibold">أضف «ذكّرني» للشاشة الرئيسية</div>
                <div className="text-[13.5px] text-muted">يفتح كتطبيق، يعمل دون إنترنت، وتصلك التذكيرات.</div>
              </div>
            </div>
            {isIOS ? (
              <ol className="space-y-2.5">
                <Step n={1}>اضغط زر المشاركة <Key><Share size={15} /> مشاركة</Key> أسفل Safari</Step>
                <Step n={2}>اختر <Key><SquarePlus size={15} /> إضافة إلى الشاشة الرئيسية</Key></Step>
                <Step n={3}>اضغط <Key>إضافة</Key> في الأعلى</Step>
              </ol>
            ) : bip ? null : (
              <ol className="space-y-2.5">
                <Step n={1}>افتح قائمة Chrome <Key><MoreVertical size={15} /></Key> في الأعلى</Step>
                <Step n={2}>اختر <Key><Download size={15} /> تثبيت التطبيق</Key> أو «إضافة إلى الشاشة الرئيسية»</Step>
              </ol>
            )}
            <div className="mt-5 flex gap-2">
              {bip && <Button block onClick={install}>تثبيت الآن</Button>}
              <Button variant={bip ? 'ghost' : 'soft'} block={!bip} onClick={later}>لاحقاً</Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
