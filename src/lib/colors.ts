// 8 ألوان باستيل هادئة؛ لكل لون: خلفية فاتحة، نص/نقطة أغمق، ونسختها الداكنة منخفضة التشبع.
export const SUBJECT_COLORS = [
  { bg: '#E8EFEA', fg: '#4E7A5E', dbg: '#232B26', dfg: '#8DB39A' },
  { bg: '#EAE6F2', fg: '#6B5B95', dbg: '#27242E', dfg: '#A89BC8' },
  { bg: '#F3EDE3', fg: '#8C6A3F', dbg: '#2C2822', dfg: '#C4A47C' },
  { bg: '#E4EEF3', fg: '#4A7690', dbg: '#21292E', dfg: '#8CB2C7' },
  { bg: '#F2E7E7', fg: '#9A5A5A', dbg: '#2D2424', dfg: '#C89797' },
  { bg: '#EEF0E2', fg: '#6E7540', dbg: '#292B22', dfg: '#AEB57E' },
  { bg: '#E9ECEF', fg: '#5B6670', dbg: '#24272A', dfg: '#9DA7B0' },
  { bg: '#F1EAE0', fg: '#8A6E52', dbg: '#2B2722', dfg: '#C2A88C' },
] as const;

export function subjectColor(i: number | undefined) {
  const c = SUBJECT_COLORS[((i ?? 6) % 8 + 8) % 8];
  const dark = document.documentElement.classList.contains('dark');
  return { bg: dark ? c.dbg : c.bg, fg: dark ? c.dfg : c.fg };
}
