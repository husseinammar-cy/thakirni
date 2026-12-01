/** شعار "ذكّرني": ورقة دفتر بعلامة إشارة مرجعية. */
export function Logo({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="18" fill="#3F7D74" />
      <rect x="17" y="14" width="30" height="36" rx="6" fill="#F7F6F3" />
      <path d="M36 14h8v15l-4-3-4 3z" fill="#C98A3B" />
      <rect x="22" y="31" width="16" height="3" rx="1.5" fill="#3F7D74" opacity=".55" />
      <rect x="22" y="38" width="11" height="3" rx="1.5" fill="#3F7D74" opacity=".35" />
    </svg>
  );
}
