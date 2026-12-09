// Generates fictional vector product/category illustrations for the demo build (no third-party assets).
// Run: node scripts/gen-demo-images.js  -> public/demo-img/*.svg
const fs = require('fs');
const path = require('path');
const out = path.join(__dirname, '..', 'public', 'demo-img');
fs.mkdirSync(out, { recursive: true });

const pal = [
  ['#F8C8DC', '#E58AAE', '#FFF4F8'], ['#D9B99B', '#8B5E3C', '#FBF1E6'], ['#CDE8D5', '#7DB892', '#F2FBF4'],
  ['#FFE6A7', '#E8B04B', '#FFFAEB'], ['#C9D8F5', '#7F9CE0', '#F3F7FF'], ['#F5C6B8', '#D9775C', '#FFF3EE'],
  ['#E3D0F0', '#A97FCB', '#F9F3FD'], ['#FFD9C2', '#E69A6B', '#FFF6EF'], ['#D6EBC9', '#8CBF6B', '#F7FCF2'],
];
const wrap = (bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450">
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>
<rect width="600" height="450" fill="url(#bg)"/><ellipse cx="300" cy="380" rx="200" ry="22" fill="#00000014"/>${body}</svg>`;

function cake(c, tiers) {
  let s = ''; let y = 360; const h = 62;
  for (let i = 0; i < tiers; i++) {
    const w = 300 - i * 80, x = 300 - w / 2;
    s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="10" fill="${c[0]}"/>`;
    s += `<path d="M${x} ${y - h + 14} q ${w / 12} 22 ${w / 6} 0 t ${w / 6} 0 t ${w / 6} 0 t ${w / 6} 0 t ${w / 6} 0 t ${w / 6} 0" fill="none" stroke="${c[2]}" stroke-width="9" stroke-linecap="round"/>`;
    s += `<rect x="${x}" y="${y - 12}" width="${w}" height="12" rx="6" fill="${c[1]}" opacity=".35"/>`;
    y -= h;
  }
  s += `<circle cx="300" cy="${y - 14}" r="14" fill="${c[1]}"/><path d="M300 ${y - 28} q 6 -16 18 -18" stroke="#5a8a4a" stroke-width="5" fill="none"/>`;
  for (let i = -1; i <= 1; i++) s += `<circle cx="${300 + i * 36}" cy="${y + 8}" r="6" fill="${c[1]}"/>`;
  return s;
}
function cupcake(c) {
  let s = `<path d="M210 250 L390 250 L360 360 L240 360 Z" fill="${c[1]}"/>`;
  for (let i = 0; i < 6; i++) s += `<line x1="${225 + i * 30}" y1="252" x2="${245 + i * 22}" y2="358" stroke="${c[2]}" stroke-width="3" opacity=".5"/>`;
  s += `<ellipse cx="300" cy="245" rx="105" ry="38" fill="${c[0]}"/><ellipse cx="300" cy="205" rx="80" ry="34" fill="${c[0]}"/><ellipse cx="300" cy="170" rx="52" ry="28" fill="${c[0]}"/>`;
  s += `<circle cx="300" cy="136" r="15" fill="#d6454d"/>`;
  return s;
}
function macarons(c) {
  let s = '';
  [[210, 330, c[0]], [300, 330, c[1]], [390, 330, c[0]], [255, 262, c[1]], [345, 262, c[0]], [300, 194, c[1]]].forEach(([x, y, f]) => {
    s += `<ellipse cx="${x}" cy="${y - 14}" rx="52" ry="20" fill="${f}"/><rect x="${x - 46}" y="${y - 14}" width="92" height="12" fill="${c[2]}"/><ellipse cx="${x}" cy="${y}" rx="52" ry="20" fill="${f}"/>`;
  });
  return s;
}
function dessert(c) {
  let s = `<path d="M220 170 L380 170 L350 350 L250 350 Z" fill="#ffffff" stroke="${c[1]}" stroke-width="5" opacity=".95"/>`;
  s += `<path d="M232 250 L368 250 L350 350 L250 350 Z" fill="${c[0]}"/><path d="M226 205 L374 205 L368 250 L232 250 Z" fill="${c[2]}"/>`;
  s += `<path d="M236 170 q 64 -70 128 0 z" fill="${c[1]}"/><circle cx="300" cy="118" r="13" fill="#d6454d"/>`;
  return s;
}
const files = {};
const shapes = ['cake3', 'cake2', 'cake3', 'cupcake', 'macaron', 'dessert'];
for (let i = 0; i < 24; i++) {
  const c = pal[i % pal.length];
  const k = i % 6;
  const body = k === 0 ? cake(c, 3) : k === 1 ? cake(c, 2) : k === 2 ? cake(c, 1) : k === 3 ? cupcake(c) : k === 4 ? macarons(c) : dessert(c);
  files[`p${i + 1}.svg`] = wrap(c[2], body);
}
Object.entries(files).forEach(([n, s]) => fs.writeFileSync(path.join(out, n), s));
console.log('written', Object.keys(files).length);
