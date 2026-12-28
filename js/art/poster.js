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
        // hàng ngói: sống ngói tối, sống sáng bên trái
        const spread = 0.45 + 0.55 * (i / h) ** 1.6;
        for (let k = -w; k <= w; k += 4) {
          const x = Math.round(68 + k * spread);
          if (Math.abs(x - 68) >= z - 1) continue;
          r(x, y + i, 1, 1, k > w * 0.35 ? '#74222f' : '#9c2f34');
          if (i > 1 && k < 0) r(x + 1, y + i, 1, 1, '#dc5a48');
        }
        if (i % 4 === 3) r(68 - z + 2, y + i, z * 2 - 4, 1, '#8a2a34');
      }
      r(68 - w + 4, y + h + 1, w * 2 - 8, 2, '#5a3a3c');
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
    // gạch đá: mỗi viên một sắc, mạch tối, cạnh trên sáng; right là phần khuất nắng
    const rnd = seededRandom(9);
    const bricks = (x, y, w, h, right) => {
      for (let b = 0; b < h; b += 5)
        for (let a = (b / 5) % 2 ? -4 : 0; a < w; a += 8) {
          const left = Math.max(0, a);
          const z = Math.min(a + 8, w) - left;
          if (z < 2) continue;
          const d = Math.min(5, h - b);
          const tone = shade(left >= right ? D : S, (rnd() - 0.62) * 0.2);
          r(x + left, y + b, z, d, tone);
          r(x + left, y + b, z, 1, shade(tone, 0.22));
          r(x + left, y + b + d - 1, z, 1, shade(tone, -0.24));
          r(x + left + z - 1, y + b, 1, d, shade(tone, -0.24));
        }
    };
    // tháp canh hai bên
    for (const x of [3, 111]) {
      bricks(x + 2, 54, 18, 60, 11);
      bricks(x, 46, 22, 9, 14);
      r(x + 2, 55, 18, 2, '#6a5462');
      for (let i = 0; i < 4; i++) r(x + i * 6, 42, 4, 5, i > 2 ? D : S);
      r(x + 8, 62, 5, 9, '#3a2440');
      r(x + 8, 62, 5, 3, '#ffb84a');
    }
    // tường thành
    bricks(20, 74, 96, 40, 96);
    for (let i = 0; i < 9; i++) {
      r(23 + i * 11, 69, 7, 6, S);
      r(28 + i * 11, 70, 2, 5, D);
    }
    r(20, 80, 96, 1, '#f0e2c4');
    r(20, 81, 96, 1, '#7c6470');
    bricks(20, 107, 96, 7, 0);
    // rêu bám chân thành
    for (let i = 0; i < 46; i++) {
      const x = 4 + rnd() * 126;
      if (x < 46 || x > 88)
        r(x, 113 - rnd() * rnd() * 14, 1 + rnd() * 4, 1, rnd() < 0.5 ? '#5f9a4a' : '#3f7a48');
    }
    m(28, 84, 11, 20, '#c8433c');
    m(29, 86, 1, 17, '#e8685a');
    m(37, 86, 2, 18, '#96303a');
    m(28, 84, 11, 3, G);
    m(32, 91, 3, 7, G);
    m(28, 104, 5, 2, '#96303a');
    // cổng
    e(67.5, 88, 15, 13, K);
    r(53, 88, 30, 26, K);
    for (let y = 88; y < 114; y += 5) m(53, y, 4, 1, '#5a4654');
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
  paintLands(scene);
  paintScenery(scene);
  paintStoneRoad(scene);
  const flags = paintCitadel(scene);
  paintVignette(scene);
  return animatePoster(canvas.getContext('2d'), base, scene, stars, flags);
}

// Bầu trời chia bốn hướng tỏa ra từ tòa thành
function paintSky({ g, W, gy, cx }) {
  const radius = Math.hypot(W * 0.45, gy);
  fillPixels(g, W, gy, (x, y) => {
    const dither = BAYER[(y & 3) * 4 + (x & 3)];
    const dx = x - cx;
    const dy = gy - y + 8;
    const angle = (Math.PI - Math.atan2(dy, dx)) / QUARTER;
    const world = clamp(Math.floor(angle + (dither - 0.5) * 0.05), 0, 3);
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

// Bốn giới dùng chính thành và cảnh vật trên bản đồ. props: [vật, vị trí ngang trong giới, xa chân trời bao nhiêu]
const POSTER_LANDS = [
  {
    th: 'viet',
    hill: ['#3f9a78', '#2c7a66'],
    castle: 0.46,
    props: [
      ['tre', 0.02, 6],
      ['tre', 0.2, 2],
      ['chuoi', 0.9, 8],
      ['rom', 0.1, 26],
      ['cay', -0.04, 48],
    ],
  },
  {
    th: 'trung',
    hill: ['#6c94c4', '#5478ac'],
    castle: 0.34,
    props: [
      ['thong', -0.14, 3],
      ['thong', 0.02, 9],
      ['soi', 0.72, 6],
      ['xe', 0.1, 34],
    ],
  },
  {
    th: 'samac',
    hill: ['#f0b45c', '#d08848'],
    castle: 0.68,
    props: [
      ['co-la', 0.22, 5],
      ['thapda', 1.1, 6],
      ['xuongrong', 0.98, 24],
      ['binh', 0.72, 32],
    ],
  },
  {
    th: 'tuonglai',
    hill: ['#6a45a8', '#50328a'],
    castle: 0.54,
    props: [
      ['chao', 0.06, 5],
      ['tu', 0.98, 8],
      ['phale', 0.86, 22],
      ['tramsac', 0.1, 30],
    ],
  },
];

// Mặt đất mỗi giới lát bằng nền bản đồ của giới đó, càng gần càng tối
function paintLands({ g, W, H, gy, cx }) {
  const edge = [
    [0, gy],
    [0, gy + cx * 0.5],
    [cx, H * 3],
    [W, gy + cx * 0.5],
    [W, gy],
  ];
  POSTER_LANDS.forEach(({ th }, i) => {
    g.save();
    g.beginPath();
    g.moveTo(cx, gy);
    g.lineTo(...edge[i]);
    if (i === 1 || i === 2) g.lineTo(i === 1 ? 0 : W, H * 3);
    g.lineTo(...edge[i + 1]);
    g.clip();
    g.fillStyle = g.createPattern(ART[`${th}/co`], 'repeat');
    g.fillRect(0, gy, W, H - gy);
    g.restore();
  });
  // tối dần theo bốn nấc, nối nhau bằng chấm
  g.fillStyle = '#1d163614';
  for (let y = gy; y < H; y++)
    for (let x = 0; x < W; x++) {
      const steps = ((y - gy) / (H - gy)) * 5 + BAYER[(y & 3) * 4 + (x & 3)] - 0.5;
      for (let k = 1; k < steps; k++) g.fillRect(x, y, 1, 1);
    }
}

// Đồi xa, thành và cây cối của bốn giới
function paintScenery(scene) {
  const { g, e, r, l, gy, w, u } = scene;
  // hành tinh có vành đai trên trời tương lai
  e(w * 3.62, gy * 0.42, 11 * u, 11 * u, '#ffc0dc');
  e(w * 3.62 + 3 * u, gy * 0.42 + 2 * u, 8 * u, 8 * u, '#f078b8');
  l(w * 3.62 - 18 * u, gy * 0.42 + 5 * u, w * 3.62 + 18 * u, gy * 0.42 - 5 * u, '#7ff6ff', 1);
  const stand = (img, x, bottom) => {
    const left = Math.round(x - img.width / 2);
    g.globalAlpha = 0.3;
    e(Math.round(x), bottom - 2, img.width * 0.46, 3, '#1d1030');
    g.globalAlpha = 1;
    g.drawImage(img, left, bottom - img.height);
  };
  POSTER_LANDS.forEach(({ hill }, i) => {
    paintHill(scene, w * (i + 0.12), 62 * u, 34 * u, ...hill);
    paintHill(scene, w * (i + 0.86), 78 * u, 36 * u, ...hill);
    paintHill(scene, w * (i + 0.5), 46 * u, 44 * u, ...hill.map(c => shade(c, 0.12)));
  });
  r(0, gy - 1, scene.W, 1, '#fff0c060');
  const all = POSTER_LANDS.flatMap(({ th, castle, props }, i) => [
    { img: SPR['c_' + th], x: w * (i + castle), y: gy + 7 },
    ...props.map(([name, at, down]) => ({ img: ART[`${th}/${name}`], x: w * (i + at), y: gy + down })),
  ]);
  for (const { img, x, y } of all.sort((a, b) => a.y - b.y)) stand(img, x, Math.round(y));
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
