import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from './cn';

export const fadeUp = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.22, ease: [0.25, 0.1, 0.25, 1] },
} as const;

export function Card({ className, ...p }: HTMLMotionProps<'div'>) {
  return <motion.div {...fadeUp} {...p} className={cn('rounded-2xl bg-card p-4 shadow-card', className)} />;
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-2 mt-6 flex items-center justify-between px-1">
      <h2 className="text-[15px] font-medium text-muted">{children}</h2>
      {action}
    </div>
  );
}
