import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

export function Fab({ onClick, label = 'إضافة' }: { onClick: () => void; label?: string }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(80px+env(safe-area-inset-bottom))] z-30 mx-auto max-w-[480px] px-5">
      <motion.button
        initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.2 }}
        whileTap={{ scale: 0.92 }}
        onClick={onClick}
        aria-label={label}
        className="pointer-events-auto ms-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-fab dark:text-[#141517]"
      >
        <Plus size={26} strokeWidth={2} />
      </motion.button>
    </div>
  );
}
