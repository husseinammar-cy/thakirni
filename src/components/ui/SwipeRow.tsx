import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useTransform, animate, type PanInfo } from 'framer-motion';
import { Check, Trash2 } from 'lucide-react';

const THRESHOLD = 96;

/**
 * سحب لليسار = حذف، سحب لليمين = إتمام (حسب اتجاه الإصبع الفعلي، وليس اتجاه RTL).
 * يحافظ على التمرير العمودي الطبيعي (touch-action: pan-y + قفل الاتجاه).
 */
export function SwipeRow({ children, onDelete, onComplete, completeLabel = 'إتمام' }: { children: ReactNode; onDelete?: () => void; onComplete?: () => void; completeLabel?: string }) {
  const x = useMotionValue(0);
  const delOpacity = useTransform(x, [-THRESHOLD, -24, 0], [1, 0.4, 0]);
  const doneOpacity = useTransform(x, [0, 24, THRESHOLD], [0, 0.4, 1]);
  const dragged = useRef(false);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const dx = info.offset.x;
    if (dx < -THRESHOLD && onDelete) {
      animate(x, -window.innerWidth, { duration: 0.18 }).then(() => { onDelete(); x.set(0); });
    } else if (dx > THRESHOLD && onComplete) {
      animate(x, 0, { duration: 0.2 }); onComplete();
    } else animate(x, 0, { type: 'spring', stiffness: 500, damping: 40 });
    setTimeout(() => (dragged.current = false), 0);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl">
      {onDelete && (
        <motion.div style={{ opacity: delOpacity }} className="absolute inset-0 flex items-center justify-end rounded-2xl bg-late/15 px-6 text-late" aria-hidden>
          <Trash2 size={20} strokeWidth={1.75} /><span className="ms-2 text-[14px]">حذف</span>
        </motion.div>
      )}
      {onComplete && (
        <motion.div style={{ opacity: doneOpacity }} className="absolute inset-0 flex items-center justify-start rounded-2xl bg-primary/15 px-6 text-primary" aria-hidden>
          <Check size={20} strokeWidth={1.75} /><span className="ms-2 text-[14px]">{completeLabel}</span>
        </motion.div>
      )}
      <motion.div
        style={{ x, touchAction: 'pan-y' }}
        drag={onDelete || onComplete ? 'x' : false}
        dragDirectionLock
        dragConstraints={{ left: onDelete ? -window.innerWidth : 0, right: onComplete ? window.innerWidth : 0 }}
        dragElastic={0.12}
        dragMomentum={false}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={onDragEnd}
        onClickCapture={(e) => { if (dragged.current) { e.stopPropagation(); e.preventDefault(); } }}
        className="relative"
      >
        {children}
      </motion.div>
    </div>
  );
}
