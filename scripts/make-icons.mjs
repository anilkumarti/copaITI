// Draws the app icons in public/icons: white CI over COPA on a red tile. The header logo (components/BrandMark.tsx)
// is drawn separately. Text uses the Avenir Next font, which ships with macOS, so run this on a Mac: node scripts/make-icons.mjs
import sharp from 'sharp';

const glyph = '<text x="32" y="38" text-anchor="middle" font-family="Avenir Next" font-weight="800" font-size="27" fill="#fff" letter-spacing="-1">CI</text><text x="32" y="52" text-anchor="middle" font-family="Avenir Next" font-weight="700" font-size="8.5" fill="#FECACA" letter-spacing="2.5">COPA</text>';
const RED = '#991B1B'; // flat fill behind the gradient, for the iPhone icon
const BG = 'url(#bg)';
const defs = '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DC2626"/><stop offset="1" stop-color="#7F1D1D"/></linearGradient></defs>';
// rounded: a tile with transparent corners (browser tab, Android). full: edge to edge, the phone rounds it.
// scale < 1 shrinks the drawing toward the middle (Android "maskable" icons need a safe zone).
const svg = ({ rounded, scale = 1 }) => {
  const t = (1 - scale) * 32;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${defs}${rounded ? `<rect width="64" height="64" rx="15" fill="${BG}"/>` : `<rect width="64" height="64" fill="${BG}"/>`}<g transform="translate(${t} ${t}) scale(${scale})">${glyph}</g></svg>`;
};
const out = [
  ['icon-192.png', 192, { rounded: true }],
  ['icon-512.png', 512, { rounded: true }],
  ['apple-touch-icon.png', 180, { rounded: false, scale: 0.9 }],
  ['maskable-512.png', 512, { rounded: false, scale: 0.74 }],
];
for (const [name, size, opts] of out) {
  let img = sharp(Buffer.from(svg(opts)), { density: 600 }).resize(size, size);
  if (name === 'apple-touch-icon.png') img = img.flatten({ background: RED }); // iPhone icons have no transparency
  await img.png().toFile(`public/icons/${name}`);
  console.log(name, size);
}
