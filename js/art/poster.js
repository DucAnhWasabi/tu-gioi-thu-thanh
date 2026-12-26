// Tranh bìa ở màn hình chính.

const blend = (a, b, t) => {
  a = hex(a);
  b = hex(b);
  return (
    '#' +
    a
      .map((v, i) =>
        Math.round(v + (b[i] - v) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};

const CITADEL = [
  136,
  118,
  ({ r, m, e }) => {
    const S = '#d9c6a4';
    const D = '#a78e78';
    const K = '#7c6470';
    const RO = '#c8433c';
    const RH = '#ee7a4e';
    const G = '#ffcf5a';
    // tháp giữa ba tầng mái cong
    const roof = (y, w, h) => {
      for (let i = 0; i < h; i++) {
        const z = Math.round(w * (0.45 + 0.55 * (i / h) ** 1.6));
        r(68 - z, y + i, z * 2, 1, i < 2 ? RH : RO);
        r((68 + z * 0.35) | 0, y + i, (z * 0.65) | 0, 1, '#96303a');
      }
      m(68 - w - 3, y + h - 4, 5, 2, G);
      m(68 - w - 4, y + h - 7, 2, 4, G);
      r(68 - w, y + h - 1, w * 2, 2, G);
    };
    r(54, 60, 28, 40, S);
    r(70, 60, 12, 40, D);
    r(57, 38, 22, 18, S);
    r(70, 38, 9, 18, D);
    r(60, 19, 16, 14, S);
    r(70, 19, 6, 14, D);
    roof(50, 25, 11);
    roof(28, 20, 10);
    roof(8, 15, 11);
    r(67, 1, 2, 8, G);
    r(66, 4, 4, 2, '#fff3c0');
    for (const [y, n] of [
      [41, 3],
      [23, 2],
      [64, 3],
    ])
      for (let i = 0; i < n; i++)
        (r(68 - n * 3 + i * 6 + 1, y, 4, 6, '#ffe27a'), r(68 - n * 3 + i * 6 + 1, y, 4, 2, '#fff6c8'));
    // tháp canh hai bên
    for (const x of [3, 111]) {
      r(x + 2, 52, 18, 62, S);
      r(x + 13, 52, 7, 62, D);
      r(x, 46, 22, 9, S);
      r(x + 14, 46, 8, 9, D);
      for (let i = 0; i < 4; i++) r(x + i * 6, 42, 4, 5, i > 2 ? D : S);
      r(x + 8, 62, 5, 9, '#3a2440');
      r(x + 8, 62, 5, 3, '#ffb84a');
    }
    // tường thành
    r(20, 74, 96, 40, S);
    for (let i = 0; i < 9; i++) r(23 + i * 11, 69, 7, 6, S);
    r(20, 80, 96, 2, D);
    r(20, 106, 96, 8, D);
    for (let y = 0; y < 5; y++)
      for (let i = 0; i < 9; i++) {
        const x = 22 + i * 11 + (y % 2) * 5;
        if (x < 50 || x > 80) r(x, 85 + y * 5, 6, 1, D);
      }
    m(28, 84, 11, 20, '#c8433c');
    m(28, 84, 11, 3, G);
    m(32, 91, 3, 7, G);
    m(28, 104, 5, 2, '#96303a');
    // cổng
    e(67.5, 88, 15, 13, K);
    r(53, 88, 30, 26, K);
    e(67.5, 90, 11, 11, '#ffd46a');
    r(57, 90, 22, 24, '#ffd46a');
    e(67.5, 95, 7, 9, '#fff3c0');
    r(61, 95, 14, 19, '#fff3c0');
  },
];

// Bốn giới từ trái sang: Việt, trung cổ, sa mạc, tương lai. Màu đi từ chân trời lên cao, từ xa lại gần.
const POSTER_SKY = [
  ['#fff0b0', '#cfe08a', '#6cb887', '#2f8a7c', '#15566a', '#0d3350'],
  ['#fff0c8', '#bfe0f0', '#74b0ea', '#3f78cc', '#2a4c9c', '#1b2c6c'],
  ['#fff2b8', '#ffd070', '#fb9a4a', '#e2603e', '#a83a4a', '#5e2348'],
  ['#ffe0c8', '#ff9ab8', '#d85cb0', '#8a3aa4', '#4a2482', '#231650'],
];
const POSTER_GROUND = [
  ['#8ed05a', '#5fae48', '#3a7f44', '#1f5140'],
  ['#a8c27a', '#6f9a6a', '#456c62', '#2a4452'],
  ['#ffd888', '#eeb260', '#c07e4a', '#74484a'],
  ['#8a78d8', '#5f50b0', '#41367f', '#261f52'],
];
const QUARTER = Math.PI / 4;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Đội hình đứng trước thành: [tướng, lệch ngang, hàng]
const LINEUP = [
  ['hiepsi', -0.16, 0],
  ['giong', -0.29, 1],
  ['tesla', 0.16, 0],
  ['x9', 0.29, 1],
  ['nothan', -0.42, 0],
  ['ra', 0.42, 0],
  ['auco', -0.4, 2],
  ['tuthan', 0.42, 2],
];
// Mây: [ngang, cao, cỡ]
const CLOUDS = [
  [0.1, 0.3, 1],
  [0.46, 0.16, 0.7],
  [0.8, 0.34, 0.8],
];

let citadel;

// Vẽ phần đứng yên một lần lên canvas phụ, trả về hàm vẽ từng khung hình theo giây t
function poster(canvas, W, H) {
  canvas.width = W;
  canvas.height = H;
  const base = mk(W, H);
  const g = base.getContext('2d');
  const horizon = Math.round(H * 0.6);
  const quarter = W / 4;
  // gy: chân trời, cx: giữa ảnh, w: bề ngang mỗi giới, u: hệ số phóng của cảnh ở chân trời
  const scene = {
    ...{ g, W, H, gy: horizon, cx: W / 2, w: quarter, u: clamp(quarter / 92, 0.72, 1.25) },
    ...{ rnd: seededRandom(77), ...tools(g, W) },
  };
  paintSky(scene);
  const stars = Array.from({ length: 26 }, () => [
    W * 0.72 + scene.rnd() * W * 0.28,
    scene.rnd() * horizon * 0.55,
    scene.rnd() * 6,
  ]);
  paintVillage(scene);
  paintCastle(scene);
  paintPyramids(scene);
  paintCity(scene);
  paintField(scene);
  paintStoneRoad(scene);
  const flags = paintCitadel(scene);
  paintVignette(scene);
  return animatePoster(canvas.getContext('2d'), base, scene, stars, flags);
}

// Bầu trời và mặt đất chia bốn hướng tỏa ra từ tòa thành
function paintSky({ g, W, H, gy, cx }) {
  const radius = Math.hypot(W * 0.45, gy);
  fillPixels(g, W, H, (x, y) => {
    const dither = BAYER[(y & 3) * 4 + (x & 3)];
    const dx = x - cx;
    const up = y < gy;
    const dy = up ? gy - y + 8 : y - gy + 8;
    const angle = (Math.PI - Math.atan2(dy, dx * (up ? 1 : 0.5))) / QUARTER;
    const world = clamp(Math.floor(angle + (dither - 0.5) * 0.05), 0, 3);
    if (!up) {
      const depth = ((y - gy) / (H - gy)) * 3.6;
      return POSTER_GROUND[world][clamp(Math.floor(depth + dither - 0.5), 0, 3)];
    }
    // vạch sáng ở ranh giới hai giới
    const border = Math.round(angle);
    const away = Math.hypot(dx, dy);
    const onBorder = border > 0 && border < 4 && Math.abs(angle - border) * away < 2.2 + away * 0.012;
    const height = clamp((Math.hypot(dx * 0.8, dy) / radius) * 6.2 - 0.5, 0, 4.99) - (onBorder ? 0.9 : 0);
    return POSTER_SKY[world][clamp(Math.floor(height + dither - 0.5), 0, 5)];
  });
}

function paintHill({ r, gy }, centerX, h, spread, light, dark) {
  const x = Math.round(centerX);
  for (let y = 0; y < h; y++) {
    const half = spread * Math.sqrt(y / h) * (1 + 0.07 * Math.sin(y * 0.16 + x));
    r(x - half, gy - h + y, half * 2, 1, light);
    r(x + half * 0.15, gy - h + y, half * 0.85, 1, dark);
  }
}

// Núi đá vôi và nhà sàn
function paintVillage(scene) {
  const { r, gy, w, u } = scene;
  paintHill(scene, w * 0.95, 40 * u, 17 * u, '#5aa884', '#3f8f78');
  paintHill(scene, w * 0.2, 74 * u, 20 * u, '#3f9078', '#2c7068');
  paintHill(scene, w * 0.62, 56 * u, 17 * u, '#2f7a62', '#205a52');
  paintHill(scene, -2, 46 * u, 22 * u, '#256a54', '#1a4c46');
  const x = Math.round(w * 0.42);
  const y = gy - 20;
  r(x, y + 8, 20, 8, '#a8623a');
  r(x + 12, y + 8, 8, 8, '#7c4430');
  for (let i = 0; i < 9; i++) r(x - 4 + i * 0.6, y + 7 - i, 28 - i * 1.2, 1, i % 3 ? '#e0b050' : '#b98238');
  r(x - 5, y + 3, 2, 5, '#c8433c');
  r(x + 23, y + 3, 2, 5, '#c8433c');
  r(x + 2, y + 16, 2, 5, '#5a3428');
  r(x + 16, y + 16, 2, 5, '#5a3428');
  r(x + 6, y + 10, 4, 6, '#ffe27a');
}

// Lâu đài
function paintCastle(scene) {
  const { r, gy, w, u } = scene;
  const x = Math.round(w * 1.32);
  const t = (d, h, z) => {
    r(x + d, gy - h, z, h, '#7f97cc');
    r(x + d + z * 0.55, gy - h, z * 0.45, h, '#5870ac');
    for (let i = 0; i < z * 1.3; i++)
      r(x + d - 1 + i * 0.4, gy - h - i, z + 2 - i * 0.8, 1, i < 2 ? '#e2605a' : '#c2424e');
    r(x + d + z * 0.35, gy - h + 7, 2, 4, '#ffe27a');
  };
  paintHill(scene, w * 1.72, 34 * u, 26 * u, '#6c94c4', '#5478ac');
  t(-15 * u, 44 * u, 9);
  t(12 * u, 40 * u, 9);
  t(-4 * u, 66 * u, 12);
  r(x - 15 * u, gy - 26 * u, 34 * u, 26 * u, '#8fa6d8');
  r(x + 4, gy - 26 * u, 19 * u - 4, 26 * u, '#667eb8');
  for (let i = 0; i < 5; i++) r(x - 15 * u + i * 7 * u, gy - 29 * u, 4 * u, 4, '#8fa6d8');
}

// Kim tự tháp
function paintPyramids({ r, gy, w, u }) {
  for (const [d, h] of [
    [2.98, 40],
    [2.62, 58],
    [2.28, 30],
  ])
    for (let y = 0; y < h * u; y++) {
      const x = Math.round(w * d);
      const z = y * 0.95;
      r(x - z, gy - h * u + y, z + 1, 1, y % 7 ? '#ffc766' : '#f0ac50');
      r(x, gy - h * u + y, z, 1, y % 7 ? '#c4643e' : '#a84e38');
    }
}

// Thành phố tương lai và hành tinh có vành đai
function paintCity({ r, e, l, rnd, W, gy, w, u }) {
  for (let row = 0; row < 2; row++)
    for (let x = w * 3.12 + row * 5; x < W; x += 11 * u) {
      const h = (row ? 14 + rnd() * 24 : 34 + rnd() * 46) * u;
      const z = Math.round((row ? 11 : 9) * u);
      r(x, gy - h, z, h, row ? '#2c1f62' : '#4a2f86');
      r(x + z - 3, gy - h, 3, h, row ? '#1e1548' : '#38226c');
      r(x, gy - h, z, 1, '#7ff6ff');
      for (let y = gy - h + 4; y < gy - 3; y += 4)
        for (let j = 2; j < z - 3; j += 3)
          if (rnd() < 0.5) r(x + j, y, 1, 2, rnd() < 0.6 ? '#7ff6ff' : '#ffcf5a');
    }
  e(w * 3.62, gy * 0.42, 11 * u, 11 * u, '#ffc0dc');
  e(w * 3.62 + 3 * u, gy * 0.42 + 2 * u, 8 * u, 8 * u, '#f078b8');
  l(w * 3.62 - 18 * u, gy * 0.42 + 5 * u, w * 3.62 + 18 * u, gy * 0.42 - 5 * u, '#7ff6ff', 1);
}

// Chân trời mờ sáng, cỏ và đá trên mặt đất
function paintField({ r, rnd, W, H, gy, cx }) {
  for (let x = 0; x < W; x++) if ((x * 7) % 5) r(x, gy - 1, 1, 1, '#fff0c0');
  for (let i = 0; i < (W * (H - gy)) / 90; i++) {
    const y = gy + 4 + rnd() * (H - gy);
    const x = rnd() * W;
    const angle = (Math.PI - Math.atan2(y - gy + 8, (x - cx) * 0.5)) / QUARTER;
    const colors = POSTER_GROUND[clamp(Math.floor(angle), 0, 3)];
    const width = (2 + rnd() * 4) | 0;
    const tone = Math.min(3, (((y - gy) / (H - gy)) * 3.4 + (rnd() < 0.5 ? 1 : -0.6)) | 0);
    r(x, y, width, 1, colors[tone] || colors[0]);
  }
}

// Đường lát đá từ cổng thành ra
function paintStoneRoad({ r, H, gy, cx }) {
  for (let y = gy + 4; y < H; y++) {
    const z = 9 + (y - gy) * 0.52;
    const b = BAYER[(y & 3) * 4];
    const n = Math.floor(Math.sqrt((y - gy) * 9));
    r(cx - z - 1, y, z * 2 + 2, 1, '#6a4a4a');
    r(cx - z, y, z * 2, 1, y > gy + (H - gy) * (0.5 + b * 0.2) ? '#a07a68' : '#dcbc90');
    if (Math.floor(Math.sqrt((y + 1 - gy) * 9)) !== n) r(cx - z, y, z * 2, 1, '#8a6458');
    else for (let i = -3; i < 4; i++) r(cx + (i + (n % 2) * 0.5) * z * 0.34, y, 1, 1, '#8a6458');
  }
}

// Tòa thành giữa tranh; trả về vị trí hai lá cờ để vẽ chuyển động
function paintCitadel({ g, e, H, gy, cx }) {
  citadel ??= sprite(...CITADEL, '#1d1030');
  const scale = H * 0.34 > 180 ? 1.5 : 1;
  const width = citadel.width * scale;
  const height = citadel.height * scale;
  const x = Math.round(cx - width / 2);
  const y = Math.round(gy + 13 - height);
  g.globalAlpha = 0.35;
  e(cx, gy + 13, width * 0.56, 6, '#1d1030');
  g.globalAlpha = 1;
  g.imageSmoothingEnabled = false;
  g.drawImage(citadel, x, y, width, height);
  return [14, 122].map(left => ({ x: x + left * scale, y: y + 22 * scale, pole: 21 * scale }));
}

// Tối dần ở mép dưới để nổi bảng chọn
function paintVignette({ r, W, H }) {
  for (let y = Math.round(H * 0.7); y < H; y++)
    for (let x = 0; x < W; x++)
      if (BAYER[(y & 3) * 4 + (x & 3)] < (y / H - 0.72) * 2.6) r(x, y, 1, 1, '#1d1636');
}

// ---- phần chuyển động: sao, mây, cờ, tàn lửa và đội hình nhún nhảy
function animatePoster(g, base, { W, gy, cx }, stars, flags) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { r, e } = tools(g, W);
  const roomy = W > 330;
  const lineup = LINEUP.slice(0, roomy ? 8 : 4);

  const drawCloud = (t, [left, top, size]) => {
    const x = ((left * W + t * 3 * size) % (W + 70)) - 35;
    const y = top * gy;
    g.globalAlpha = 0.55;
    r(x - 20 * size, y, 40 * size, 4, '#fff4e0');
    r(x - 11 * size, y - 4, 24 * size, 4, '#fff4e0');
    r(x - 28 * size, y + 4, 50 * size, 2, '#fff4e0');
    g.globalAlpha = 1;
  };
  const drawFlag = (t, { x, y, pole }) => {
    r(x - 1, y, 2, pole, '#1d1030');
    for (let i = 0; i < 15; i++) {
      const wave = Math.round(Math.sin(t * 5 - i * 0.5) * 1.4 * (i / 12));
      r(x + 1 + i, y + 1 + wave, 1, i > 11 ? 6 : 9, i > 12 ? '#ff8a5a' : '#ffcf5a');
    }
  };
  const drawEmber = (t, i) => {
    const p = (t * 0.12 + i * 0.31) % 1; // 0 ở dưới, 1 khi lên tới nơi
    const size = i % 3 === 0 ? 2 : 1;
    const x = cx + Math.sin(i * 2.4 + p * 4) * (16 + i * 3);
    r(x, gy + 10 - p * gy * 0.7, size, size, p > 0.7 ? '#ffb84a' : '#fff0b0');
  };
  const drawMember = (t, [k, side, row], i) => {
    const size = 48;
    const offset = W > 400 ? side * 0.95 + Math.sign(side) * 0.045 : side;
    const x = Math.round(cx + offset * Math.min(W, 420) - size / 2);
    const y = gy + 4 + row * 7 + (roomy ? 0 : -5);
    const bob = Math.sin(t * 3 + i * 1.3) > 0.3 ? 1 : 0;
    g.globalAlpha = 0.35;
    e(x + 24, y + 45, 17, 3, '#1d1030');
    g.globalAlpha = 1;
    g.drawImage(SPR[k], x, y - bob, size, size + bob);
  };

  return time => {
    const t = still ? 0 : time;
    g.imageSmoothingEnabled = false;
    g.drawImage(base, 0, 0);
    for (const [x, y, phase] of stars) if (Math.sin(t * 1.7 + phase) > -0.4) r(x, y, 1, 1, '#fff');
    for (const cloud of CLOUDS) drawCloud(t, cloud);
    for (const flag of flags) drawFlag(t, flag);
    for (let i = 0; i < 14; i++) drawEmber(t, i);
    lineup.forEach((member, i) => drawMember(t, member, i));
  };
}
