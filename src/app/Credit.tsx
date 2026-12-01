import { cn } from '@/components/ui';

export function TelegramIcon({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <circle cx="20" cy="20" r="20" fill="#229ED9" />
      <path d="M9.2 19.5l18.3-7.1c.85-.31 1.6.2 1.32 1.5l-3.1 14.6c-.23 1.04-.85 1.3-1.72.8l-4.75-3.5-2.3 2.2c-.25.25-.47.47-.96.47l.34-4.84 8.8-7.95c.38-.34-.09-.53-.59-.2l-10.88 6.85-4.69-1.46c-1.02-.32-1.04-1.02.22-1.51z" fill="#fff" />
    </svg>
  );
}

/** سطر "تطوير HUSSEIN AMMAR" مع رابط تيليجرام. */
export function Credit({ small }: { small?: boolean }) {
  return (
    <a
      href="https://t.me/e_7x2"
      target="_blank"
      rel="noopener noreferrer"
      className={cn('inline-flex items-center gap-2.5 text-muted', small && 'opacity-70')}
      aria-label="تواصل مع المطوّر HUSSEIN AMMAR على تيليجرام"
    >
      <span className={small ? 'text-[12.5px]' : 'text-[14px]'}>
        تطوير <span dir="ltr" className="font-semibold tracking-wide text-ink/80">HUSSEIN AMMAR</span>
      </span>
      <TelegramIcon size={small ? 24 : 40} />
    </a>
  );
}
