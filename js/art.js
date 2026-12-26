// Bản đồ, cảnh vật, tranh bìa, biểu tượng và khung giao diện, vẽ bằng code.
// Tướng, quái và thành không nằm ở đây: chúng là tệp ảnh trong assets/, nạp ở sprites.js.
// ---- bản đồ
// g: nền [thường, tối, sáng], p: đường [thường, tối, sáng], e: viền đường, w: ao [mặt, sáng, bờ], st: kiểu lát đường, fx: hạt bay
const LAND = {
  viet:    { g: ['#63a848', '#4f9440', '#86c256'], p: ['#cf9f60', '#b98848', '#e2b97c'], e: '#76512e', w: ['#4fb0be', '#a6e4e2', '#7a5a34'], st: 'dirt', fx: 'leaf', bits: ['#ffe27a', '#ffffff', '#ff9ab0'] },
  trung:   { g: ['#3f8f5c', '#2f7a50', '#5aa96c'], p: ['#a9a59d', '#8c8981', '#c4c0b6'], e: '#4a4d58', w: ['#3f7fc0', '#8fc4ee', '#5f6470'], st: 'cobble', fx: 'leaf', bits: ['#ffd9e8', '#cfe8ff', '#ffe27a'] },
  samac:   { g: ['#efc777', '#e2b362', '#f9dc98'], p: ['#c08f55', '#a97a45', '#d6a86c'], e: '#85582f', w: ['#3fb0a8', '#a8eadb', '#d29a4c'], st: 'brick', fx: 'dust', bits: ['#d79f4e', '#fff0c4', '#c98a4a'] },
  tuonglai:{ g: ['#3a3566', '#2e2a56', '#4a4580'], p: ['#1b1938', '#14122c', '#2a2750'], e: '#ee62ae', w: ['#1c7f9c', '#7ff6ff', '#8a86b8'], st: 'metal', fx: 'star', bits: ['#48f0ff', '#ee62ae', '#6d66a4'] },
  halong:  { g: ['#7cc08a', '#5fa97a', '#a4d9a0'], p: ['#b9824c', '#96643a', '#d3a066'], e: '#5c3a26', w: ['#2fa9ae', '#a5f0e4', '#e8d9a4'], st: 'wood', fx: 'mist', bits: ['#ffffff', '#ffb0c8', '#ffe27a'] },
  tuyet:   { g: ['#dcecf7', '#bfd8ec', '#ffffff'], p: ['#8fb0cc', '#7898b8', '#aac6dc'], e: '#54759a', w: ['#7cc4ea', '#e2f8ff', '#ffffff'], st: 'cobble', fx: 'snow', bits: ['#a4c4de', '#ffffff', '#8fb4d4'] },
  lua:     { g: ['#5a3238', '#46242c', '#704046'], p: ['#2f2028', '#22161e', '#43303a'], e: '#ff6a32', w: ['#ff7a28', '#ffe27a', '#2a141a'], st: 'crack', fx: 'ember', bits: ['#ff8a3a', '#8a4c4c', '#2c161c'] },
  nam:     { g: ['#2c5a62', '#22484f', '#3b7270'], p: ['#7a5a86', '#64476f', '#93709c'], e: '#33203f', w: ['#3a3f9c', '#9da8ff', '#1f3040'], st: 'dirt', fx: 'spore', bits: ['#9dffb8', '#ff9af0', '#ffe27a'] },
  may:     { g: ['#cfe0fb', '#b4ccf4', '#f2f8ff'], p: ['#f4e6c4', '#dcc692', '#fffaf0'], e: '#c8923c', w: ['#6fa8ee', '#b8dcff', '#ffffff'], st: 'brick', fx: 'petal', bits: ['#ffffff', '#ffc4d8', '#ffe9a8'] },
};
// Cảnh vật cao, đứng thành từng ô, tướng đi phía sau sẽ bị che
const tree = (a, b, tr) => [26, 34, ({ r, e }) => { r(11, 22, 4, 11, tr); r(9, 31, 8, 2, tr); e(12.5, 12, 11, 9, a); e(7, 17, 6, 5, a); e(18, 17, 6, 5, a); e(9, 9, 5, 4, b); e(17, 13, 3, 2, b); e(6, 16, 2, 1.5, b); }];
const pine = (a, b, sn) => [24, 36, ({ r }) => { r(10, 29, 4, 6, '#6b4226'); for (const [y, h, w] of [[18, 12, 21], [10, 11, 17], [2, 10, 13]]) for (let i = 0; i < h; i++) { const z = 2+(w-2)*i/h; r(12-z/2, y+i, z, 1, a); r(12-z/2, y+i, z*.35, 1, b); if (sn && i < h*.55) r(12-z/2, y+i, z*.8, 1, sn); } }];
const rock = (a, b, c) => [24, 24, ({ r, e }) => { e(12, 15, 10, 8, a); r(3, 15, 19, 8, a); e(9, 12, 5, 4, b); r(14, 14, 6, 8, c); r(5, 19, 5, 1, c); r(8, 16, 1, 4, c); }];
const crystal = (a, b, c) => [22, 30, ({ r, l }) => { for (const [x, y, w, h] of [[8, 3, 7, 24], [2, 13, 5, 14], [16, 10, 5, 17]]) { for (let i = 0; i < w/2; i++) r(x+w/2-i-.5, y+i-w/2, 1+2*i, 1, b); r(x, y, w, h, a); r(x, y, w*.4, h, b); r(x+w-1, y, 1, h, c); } r(3, 26, 17, 3, c); }];
const shroom = (a, b, st) => [24, 30, ({ r, e }) => { r(9, 14, 6, 15, st); r(8, 26, 8, 3, st); e(11.5, 10, 10, 7, a); r(2, 11, 20, 4, a); e(7, 7, 2, 2, b); e(15, 5, 2.5, 2, b); e(17, 11, 1.5, 1.5, b); r(3, 14, 18, 1, shade(a, -.3)); e(4, 25, 3, 2, a); r(3, 26, 2, 3, st); }];
const PROPS = {
  viet: [tree('#3f8a3a', '#7cc84a', '#7a4a2a'), [24, 36, ({ r }) => { for (const [x, h] of [[4, 27], [10, 33], [17, 24]]) { r(x, 35-h, 3, h, '#74bf48'); r(x, 35-h, 1, h, '#c2ee7a'); for (let i = 4; i < h; i += 6) r(x, 35-i, 3, 1, '#2f6a2a'); r(x-3, 37-h, 3, 2, '#4f9a3a'); r(x+3, 40-h, 4, 2, '#4f9a3a'); r(x-2, 45-h, 2, 2, '#4f9a3a'); } }], [24, 26, ({ r, e }) => { e(11.5, 14, 9, 9, '#e8bd55'); r(2, 14, 20, 10, '#e8bd55'); r(11, 1, 2, 6, '#7a4a2a'); for (let i = 0; i < 9; i++) r(3+i*2, 10+(i*5)%9, 1, 6, i%2 ? '#c2923a' : '#ffe08a'); }]],
  trung: [pine('#1f6b4c', '#4bb37a'), tree('#2f7f4c', '#6cc070', '#5f3f28'), rock('#8d93a6', '#b9c0d0', '#666c80')],
  samac: [[24, 30, ({ r }) => { r(9, 3, 6, 26, '#4f9a55'); r(10, 3, 2, 26, '#93d680'); r(2, 11, 4, 8, '#4f9a55'); r(2, 17, 8, 4, '#4f9a55'); r(18, 7, 4, 8, '#4f9a55'); r(14, 13, 8, 4, '#4f9a55'); r(10, 1, 4, 3, '#ff7d9c'); }], [30, 36, ({ r, l }) => { l(14, 34, 17, 12, '#a8713a', 3); for (const [x, y] of [[4, 14], [8, 6], [27, 15], [26, 6], [16, 2]]) { l(17, 10, x, y, '#3f9a52', 3); l(17, 9, x, y-1, '#86d06a', 1); } r(15, 12, 3, 3, '#7a4a2a'); r(19, 12, 3, 3, '#7a4a2a'); }], [28, 26, ({ r }) => { for (let i = 0; i < 21; i++) { r(14-i*.6, 3+i, 1+i*.6, 1, i%5 === 4 ? '#e0b060' : '#ffe0a0'); r(14, 3+i, 1+i*.6, 1, i%5 === 4 ? '#a87438' : '#c89350'); } }]],
  tuonglai: [crystal('#38bfe0', '#b8f8ff', '#1f7fa8'), [24, 36, ({ r, e, l }) => { r(10, 14, 4, 20, '#8a86b8'); r(5, 31, 14, 4, '#5f5a92'); e(12, 9, 9, 6, '#d9d6ee'); e(13, 8, 6, 4, '#8a86b8'); l(13, 8, 19, 2, '#ee62ae'); r(19, 1, 2, 2, '#48f0ff'); }], [24, 24, ({ r }) => { r(2, 6, 20, 17, '#6a64a0'); r(2, 6, 20, 4, '#a8a4d4'); r(4, 12, 16, 9, '#2a2750'); r(6, 14, 5, 2, '#48f0ff'); r(6, 18, 9, 1, '#ee62ae'); r(16, 14, 2, 2, '#ffcf4a'); }]],
  halong: [[28, 38, ({ r, e }) => { r(5, 12, 18, 25, '#7d8f94'); e(13.5, 12, 9, 10, '#7d8f94'); r(6, 14, 4, 20, '#b5c4c2'); r(17, 16, 4, 20, '#596a72'); e(12, 5, 8, 4, '#3f9a5a'); e(19, 11, 5, 3, '#3f9a5a'); e(6, 17, 3, 2, '#5fbf6a'); e(10, 4, 4, 2, '#86d880'); }], [30, 36, ({ r, l }) => { l(14, 34, 12, 12, '#a8713a', 3); for (const [x, y] of [[2, 14], [4, 5], [25, 15], [22, 5], [12, 1]]) { l(13, 10, x, y, '#2f9a62', 3); l(13, 9, x, y-1, '#86e08a', 1); } }], [22, 32, ({ r, m }) => { r(10, 8, 2, 23, '#5c3a26'); r(6, 29, 10, 2, '#5c3a26'); r(4, 6, 14, 2, '#5c3a26'); r(5, 9, 12, 11, '#e8453f'); r(7, 9, 2, 11, '#ff8a5a'); r(5, 9, 12, 1, '#f2c14e'); r(5, 19, 12, 1, '#f2c14e'); r(10, 20, 2, 4, '#f2c14e'); }]],
  tuyet: [pine('#3c7a86', '#5fa3a8', '#ffffff'), crystal('#8fd4f4', '#eafcff', '#5a9ccc'), [22, 28, ({ r, e }) => { e(10.5, 20, 7, 7, '#ffffff'); e(10.5, 10, 5, 5, '#ffffff'); r(6, 3, 9, 3, '#3a3f66'); r(4, 5, 13, 1, '#3a3f66'); r(8, 9, 1, 2, '#1c1020'); r(12, 9, 1, 2, '#1c1020'); r(10, 11, 4, 1, '#ff8a3a'); r(5, 14, 11, 2, '#e2453f'); r(13, 15, 2, 5, '#e2453f'); }]],
  lua: [rock('#4a3038', '#7a5054', '#2c1a22'), [26, 34, ({ r, l }) => { l(12, 32, 13, 12, '#3a2228', 4); l(13, 20, 4, 9, '#3a2228', 2); l(14, 16, 22, 4, '#3a2228', 2); l(13, 12, 10, 1, '#3a2228', 2); l(19, 9, 24, 12, '#3a2228', 1); l(7, 13, 2, 15, '#3a2228', 1); r(13, 22, 1, 7, '#ff7a2e'); r(14, 17, 1, 3, '#ffcf4a'); }], crystal('#e2453f', '#ffb08a', '#8a1f2c')],
  nam: [shroom('#e0508a', '#ffe0ee', '#f0e0c8'), shroom('#48c8b0', '#e0fff4', '#cfd8e8'), tree('#4a3f92', '#8f7fe0', '#3a2a44')],
  may: [[20, 36, ({ r, m }) => { r(6, 6, 8, 27, '#fff4e0'); r(6, 6, 2, 27, '#ffffff'); r(12, 6, 2, 27, '#d8c4a4'); r(3, 2, 14, 4, '#f2b13e'); r(3, 32, 14, 3, '#f2b13e'); r(9, 9, 1, 21, '#e6d4b4'); }], tree('#ff9ac0', '#ffd4e4', '#8a5a5a'), [28, 22, ({ r, e }) => { e(9, 13, 7, 6, '#ffffff'); e(18, 11, 8, 8, '#ffffff'); r(3, 14, 23, 6, '#ffffff'); r(5, 18, 19, 2, '#c4d6f4'); e(16, 9, 3, 2, '#e8f2ff'); }]],
};
const PSPR = {}; const prop = (th, i) => PSPR[th+i] ??= sprite(...PROPS[th][i], ['tuyet', 'may'].includes(th) ? '#4a6a94' : '#1c1020');
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v+.5)/16);
function makeBg(game) {
  const { th, sd } = game.map, L = LAND[th], W = COLS*T, H = ROWS*T, c = mk(W, H), g = c.getContext('2d'), { r } = tools(g, W);
  let s = sd % 2147483646 + 1; const rnd = () => (s = (s*16807) % 2147483647) / 2147483647, pick = a => a[rnd()*a.length|0];
  // nhiễu mượt để nền loang tự nhiên
  const gw = 20, gr = Array.from({ length: gw*gw }, rnd), noise = (x, y, z) => { x /= z; y /= z; const i = x|0, j = y|0, a = x-i, b = y-j, q = (m, n) => gr[((j+n)%gw)*gw + (i+m)%gw]; return (q(0,0)*(1-a)+q(1,0)*a)*(1-b) + (q(0,1)*(1-a)+q(1,1)*a)*b; };
  const segs = game.paths.flatMap(p => p.seg.map(q => [q.ax*T+12, q.ay*T+12, (q.ax+q.dx*q.l)*T+12, (q.ay+q.dy*q.l)*T+12]));
  const im = g.createImageData(W, H), rgb = {}, put = (x, y, col) => { const v = rgb[col] ??= hex(col), i = (y*W+x)*4; im.data[i] = v[0]; im.data[i+1] = v[1]; im.data[i+2] = v[2]; im.data[i+3] = 255; };
  const D = new Float32Array(W*H), soft = !['metal', 'brick'].includes(L.st);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let d = 99; for (const [a, b, e, f] of segs) { const dx = Math.max(Math.min(a, e)-x, 0, x-Math.max(a, e)), dy = Math.max(Math.min(b, f)-y, 0, y-Math.max(b, f)); d = Math.min(d, soft ? Math.hypot(dx, dy) : Math.max(dx, dy)); } D[y*W+x] = d + (soft ? (noise(x+40, y+9, 5)-.5)*2.2 : 0); }
  const cr = shade(L.g[1], -.28);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = D[y*W+x], up = y > 1 ? D[(y-2)*W+x] : d, by = BAYER[(y&3)*4 + (x&3)];
    if (d < 10) { // mặt đường
      const rx = x % 8, ry = y % 6, row = y/6|0; let col = L.p[0];
      if (L.st === 'dirt') { const n = noise(x, y, 7); col = n > .62 + by*.12 ? L.p[2] : n < .3 + by*.1 ? L.p[1] : L.p[0]; }
      if (L.st === 'cobble') { const X = x + (row%2)*4, k = gr[((X/8|0)*7 + row*13) % 400]; col = X%8 === 0 || ry === 0 ? shade(L.p[1], -.18) : ry === 1 ? L.p[2] : k < .35 ? L.p[1] : k > .8 ? L.p[2] : L.p[0]; }
      if (L.st === 'brick') { const X = x + (row%2)*6; col = X%12 === 0 || ry === 0 ? L.p[1] : ry === 1 ? L.p[2] : gr[((X/12|0)*5 + row*11) % 400] < .2 ? shade(L.p[0], -.08) : L.p[0]; }
      if (L.st === 'wood') { col = y%5 === 0 ? shade(L.p[1], -.25) : y%5 === 1 ? L.p[2] : (x + (y/5|0)*11) % 24 === 0 ? shade(L.p[1], -.25) : noise(x*.4, y*3, 3) > .7 ? L.p[1] : L.p[0]; }
      if (L.st === 'metal') { const a = x%24, b = y%24; col = a === 0 || b === 0 ? L.p[1] : a === 1 || b === 1 ? L.p[2] : a > 10 && a < 13 && b > 10 && b < 13 ? '#48f0ff' : L.p[0]; }
      if (L.st === 'crack') { const n = Math.abs(noise(x, y, 9)-.5); col = n < .025 ? '#ff8a3a' : n < .06 ? '#8a3428' : noise(x+7, y, 6) > .6 ? L.p[2] : L.p[0]; }
      put(x, y, up >= 10 ? shade(col, -.28) : col);
    } else if (d < 11.6) put(x, y, L.e);
    else if (d < 13 && (th === 'tuonglai' || th === 'lua')) put(x, y, by < .5 ? shade(L.e, -.45) : L.g[1]);
    else if (d < 13.4) put(x, y, by < .55 ? cr : L.g[1]);
    else { const n = noise(x, y, 26)*.65 + noise(x+99, y+50, 9)*.35; put(x, y, n > .56 + (by-.5)*.14 ? L.g[2] : n < .42 + (by-.5)*.14 ? L.g[1] : L.g[0]); }
  }
  g.putImageData(im, 0, 0);
  const far = (x, y) => D[(y|0)*W+(x|0)] > 15;
  if (th === 'tuonglai') { g.globalAlpha = .5; for (let x = 0; x < W; x += T) for (let y = 0; y < H; y++) if (far(x, y)) r(x, y, 1, 1, L.g[1]); for (let y = 0; y < H; y += T) for (let x = 0; x < W; x++) if (far(x, y)) r(x, y, 1, 1, L.g[1]); g.globalAlpha = 1; }
  for (let i = 0; i < 170; i++) { const x = rnd()*(W-4), y = 3+rnd()*(H-6); if (!far(x, y) || !far(x+3, y)) continue;
    const q = rnd(); if (['viet', 'trung', 'halong', 'nam'].includes(th) && q < .75) { r(x, y, 1, 3, L.g[1]); r(x+1, y-1, 1, 3, L.g[2]); r(x+3, y, 1, 3, L.g[2]); }
    else if (q < .85) r(x, y, 2+rnd()*4|0, 1, rnd() < .5 ? L.g[2] : L.g[1]); else { const k = pick(L.bits); r(x, y, 1, 1, k); r(x+1, y+1, 1, 1, k); r(x-1, y+1, 1, 1, k); r(x, y+2, 1, 1, k); r(x, y+1, 1, 1, '#fff6c0'); } }
  // ao, hồ, dung nham: các ô liền nhau nối thành một mặt
  const pool = new Set(game.blocks.filter(b => b.t < 0).map(b => b.x+','+b.y)), P = (x, y) => pool.has(x+','+y); c.water = [];
  const area = (k, col) => { for (const q of pool) { const [x, y] = q.split(',').map(Number), a = P(x-1, y) ? 0 : k, b = P(x, y-1) ? 0 : k, e = T-a-(P(x+1, y) ? 0 : k), f = T-b-(P(x, y+1) ? 0 : k); r(x*T+a+2, y*T+b, e-4, f, col); r(x*T+a, y*T+b+2, e, f-4, col); if (P(x-1, y)) r(x*T, y*T+b, 3, f, col); if (P(x+1, y)) r(x*T+T-3, y*T+b, 3, f, col); if (P(x, y-1)) r(x*T+a, y*T, e, 3, col); if (P(x, y+1)) r(x*T+a, y*T+T-3, e, 3, col); } };
  area(1, L.w[2]); area(3, shade(L.w[0], -.25)); g.save(); g.translate(0, 1); area(4, L.w[0]); g.restore();
  for (const q of pool) { const [x, y] = q.split(',').map(Number); c.water.push([x, y]); if (th === 'viet') for (let i = 0; i < 9; i++) { const a = x*T+6+(i%3)*5, b = y*T+6+(i/3|0)*5; r(a, b, 1, 3, '#d8e85a'); r(a-1, b-1, 1, 2, '#9ccc3c'); r(a+1, b-1, 1, 2, '#9ccc3c'); } }
  // vật cao vẽ riêng để xếp lớp với tướng
  c.tall = game.blocks.filter(b => b.t >= 0).map(b => { const img = prop(th, b.t % PROPS[th].length); g.fillStyle = '#0003'; g.fillRect(b.x*T+3, b.y*T+19, 19, 4); g.fillRect(b.x*T+5, b.y*T+18, 15, 6); return { x: Math.max(0, Math.min(W-img.width, b.x*T+12-(img.width>>1))), y: b.y, img }; });
  c.wave = L.w[1]; return c;
}

// ---- tranh bìa: tòa thành ở tâm, bầu trời của bốn giới tỏa ra từ đó. Trả về hàm vẽ từng khung hình.
const blend = (a, b, t) => { a = hex(a); b = hex(b); return '#' + a.map((v, i) => Math.round(v+(b[i]-v)*t).toString(16).padStart(2, '0')).join(''); };
const CITADEL = [136, 118, ({ r, m, e }) => {
  const S = '#d9c6a4', D = '#a78e78', K = '#7c6470', RO = '#c8433c', RH = '#ee7a4e', G = '#ffcf5a';
  // tháp giữa ba tầng mái cong
  const roof = (y, w, h) => { for (let i = 0; i < h; i++) { const z = Math.round(w*(.45+.55*(i/h)**1.6)); r(68-z, y+i, z*2, 1, i < 2 ? RH : RO); r(68+z*.35|0, y+i, z*.65|0, 1, '#96303a'); } m(68-w-3, y+h-4, 5, 2, G); m(68-w-4, y+h-7, 2, 4, G); r(68-w, y+h-1, w*2, 2, G); };
  r(54, 60, 28, 40, S); r(70, 60, 12, 40, D); r(57, 38, 22, 18, S); r(70, 38, 9, 18, D); r(60, 19, 16, 14, S); r(70, 19, 6, 14, D);
  roof(50, 25, 11); roof(28, 20, 10); roof(8, 15, 11); r(67, 1, 2, 8, G); r(66, 4, 4, 2, '#fff3c0');
  for (const [y, n] of [[41, 3], [23, 2], [64, 3]]) for (let i = 0; i < n; i++) r(68-n*3+i*6+1, y, 4, 6, '#ffe27a'), r(68-n*3+i*6+1, y, 4, 2, '#fff6c8');
  // tháp canh hai bên
  for (const x of [3, 111]) { r(x+2, 52, 18, 62, S); r(x+13, 52, 7, 62, D); r(x, 46, 22, 9, S); r(x+14, 46, 8, 9, D); for (let i = 0; i < 4; i++) r(x+i*6, 42, 4, 5, i > 2 ? D : S); r(x+8, 62, 5, 9, '#3a2440'); r(x+8, 62, 5, 3, '#ffb84a'); }
  // tường thành
  r(20, 74, 96, 40, S); for (let i = 0; i < 9; i++) r(23+i*11, 69, 7, 6, S); r(20, 80, 96, 2, D); r(20, 106, 96, 8, D);
  for (let y = 0; y < 5; y++) for (let i = 0; i < 9; i++) { const x = 22 + i*11 + (y%2)*5; if (x < 50 || x > 80) r(x, 85+y*5, 6, 1, D); }
  m(28, 84, 11, 20, '#c8433c'); m(28, 84, 11, 3, G); m(32, 91, 3, 7, G); m(28, 104, 5, 2, '#96303a');
  // cổng
  e(67.5, 88, 15, 13, K); r(53, 88, 30, 26, K); e(67.5, 90, 11, 11, '#ffd46a'); r(57, 90, 22, 24, '#ffd46a'); e(67.5, 95, 7, 9, '#fff3c0'); r(61, 95, 14, 19, '#fff3c0');
}];
let citadel;
function poster(cv, W, H) {
  cv.width = W; cv.height = H; const g = cv.getContext('2d'), base = mk(W, H), q = base.getContext('2d'), { r, e, l } = tools(q, W), gy = Math.round(H*.6), cx = W/2, P4 = Math.PI/4;
  let sd = 77; const rnd = () => (sd = (sd*16807) % 2147483647) / 2147483647;
  const K = ['viet', 'trung', 'samac', 'tuonglai'];
  const SKY = [['#fff0b0', '#cfe08a', '#6cb887', '#2f8a7c', '#15566a', '#0d3350'], ['#fff0c8', '#bfe0f0', '#74b0ea', '#3f78cc', '#2a4c9c', '#1b2c6c'], ['#fff2b8', '#ffd070', '#fb9a4a', '#e2603e', '#a83a4a', '#5e2348'], ['#ffe0c8', '#ff9ab8', '#d85cb0', '#8a3aa4', '#4a2482', '#231650']];
  const GND = [['#8ed05a', '#5fae48', '#3a7f44', '#1f5140'], ['#a8c27a', '#6f9a6a', '#456c62', '#2a4452'], ['#ffd888', '#eeb260', '#c07e4a', '#74484a'], ['#8a78d8', '#5f50b0', '#41367f', '#261f52']];
  const im = q.createImageData(W, H), rgb = {}, R = Math.hypot(W*.45, gy);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const by = BAYER[(y&3)*4 + (x&3)], dx = x-cx, up = y < gy, dy = up ? gy-y+8 : y-gy+8; let col;
    let a = Math.atan2(dy, dx*(up ? 1 : .5)); a = (Math.PI - a)/P4; const near = a - Math.round(a), edge = Math.round(a) > 0 && Math.round(a) < 4 && Math.abs(near)*Math.hypot(dx, dy) < 2.2 + Math.hypot(dx, dy)*.012;
    const k = Math.max(0, Math.min(3, Math.floor(a + (by-.5)*.05)));
    if (up) { const v = Math.min(4.99, Math.max(0, Math.hypot(dx*.8, dy)/R*6.2 - .5)) - (edge ? .9 : 0), t = Math.max(0, Math.floor(v + by - .5)); col = SKY[k][Math.min(5, t)]; }
    else { const v = (y-gy)/(H-gy)*3.6; col = GND[k][Math.max(0, Math.min(3, Math.floor(v + by - .5)))]; }
    const c = rgb[col] ??= hex(col), i = (y*W+x)*4; im.data[i] = c[0]; im.data[i+1] = c[1]; im.data[i+2] = c[2]; im.data[i+3] = 255;
  }
  q.putImageData(im, 0, 0);
  const stars = []; for (let i = 0; i < 26; i++) stars.push([W*.72+rnd()*W*.28, rnd()*gy*.55, rnd()*6]);
  // cảnh của từng giới ở chân trời
  const w = W/4, u = Math.min(1.25, Math.max(.72, w/92)), hill = (px, h, z, c1, c2) => { px = Math.round(px); for (let y = 0; y < h; y++) { const f = z*Math.sqrt(y/h)*(1+.07*Math.sin(y*.16+px)); r(px-f, gy-h+y, f*2, 1, c1); r(px+f*.15, gy-h+y, f*.85, 1, c2); } };
  // núi đá vôi và nhà sàn
  hill(w*.95, 40*u, 17*u, '#5aa884', '#3f8f78'); hill(w*.2, 74*u, 20*u, '#3f9078', '#2c7068'); hill(w*.62, 56*u, 17*u, '#2f7a62', '#205a52'); hill(-2, 46*u, 22*u, '#256a54', '#1a4c46');
  { const x = Math.round(w*.42), y = gy-20; r(x, y+8, 20, 8, '#a8623a'); r(x+12, y+8, 8, 8, '#7c4430'); for (let i = 0; i < 9; i++) r(x-4+i*.6, y+7-i, 28-i*1.2, 1, i%3 ? '#e0b050' : '#b98238'); r(x-5, y+3, 2, 5, '#c8433c'); r(x+23, y+3, 2, 5, '#c8433c'); r(x+2, y+16, 2, 5, '#5a3428'); r(x+16, y+16, 2, 5, '#5a3428'); r(x+6, y+10, 4, 6, '#ffe27a'); }
  // lâu đài
  { const x = Math.round(w*1.32), t = (d, h, z) => { r(x+d, gy-h, z, h, '#7f97cc'); r(x+d+z*.55, gy-h, z*.45, h, '#5870ac'); for (let i = 0; i < z*1.3; i++) r(x+d-1+i*.4, gy-h-i, z+2-i*.8, 1, i < 2 ? '#e2605a' : '#c2424e'); r(x+d+z*.35, gy-h+7, 2, 4, '#ffe27a'); }; hill(w*1.72, 34*u, 26*u, '#6c94c4', '#5478ac'); t(-15*u, 44*u, 9); t(12*u, 40*u, 9); t(-4*u, 66*u, 12); r(x-15*u, gy-26*u, 34*u, 26*u, '#8fa6d8'); r(x+4, gy-26*u, 19*u-4, 26*u, '#667eb8'); for (let i = 0; i < 5; i++) r(x-15*u+i*7*u, gy-29*u, 4*u, 4, '#8fa6d8'); }
  // kim tự tháp
  for (const [d, h] of [[2.98, 40], [2.62, 58], [2.28, 30]]) for (let y = 0; y < h*u; y++) { const x = Math.round(w*d), z = y*.95; r(x-z, gy-h*u+y, z+1, 1, y%7 ? '#ffc766' : '#f0ac50'); r(x, gy-h*u+y, z, 1, y%7 ? '#c4643e' : '#a84e38'); }
  // thành phố tương lai
  for (let row = 0; row < 2; row++) for (let x = w*3.12+row*5; x < W; x += 11*u) { const h = (row ? 14+rnd()*24 : 34+rnd()*46)*u, z = Math.round((row ? 11 : 9)*u); r(x, gy-h, z, h, row ? '#2c1f62' : '#4a2f86'); r(x+z-3, gy-h, 3, h, row ? '#1e1548' : '#38226c'); r(x, gy-h, z, 1, '#7ff6ff'); for (let y = gy-h+4; y < gy-3; y += 4) for (let j = 2; j < z-3; j += 3) if (rnd() < .5) r(x+j, y, 1, 2, rnd() < .6 ? '#7ff6ff' : '#ffcf5a'); }
  e(w*3.62, gy*.42, 11*u, 11*u, '#ffc0dc'); e(w*3.62+3*u, gy*.42+2*u, 8*u, 8*u, '#f078b8'); l(w*3.62-18*u, gy*.42+5*u, w*3.62+18*u, gy*.42-5*u, '#7ff6ff', 1);
  // chân trời mờ sáng, cỏ đá
  for (let x = 0; x < W; x++) if ((x*7)%5) r(x, gy-1, 1, 1, '#fff0c0');
  for (let i = 0; i < W*(H-gy)/90; i++) { const y = gy+4+rnd()*(H-gy), x = rnd()*W, k = Math.min(3, Math.max(0, Math.floor((Math.PI - Math.atan2(y-gy+8, (x-cx)*.5))/P4))); r(x, y, 2+rnd()*4|0, 1, GND[k][Math.min(3, (y-gy)/(H-gy)*3.4 + (rnd() < .5 ? 1 : -.6) | 0)] || GND[k][0]); }
  // đường lát đá từ cổng ra
  for (let y = gy+4; y < H; y++) { const z = 9 + (y-gy)*.52, b = BAYER[(y&3)*4], n = Math.floor(Math.sqrt((y-gy)*9)); r(cx-z-1, y, z*2+2, 1, '#6a4a4a'); r(cx-z, y, z*2, 1, y > gy+(H-gy)*(.5+b*.2) ? '#a07a68' : '#dcbc90'); if (Math.floor(Math.sqrt((y+1-gy)*9)) !== n) r(cx-z, y, z*2, 1, '#8a6458'); else for (let i = -3; i < 4; i++) r(cx+(i+(n%2)*.5)*z*.34, y, 1, 1, '#8a6458'); }
  citadel ??= sprite(...CITADEL, '#1d1030'); const cs = H*.34 > 180 ? 1.5 : 1, cw = 136*cs, ch = 118*cs, ox = Math.round(cx-cw/2), oy = Math.round(gy+13-ch);
  q.globalAlpha = .35; e(cx, gy+13, cw*.56, 6, '#1d1030'); q.globalAlpha = 1; q.imageSmoothingEnabled = false; q.drawImage(citadel, ox, oy, cw, ch);
  // tối dần ở mép dưới để nổi bảng chọn
  for (let y = Math.round(H*.7); y < H; y++) for (let x = 0; x < W; x++) if (BAYER[(y&3)*4+(x&3)] < (y/H-.72)*2.6) r(x, y, 1, 1, '#1d1636');
  const line = [['hiepsi', -.16, 0], ['giong', -.29, 1], ['tesla', .16, 0], ['x9', .29, 1], ['nothan', -.42, 0], ['ra', .42, 0], ['auco', -.4, 2], ['tuthan', .42, 2]].filter((_, i) => i < (W > 330 ? 8 : 4));
  const cloud = [[.1, .3, 1], [.46, .16, .7], [.8, .34, .8]], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return t => {
    if (calm) t = 0; g.imageSmoothingEnabled = false; g.drawImage(base, 0, 0); const G = tools(g, W);
    for (const [x, y, p] of stars) if (Math.sin(t*1.7+p) > -.4) G.r(x, y, 1, 1, '#fff');
    for (const [x, y, s] of cloud) { const X = ((x*W + t*3*s) % (W+70)) - 35, Y = y*gy; g.globalAlpha = .55; G.r(X-20*s, Y, 40*s, 4, '#fff4e0'); G.r(X-11*s, Y-4, 24*s, 4, '#fff4e0'); G.r(X-28*s, Y+4, 50*s, 2, '#fff4e0'); g.globalAlpha = 1; }
    // cờ trên tháp canh
    for (const x of [14, 122]) { const X = ox+x*cs, Y = oy+22*cs; G.r(X-1, Y, 2, 21*cs, '#1d1030'); for (let i = 0; i < 15; i++) G.r(X+1+i, Y+1+Math.round(Math.sin(t*5-i*.5)*1.4*(i/12)), 1, 9-(i > 11 ? 3 : 0), i > 12 ? '#ff8a5a' : '#ffcf5a'); }
    for (let i = 0; i < 14; i++) { const p = (t*.12 + i*.31) % 1; G.r(cx+Math.sin(i*2.4+p*4)*(16+i*3), gy+10-p*gy*.7, 1+(i%3 === 0), 1+(i%3 === 0), p > .7 ? '#ffb84a' : '#fff0b0'); }
    line.forEach(([k, x, row], i) => { const z = 48, X = Math.round(cx+(W > 400 ? x*.95+Math.sign(x)*.045 : x)*Math.min(W, 420)-z/2), Y = gy+4+row*7+(W > 330 ? 0 : -5), b = Math.sin(t*3+i*1.3) > .3 ? 1 : 0; g.globalAlpha = .35; G.e(X+24, Y+45, 17, 3, '#1d1030'); g.globalAlpha = 1; g.drawImage(SPR[k], X, Y-b, z, z+b); });
  };
}

// ---- biểu tượng trang bị và hệ
const BL = '#e8f2ff', GO = '#f2c14e', WD = '#94562f', RD = '#e2453f', GR = '#5fc46a', BU = '#58b8ff', PU = '#b07cff', ST = '#9aa6bd';
const ICON_ART = {
  k: ({ r, l }) => { l(10, 2, 4, 8, BL, 2); r(2, 9, 5, 1, GO); r(3, 8, 1, 4, GO); r(1, 11, 2, 2, WD); },
  c: ({ r, l }) => { l(4, 1, 10, 4, WD, 2); l(10, 4, 10, 9, WD, 2); l(10, 9, 4, 12, WD, 2); r(4, 2, 1, 11, BL); },
  g: ({ r, l, e }) => { l(8, 6, 2, 12, WD, 2); e(9.5, 4, 3, 3, PU); r(8, 2, 2, 2, '#fff'); },
  a: ({ r, m }) => { m(2, 2, 4, 3, ST); m(3, 4, 4, 8, ST); m(5, 5, 2, 6, BL); r(6, 2, 2, 10, '#6d7592'); },
  d: ({ r }) => { r(1, 5, 12, 5, '#a5432f'); r(1, 5, 12, 1, '#d9704a'); r(4, 4, 6, 7, GO); r(6, 6, 2, 3, RD); },
  b: ({ r, e }) => { e(6.5, 9, 4, 4, BU); r(5, 2, 4, 4, '#cfe8ff'); r(5, 1, 4, 1, WD); r(5, 8, 2, 2, '#fff'); },
  kk: ({ r, l }) => { l(11, 1, 4, 8, '#ffe27a', 3); l(11, 2, 5, 8, '#fff', 1); r(1, 9, 7, 2, GO); r(1, 11, 3, 2, RD); },
  kc: ({ r, l }) => { r(2, 6, 10, 2, WD); l(8, 1, 11, 4, GO, 2); l(11, 9, 8, 12, GO, 2); r(3, 3, 8, 1, BL); r(3, 10, 8, 1, BL); r(1, 5, 3, 4, WD); },
  kg: ({ r, l, e }) => { l(11, 1, 5, 7, PU, 2); l(12, 1, 6, 7, '#e8d9ff', 1); r(2, 8, 6, 1, GO); r(2, 10, 2, 3, WD); r(10, 9, 2, 2, PU); r(3, 3, 2, 2, PU); },
  ka: ({ r, l }) => { l(3, 12, 9, 3, WD, 2); r(6, 1, 6, 5, ST); r(11, 1, 2, 7, BL); r(5, 2, 1, 3, ST); },
  kd: ({ r, l }) => { l(10, 1, 6, 8, ST, 4); l(13, 1, 9, 8, BL, 1); r(3, 9, 6, 2, RD); r(2, 11, 3, 2, WD); },
  kb: ({ r, l }) => { l(10, 1, 3, 9, BL, 2); l(3, 1, 10, 9, BL, 2); r(1, 9, 4, 1, GO); r(9, 9, 4, 1, GO); r(6, 4, 2, 2, RD); },
  cc: ({ r, l }) => { l(4, 1, 11, 5, GR, 2); l(11, 5, 11, 8, GR, 2); l(11, 8, 4, 12, GR, 2); r(4, 2, 1, 10, '#fff'); r(1, 4, 4, 1, BL); r(0, 7, 6, 1, BL); r(1, 10, 4, 1, BL); },
  cg: ({ r, l }) => { l(8, 1, 4, 6, '#ffe27a', 2); r(4, 6, 6, 2, '#ffe27a'); l(9, 7, 4, 12, '#ffe27a', 2); r(1, 2, 2, 2, BU); r(11, 10, 2, 2, BU); },
  ca: ({ r, e }) => { r(1, 5, 9, 4, ST); r(9, 3, 4, 8, '#6d7592'); r(11, 4, 2, 6, BU); r(3, 9, 2, 3, WD); r(2, 5, 6, 1, BL); },
  cd: ({ r }) => { r(6, 5, 2, 8, WD); r(2, 1, 10, 5, ST); r(2, 1, 10, 1, BL); r(1, 2, 1, 3, GO); r(12, 2, 1, 3, GO); },
  cb: ({ r, e }) => { e(6.5, 7, 5, 5, GO); e(6.5, 7, 3, 3, '#1b2c4e'); r(6, 4, 1, 4, '#fff'); r(7, 7, 2, 1, '#fff'); r(5, 1, 4, 1, GO); },
  gg: ({ r }) => { r(1, 10, 12, 2, PU); r(3, 7, 8, 3, PU); r(4, 4, 6, 3, PU); r(6, 1, 4, 3, PU); r(3, 9, 8, 1, GO); r(6, 5, 2, 2, '#ffe27a'); },
  ga: ({ r, e }) => { e(6.5, 5, 4, 4, GO); e(6.5, 5, 3, 3, '#8a5cc8'); r(5, 3, 2, 2, '#e8d9ff'); r(6, 9, 2, 4, GO); },
  gd: ({ r }) => { r(2, 2, 10, 10, '#a92f36'); r(3, 10, 9, 2, '#fbe9c6'); r(6, 4, 3, 5, '#ff9a2e'); r(7, 3, 1, 2, '#ffe27a'); r(7, 6, 1, 3, '#ffe27a'); r(2, 2, 1, 10, '#6a1a24'); },
  gb: ({ r, e }) => { e(6.5, 8, 5, 5, PU); r(5, 1, 4, 4, '#cfe8ff'); r(4, 1, 6, 1, GO); r(4, 8, 6, 1, '#fff'); r(5, 6, 2, 2, '#fff'); },
  aa: ({ r, m }) => { m(3, 3, 4, 9, '#6d7592'); m(1, 1, 2, 3, RD); m(0, 6, 3, 1, RD); m(1, 10, 2, 1, RD); r(6, 4, 2, 7, BL); },
  ad: ({ r, m }) => { r(2, 1, 10, 8, BU); r(3, 9, 8, 2, BU); r(5, 11, 4, 2, BU); r(6, 1, 2, 11, GO); r(2, 4, 10, 2, GO); },
  ab: ({ r, e }) => { r(2, 4, 10, 7, RD); r(2, 3, 10, 2, '#fbe9c6'); r(2, 10, 10, 2, '#fbe9c6'); r(4, 5, 1, 5, GO); r(9, 5, 1, 5, GO); r(6, 0, 1, 3, WD); r(10, 0, 1, 3, WD); },
  dd: ({ r, e, m }) => { m(1, 2, 5, 5, RD); r(2, 6, 10, 3, RD); r(4, 9, 6, 2, RD); r(6, 11, 2, 1, RD); r(3, 3, 2, 2, '#ffd0c0'); r(6, 4, 2, 5, '#ffcf4a'); },
  db: ({ r, m }) => { r(6, 1, 2, 12, GO); r(3, 4, 8, 2, GO); m(1, 6, 4, 3, '#fff'); m(2, 9, 3, 1, '#fff'); r(6, 4, 2, 2, GR); },
  bb: ({ r }) => { r(2, 1, 10, 2, GO); r(2, 11, 10, 2, GO); r(3, 3, 8, 2, BU); r(5, 5, 4, 1, BU); r(6, 6, 2, 2, '#fff'); r(5, 8, 4, 1, BU); r(3, 9, 8, 2, BU); },
  tool: ({ r, l }) => { l(3, 1, 6, 6, ST, 2); l(10, 1, 7, 6, ST, 2); r(5, 6, 4, 2, BL); l(5, 8, 2, 12, RD, 2); l(8, 8, 11, 12, RD, 2); },
  viet: ({ e, r }) => { e(6.5, 6.5, 5.5, 5.5, GO); e(6.5, 6.5, 3.5, 3.5, '#a5432f'); r(6, 1, 2, 12, GO); r(1, 6, 12, 2, GO); e(6.5, 6.5, 1.5, 1.5, '#fff0a8'); },
  trung: ({ r }) => { r(2, 5, 10, 8, BL); r(1, 2, 3, 4, BL); r(6, 2, 2, 4, BL); r(10, 2, 3, 4, BL); r(5, 8, 4, 5, '#2c3a66'); },
  samac: ({ r }) => { for (let i = 0; i < 6; i++) r(6-i, 2+i*1.8, 2+i*2, 2, i%2 ? '#d99a3e' : '#ffd982'); },
  tuonglai: ({ e, l }) => { e(6.5, 6.5, 4, 4, '#ee62ae'); l(0, 9, 13, 4, '#7ff6ff', 1); },
  dodon: ({ r }) => { r(2, 1, 10, 7, ST); r(3, 8, 8, 2, ST); r(5, 10, 4, 2, ST); r(6, 2, 2, 8, BL); },
  dausi: ({ r, l }) => { l(2, 2, 10, 10, BL, 2); l(10, 2, 2, 10, BL, 2); r(1, 10, 3, 3, RD); r(10, 10, 3, 3, RD); },
  xathu: ({ r, e }) => { e(6.5, 6.5, 5.5, 5.5, RD); e(6.5, 6.5, 3.5, 3.5, '#fff'); e(6.5, 6.5, 1.5, 1.5, RD); },
  phapsu: ({ r }) => { r(6, 0, 2, 14, PU); r(0, 6, 14, 2, PU); r(4, 4, 6, 6, '#e8d9ff'); },
  thansu: ({ r, e }) => { e(6.5, 3.5, 3, 3, GO); r(6, 6, 2, 7, GO); r(3, 8, 8, 2, GO); },
  cogioi: ({ r, e }) => { r(5, 0, 4, 14, '#7fd6e0'); r(0, 5, 14, 4, '#7fd6e0'); r(2, 2, 10, 10, '#7fd6e0'); e(6.5, 6.5, 2.5, 2.5, '#1b2c4e'); },
  phudong: ({ r }) => { r(3, 5, 8, 8, '#ff7a2e'); r(5, 1, 3, 5, '#ff7a2e'); r(10, 3, 2, 4, '#ff7a2e'); r(5, 8, 4, 5, '#ffe27a'); },
  longtoc: ({ r, l }) => { r(3, 4, 8, 7, '#5fe0c0'); r(9, 7, 4, 4, '#5fe0c0'); l(4, 3, 2, 0, GO, 2); l(8, 3, 9, 0, GO, 2); r(8, 5, 2, 2, '#1c1020'); r(4, 11, 5, 2, '#2fae98'); },
};
const l3 = r => { r(1, 5, 3, 1, '#fff'); r(0, 7, 4, 1, '#fff'); r(1, 9, 3, 1, '#fff'); };
const CAPE = '#7a5ad0', GLOVE = '#e8704a';
Object.assign(ICON_ART, {
  n: ({ r }) => { r(3, 5, 8, 6, GLOVE); r(3, 2, 2, 4, GLOVE); r(6, 1, 2, 5, GLOVE); r(9, 2, 2, 4, GLOVE); r(1, 6, 2, 3, GLOVE); r(3, 11, 8, 2, '#fbe9c6'); r(4, 6, 2, 2, '#ffb090'); },
  m: ({ r, m }) => { r(4, 1, 6, 2, GO); r(3, 3, 8, 5, CAPE); r(2, 7, 10, 6, CAPE); r(6, 3, 2, 10, '#9a80f0'); m(3, 11, 1, 2, '#4a3494'); },
  kn: ({ r, l }) => { l(3, 12, 9, 2, WD, 2); l(2, 2, 11, 3, '#ff4a5a', 2); l(1, 4, 3, 1, '#ff9aa0', 1); r(11, 3, 2, 3, '#ff4a5a'); },
  km: ({ r, l }) => { l(11, 1, 5, 7, BL, 2); r(2, 8, 6, 1, GO); r(2, 10, 2, 2, WD); r(9, 8, 3, 4, RD); r(10, 7, 1, 1, RD); r(9, 9, 1, 1, '#fff'); },
  cn: ({ r, l, e }) => { e(5, 8, 4, 4, RD); r(4, 6, 2, 2, '#ff9a90'); l(12, 1, 4, 9, BL, 1); r(10, 1, 3, 3, GO); l(2, 11, 3, 10, BL, 2); },
  cm: ({ r, l }) => { l(4, 1, 10, 4, CAPE, 2); l(10, 4, 10, 9, CAPE, 2); l(10, 9, 4, 12, CAPE, 2); r(4, 2, 1, 11, '#e8d9ff'); r(1, 6, 8, 2, '#7ff6ff'); },
  gn: ({ r }) => { r(3, 5, 8, 7, PU); r(3, 2, 2, 4, PU); r(6, 1, 2, 5, PU); r(9, 2, 2, 4, PU); r(5, 7, 4, 3, '#ffe27a'); r(6, 7, 1, 1, '#fff'); r(3, 12, 8, 1, GO); },
  gm: ({ r, l, e }) => { r(6, 5, 2, 9, '#7a80a0'); e(6.5, 3.5, 3, 3, '#7ff6ff'); l(1, 6, 4, 9, '#ffe27a', 1); l(12, 6, 9, 9, '#ffe27a', 1); r(5, 2, 2, 2, '#fff'); },
  an: ({ r, m }) => { m(2, 2, 4, 3, '#5fc48a'); m(3, 4, 4, 8, '#5fc48a'); r(6, 2, 2, 10, '#2f7a54'); l3(r); },
  am: ({ r }) => { r(3, 2, 8, 4, '#a09bb2'); r(2, 6, 10, 6, '#8f8aa0'); r(4, 4, 2, 2, '#ffb03a'); r(8, 4, 2, 2, '#ffb03a'); r(5, 9, 4, 1, '#4a4658'); r(3, 12, 8, 1, '#5a5568'); },
  dn: ({ r }) => { r(2, 4, 10, 7, '#d9a441'); r(2, 2, 2, 3, '#d9a441'); r(5, 1, 2, 4, '#d9a441'); r(8, 1, 2, 4, '#d9a441'); r(3, 7, 8, 1, '#8a5a1c'); r(6, 8, 3, 3, RD); r(3, 11, 8, 2, '#8a5a1c'); },
  dm: ({ r, m }) => { r(4, 1, 6, 2, '#eafcff'); r(3, 3, 8, 5, '#6fc0e8'); r(2, 7, 10, 6, '#6fc0e8'); r(6, 5, 2, 6, '#fff'); r(4, 7, 6, 2, '#fff'); },
  bn: ({ r, e }) => { e(6.5, 8.5, 4, 4, '#5fc46a'); r(5, 2, 4, 4, '#cfe8ff'); r(4, 1, 6, 1, WD); r(5, 7, 1, 3, '#fff'); r(8, 7, 1, 3, '#fff'); r(4, 10, 6, 1, '#fff'); },
  bm: ({ r }) => { r(2, 2, 10, 5, GO); r(4, 7, 6, 2, GO); r(6, 9, 2, 3, '#b9802c'); r(3, 12, 8, 1, GO); r(3, 2, 8, 2, BU); r(4, 4, 1, 2, '#fff0a8'); },
  nn: ({ r, m }) => { m(1, 3, 5, 7, RD); m(2, 4, 2, 2, '#ff9a90'); m(1, 10, 5, 2, '#fff'); r(6, 5, 2, 2, GO); },
  nm: ({ r }) => { r(3, 5, 8, 6, '#ffe9a8'); r(3, 2, 2, 4, '#ffe9a8'); r(6, 1, 2, 5, '#ffe9a8'); r(9, 2, 2, 4, '#ffe9a8'); r(1, 6, 2, 3, '#ffe9a8'); r(3, 11, 8, 2, CAPE); r(6, 7, 2, 2, '#fff'); },
  mm: ({ r, l }) => { l(2, 1, 4, 12, '#5fe0c0', 2); l(6, 1, 7, 12, '#5fe0c0', 2); l(10, 1, 10, 12, '#5fe0c0', 2); r(2, 1, 2, 2, '#eafff8'); r(6, 1, 2, 2, '#eafff8'); r(10, 1, 2, 2, '#eafff8'); },
  r: ({ r }) => { r(4, 2, 6, 2, '#ff8a7a'); r(2, 4, 10, 3, RD); r(3, 7, 8, 2, RD); r(5, 9, 4, 2, '#a01c2c'); r(6, 11, 2, 1, '#a01c2c'); r(4, 4, 2, 2, '#fff'); },
  e: ({ r }) => { r(4, 2, 6, 2, '#8a7ab0'); r(2, 4, 10, 3, '#4a3a6c'); r(3, 7, 8, 2, '#4a3a6c'); r(5, 9, 4, 2, '#30244a'); r(6, 11, 2, 1, '#30244a'); r(4, 4, 2, 2, '#e0d0ff'); },
  ...Object.fromEntries([['re', RD, '#5a4884'], ['rr', RD, RD], ['ee', '#5a4884', '#5a4884']].map(([k, a, b]) => [k, ({ r, m }) => { r(1, 8, 12, 4, GO); m(1, 3, 2, 5, GO); r(6, 1, 2, 7, GO); m(4, 6, 1, 2, GO); r(3, 9, 3, 2, a); r(8, 9, 3, 2, b); r(6, 2, 2, 1, '#fff'); }])),
  thuy: ({ r, e }) => { e(6.5, 9, 4, 4, '#4fc4ea'); r(5, 3, 4, 4, '#4fc4ea'); r(6, 1, 2, 2, '#4fc4ea'); r(4, 8, 2, 3, '#e0faff'); },
  ulinh: ({ r, e }) => { e(6.5, 5, 5, 4, '#cfc4f8'); r(2, 5, 10, 6, '#cfc4f8'); r(2, 11, 2, 2, '#cfc4f8'); r(6, 11, 2, 2, '#cfc4f8'); r(10, 11, 2, 2, '#cfc4f8'); r(4, 5, 2, 3, '#2c1c44'); r(8, 5, 2, 3, '#2c1c44'); },
  satthu: ({ r, l }) => { l(11, 1, 5, 7, BL, 2); l(12, 2, 6, 8, '#ff7088', 1); r(3, 7, 5, 2, RD); r(2, 10, 3, 3, WD); },
  troluc: ({ m, r }) => { r(5, 1, 4, 12, '#8fe0a0'); r(1, 5, 12, 4, '#8fe0a0'); r(6, 3, 2, 8, '#fff'); r(3, 6, 8, 2, '#fff'); },
  nhatthan: ({ r, e, l }) => { l(1, 1, 12, 12, '#ff8a2e', 1); l(12, 1, 1, 12, '#ff8a2e', 1); r(6, 0, 2, 14, '#ff8a2e'); r(0, 6, 14, 2, '#ff8a2e'); e(6.5, 6.5, 4, 4, '#ffd24a'); r(5, 5, 2, 2, '#fff'); },
  gold: ({ r, e }) => { e(6.5, 6.5, 5, 5, '#f2c14e'); r(6, 3, 2, 7, '#fff0a8'); },
  xp: ({ r }) => { r(3, 6, 8, 2, '#7ff6ff'); r(6, 2, 2, 10, '#7ff6ff'); r(4, 4, 6, 6, '#48c8e8'); },
  free: ({ r }) => { r(3, 2, 8, 2, '#8fe07a'); r(9, 4, 3, 3, '#8fe07a'); r(2, 6, 2, 4, '#8fe07a'); r(3, 10, 8, 2, '#8fe07a'); },
});
// Ấn: tấm huy hiệu viền vàng, giữa là biểu tượng của hệ
for (const k in EMB) { const t = EMB[k], [a] = [TRAITS[t].color]; ICON_ART[k] = (o, g) => { o.m(1, 0, 6, 9, GO); o.m(2, 9, 5, 2, GO); o.m(4, 11, 3, 2, GO); o.m(2, 1, 5, 8, shade(a, -.55)); o.m(3, 9, 4, 1, shade(a, -.55)); g.drawImage(sprite(14, 14, ICON_ART[t]), 0, 0, 14, 14, 3, 1, 8, 8); }; }
const ICO = {}, ICOURL = {}; for (const k in ICON_ART) { ICO[k] = sprite(14, 14, ICON_ART[k]); ICOURL[k] = ICO[k].toDataURL(); }

// ---- khung viền pixel, dùng làm border-image. Màu truyền vào theo bối cảnh.
const tile = fn => { const c = mk(24, 24); fn(tools(c.getContext('2d'), 24)); return c.toDataURL(); };
const cut = (r, x, y, w, h, c) => { r(x+2, y, w-4, h, c); r(x+1, y+1, w-2, h-2, c); r(x, y+2, w, h-4, c); };
const O = '#0b0d18';
function frame(fill, gem) { return tile(({ r }) => { // khung vàng của bàn cờ và hộp thoại
  cut(r, 0, 0, 24, 24, O); cut(r, 1, 1, 22, 22, '#c98a34'); r(3, 1, 18, 1, '#fff0a8'); r(1, 3, 1, 18, '#ffd97a'); r(3, 22, 18, 1, '#7a4a20'); r(22, 3, 1, 18, '#8f5a26'); r(3, 3, 18, 18, '#5a3418'); r(4, 4, 16, 16, fill);
  for (const [x, y] of [[0, 0], [18, 0], [0, 18], [18, 18]]) { r(x, y, 6, 6, O); r(x+1, y+1, 4, 4, '#ffcf5a'); r(x+1, y+1, 4, 1, '#fff6c8'); r(x+2, y+2, 2, 2, gem); } }); }
const panel = (fill, hi, lo) => tile(({ r }) => { cut(r, 0, 0, 24, 24, O); cut(r, 1, 1, 22, 21, hi); r(2, 2, 20, 19, fill); r(2, 20, 20, 2, lo); });
const well = (fill, rim, lit) => tile(({ r }) => { cut(r, 0, 0, 24, 24, rim); cut(r, 1, 1, 22, 21, O); r(2, 3, 20, 18, fill); if (lit) r(3, 22, 18, 1, lit); });
const button = (top, mid, low) => tile(({ r }) => { cut(r, 0, 0, 24, 24, O); cut(r, 1, 1, 22, 22, low); cut(r, 1, 1, 22, 18, mid); r(3, 1, 18, 2, top); });
// hoa văn nền: mặt trời kiểu trống đồng, rất chìm
function motif(bg, a, b) {
  const c = mk(48, 48), g = c.getContext('2d'), { r, e } = tools(g, 48); r(0, 0, 48, 48, bg);
  const ring = (x, y, d, n, c) => { for (let i = 0; i < n; i++) r(x+Math.cos(i/n*6.284)*d, y+Math.sin(i/n*6.284)*d, 1, 1, c); };
  for (let i = 0; i < 12; i++) { const t = i*Math.PI/6; for (let d = 6; d < 11; d++) r(24+Math.cos(t)*d, 24+Math.sin(t)*d, 1, 1, b); } e(24, 24, 3, 3, b); ring(24, 24, 14, 60, a); ring(24, 24, 17, 30, a);
  for (const [x, y] of [[0, 0], [48, 0], [0, 48], [48, 48]]) { e(x, y, 4, 4, a); ring(x, y, 8, 40, a); } return c.toDataURL();
}
