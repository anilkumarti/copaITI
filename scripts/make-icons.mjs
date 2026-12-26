// Draws the app icons in public/icons from the logo (components/BrandMark.tsx). Run: node scripts/make-icons.mjs
import sharp from 'sharp';

const glyph = '<path d="M41 21.5A14 14 0 1 0 41 42.5" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/><rect x="38" y="29" width="13" height="6" rx="3" fill="#38BDF8"/>';
const NAVY = '#1E3A8A';
// rounded: a tile with transparent corners (browser tab, Android). full: edge to edge, the phone rounds it.
// scale < 1 shrinks the drawing toward the middle (Android "maskable" icons need a safe zone).
const svg = ({ rounded, scale = 1 }) => {
  const t = (1 - scale) * 32;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${rounded ? `<rect width="64" height="64" rx="15" fill="${NAVY}"/>` : `<rect width="64" height="64" fill="${NAVY}"/>`}<g transform="translate(${t} ${t}) scale(${scale})">${glyph}</g></svg>`;
};
const out = [
  ['icon-192.png', 192, { rounded: true }],
  ['icon-512.png', 512, { rounded: true }],
  ['apple-touch-icon.png', 180, { rounded: false, scale: 0.9 }],
  ['maskable-512.png', 512, { rounded: false, scale: 0.74 }],
];
for (const [name, size, opts] of out) {
  let img = sharp(Buffer.from(svg(opts)), { density: 600 }).resize(size, size);
  if (name === 'apple-touch-icon.png') img = img.flatten({ background: NAVY }); // iPhone icons have no transparency
  await img.png().toFile(`public/icons/${name}`);
  console.log(name, size);
}
