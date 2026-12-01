// يولّد أيقونات PWA من شعار SVG واحد: node scripts/make-icons.mjs
import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'node:fs';

const mark = (pad) => `
  <rect x="${17 + pad}" y="${14 + pad}" width="${30 - pad * 2}" height="${36 - pad * 2}" rx="6" fill="#F7F6F3"/>`;
const logo = (rounded, scale = 1) => {
  const s = scale, o = (64 - 64 * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" ${rounded ? 'rx="14"' : ''} fill="#3F7D74"/>
  <g transform="translate(${o} ${o}) scale(${s})">
    ${mark(0)}
    <path d="M36 14h8v15l-4-3-4 3z" fill="#C98A3B"/>
    <rect x="22" y="31" width="16" height="3" rx="1.5" fill="#3F7D74" opacity=".55"/>
    <rect x="22" y="38" width="11" height="3" rx="1.5" fill="#3F7D74" opacity=".35"/>
  </g></svg>`;
};

mkdirSync('public/icons', { recursive: true });
writeFileSync('public/favicon.svg', logo(true));
const out = [
  ['public/icons/icon-192.png', 192, logo(true)],
  ['public/icons/icon-512.png', 512, logo(true)],
  ['public/icons/icon-maskable-512.png', 512, logo(false, 0.72)],
  ['public/icons/apple-touch-icon.png', 180, logo(false, 0.85)],
];
for (const [file, size, svg] of out) await sharp(Buffer.from(svg)).resize(size, size).png().toFile(file);
console.log('icons ok');
