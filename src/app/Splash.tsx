import { Logo } from './Logo';
export function Splash() {
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <div className="animate-pulse"><Logo size={56} /></div>
    </div>
  );
}
