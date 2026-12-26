// Bản đồ: nền đất, đường đi, ao và cảnh vật, vẽ bằng code theo bối cảnh.

// Tướng, quái và thành không nằm ở đây: chúng là tệp ảnh trong assets/, nạp ở sprites.js.
// g: nền [thường, tối, sáng], p: đường [thường, tối, sáng], e: viền đường, w: ao [mặt, sáng, bờ], st: kiểu lát đường, fx: hạt bay
const LAND = {
  viet: {
    g: ['#63a848', '#4f9440', '#86c256'],
    p: ['#cf9f60', '#b98848', '#e2b97c'],
    e: '#76512e',
    w: ['#4fb0be', '#a6e4e2', '#7a5a34'],
    st: 'dirt',
    fx: 'leaf',
    bits: ['#ffe27a', '#ffffff', '#ff9ab0'],
  },
  trung: {
    g: ['#3f8f5c', '#2f7a50', '#5aa96c'],
    p: ['#a9a59d', '#8c8981', '#c4c0b6'],
    e: '#4a4d58',
    w: ['#3f7fc0', '#8fc4ee', '#5f6470'],
    st: 'cobble',
    fx: 'leaf',
    bits: ['#ffd9e8', '#cfe8ff', '#ffe27a'],
  },
  samac: {
    g: ['#efc777', '#e2b362', '#f9dc98'],
    p: ['#c08f55', '#a97a45', '#d6a86c'],
    e: '#85582f',
    w: ['#3fb0a8', '#a8eadb', '#d29a4c'],
    st: 'brick',
    fx: 'dust',
    bits: ['#d79f4e', '#fff0c4', '#c98a4a'],
  },
  tuonglai: {
    g: ['#3a3566', '#2e2a56', '#4a4580'],
    p: ['#1b1938', '#14122c', '#2a2750'],
    e: '#ee62ae',
    w: ['#1c7f9c', '#7ff6ff', '#8a86b8'],
    st: 'metal',
    fx: 'star',
    bits: ['#48f0ff', '#ee62ae', '#6d66a4'],
  },
  halong: {
    g: ['#7cc08a', '#5fa97a', '#a4d9a0'],
    p: ['#b9824c', '#96643a', '#d3a066'],
    e: '#5c3a26',
    w: ['#2fa9ae', '#a5f0e4', '#e8d9a4'],
    st: 'wood',
    fx: 'mist',
    bits: ['#ffffff', '#ffb0c8', '#ffe27a'],
  },
  tuyet: {
    g: ['#dcecf7', '#bfd8ec', '#ffffff'],
    p: ['#8fb0cc', '#7898b8', '#aac6dc'],
    e: '#54759a',
    w: ['#7cc4ea', '#e2f8ff', '#ffffff'],
    st: 'cobble',
    fx: 'snow',
    bits: ['#a4c4de', '#ffffff', '#8fb4d4'],
  },
  lua: {
    g: ['#5a3238', '#46242c', '#704046'],
    p: ['#2f2028', '#22161e', '#43303a'],
    e: '#ff6a32',
    w: ['#ff7a28', '#ffe27a', '#2a141a'],
    st: 'crack',
    fx: 'ember',
    bits: ['#ff8a3a', '#8a4c4c', '#2c161c'],
  },
  nam: {
    g: ['#2c5a62', '#22484f', '#3b7270'],
    p: ['#7a5a86', '#64476f', '#93709c'],
    e: '#33203f',
    w: ['#3a3f9c', '#9da8ff', '#1f3040'],
    st: 'dirt',
    fx: 'spore',
    bits: ['#9dffb8', '#ff9af0', '#ffe27a'],
  },
  may: {
    g: ['#cfe0fb', '#b4ccf4', '#f2f8ff'],
    p: ['#f4e6c4', '#dcc692', '#fffaf0'],
    e: '#c8923c',
    w: ['#6fa8ee', '#b8dcff', '#ffffff'],
    st: 'brick',
    fx: 'petal',
    bits: ['#ffffff', '#ffc4d8', '#ffe9a8'],
  },
};

// Cảnh vật cao, đứng thành từng ô, tướng đi phía sau sẽ bị che
const tree = (a, b, tr) => [
  26,
  34,
  ({ r, e }) => {
    r(11, 22, 4, 11, tr);
    r(9, 31, 8, 2, tr);
    e(12.5, 12, 11, 9, a);
    e(7, 17, 6, 5, a);
    e(18, 17, 6, 5, a);
    e(9, 9, 5, 4, b);
    e(17, 13, 3, 2, b);
    e(6, 16, 2, 1.5, b);
  },
];

const pine = (a, b, sn) => [
  24,
  36,
  ({ r }) => {
    r(10, 29, 4, 6, '#6b4226');
    for (const [y, h, w] of [
      [18, 12, 21],
      [10, 11, 17],
      [2, 10, 13],
    ])
      for (let i = 0; i < h; i++) {
        const z = 2 + ((w - 2) * i) / h;
        r(12 - z / 2, y + i, z, 1, a);
        r(12 - z / 2, y + i, z * 0.35, 1, b);
        if (sn && i < h * 0.55) r(12 - z / 2, y + i, z * 0.8, 1, sn);
      }
  },
];

const rock = (a, b, c) => [
  24,
  24,
  ({ r, e }) => {
    e(12, 15, 10, 8, a);
    r(3, 15, 19, 8, a);
    e(9, 12, 5, 4, b);
    r(14, 14, 6, 8, c);
    r(5, 19, 5, 1, c);
    r(8, 16, 1, 4, c);
  },
];

const crystal = (a, b, c) => [
  22,
  30,
  ({ r }) => {
    for (const [x, y, w, h] of [
      [8, 3, 7, 24],
      [2, 13, 5, 14],
      [16, 10, 5, 17],
    ]) {
      for (let i = 0; i < w / 2; i++) r(x + w / 2 - i - 0.5, y + i - w / 2, 1 + 2 * i, 1, b);
      r(x, y, w, h, a);
      r(x, y, w * 0.4, h, b);
      r(x + w - 1, y, 1, h, c);
    }
    r(3, 26, 17, 3, c);
  },
];

const shroom = (a, b, st) => [
  24,
  30,
  ({ r, e }) => {
    r(9, 14, 6, 15, st);
    r(8, 26, 8, 3, st);
    e(11.5, 10, 10, 7, a);
    r(2, 11, 20, 4, a);
    e(7, 7, 2, 2, b);
    e(15, 5, 2.5, 2, b);
    e(17, 11, 1.5, 1.5, b);
    r(3, 14, 18, 1, shade(a, -0.3));
    e(4, 25, 3, 2, a);
    r(3, 26, 2, 3, st);
  },
];

const PROPS = {
  viet: [
    tree('#3f8a3a', '#7cc84a', '#7a4a2a'),
    [
      24,
      36,
      ({ r }) => {
        for (const [x, h] of [
          [4, 27],
          [10, 33],
          [17, 24],
        ]) {
          r(x, 35 - h, 3, h, '#74bf48');
          r(x, 35 - h, 1, h, '#c2ee7a');
          for (let i = 4; i < h; i += 6) r(x, 35 - i, 3, 1, '#2f6a2a');
          r(x - 3, 37 - h, 3, 2, '#4f9a3a');
          r(x + 3, 40 - h, 4, 2, '#4f9a3a');
          r(x - 2, 45 - h, 2, 2, '#4f9a3a');
        }
      },
    ],
    [
      24,
      26,
      ({ r, e }) => {
        e(11.5, 14, 9, 9, '#e8bd55');
        r(2, 14, 20, 10, '#e8bd55');
        r(11, 1, 2, 6, '#7a4a2a');
        for (let i = 0; i < 9; i++) r(3 + i * 2, 10 + ((i * 5) % 9), 1, 6, i % 2 ? '#c2923a' : '#ffe08a');
      },
    ],
  ],
  trung: [
    pine('#1f6b4c', '#4bb37a'),
    tree('#2f7f4c', '#6cc070', '#5f3f28'),
    rock('#8d93a6', '#b9c0d0', '#666c80'),
  ],
  samac: [
    [
      24,
      30,
      ({ r }) => {
        r(9, 3, 6, 26, '#4f9a55');
        r(10, 3, 2, 26, '#93d680');
        r(2, 11, 4, 8, '#4f9a55');
        r(2, 17, 8, 4, '#4f9a55');
        r(18, 7, 4, 8, '#4f9a55');
        r(14, 13, 8, 4, '#4f9a55');
        r(10, 1, 4, 3, '#ff7d9c');
      },
    ],
    [
      30,
      36,
      ({ r, l }) => {
        l(14, 34, 17, 12, '#a8713a', 3);
        for (const [x, y] of [
          [4, 14],
          [8, 6],
          [27, 15],
          [26, 6],
          [16, 2],
        ]) {
          l(17, 10, x, y, '#3f9a52', 3);
          l(17, 9, x, y - 1, '#86d06a', 1);
        }
        r(15, 12, 3, 3, '#7a4a2a');
        r(19, 12, 3, 3, '#7a4a2a');
      },
    ],
    [
      28,
      26,
      ({ r }) => {
        for (let i = 0; i < 21; i++) {
          r(14 - i * 0.6, 3 + i, 1 + i * 0.6, 1, i % 5 === 4 ? '#e0b060' : '#ffe0a0');
          r(14, 3 + i, 1 + i * 0.6, 1, i % 5 === 4 ? '#a87438' : '#c89350');
        }
      },
    ],
  ],
  tuonglai: [
    crystal('#38bfe0', '#b8f8ff', '#1f7fa8'),
    [
      24,
      36,
      ({ r, e, l }) => {
        r(10, 14, 4, 20, '#8a86b8');
        r(5, 31, 14, 4, '#5f5a92');
        e(12, 9, 9, 6, '#d9d6ee');
        e(13, 8, 6, 4, '#8a86b8');
        l(13, 8, 19, 2, '#ee62ae');
        r(19, 1, 2, 2, '#48f0ff');
      },
    ],
    [
      24,
      24,
      ({ r }) => {
        r(2, 6, 20, 17, '#6a64a0');
        r(2, 6, 20, 4, '#a8a4d4');
        r(4, 12, 16, 9, '#2a2750');
        r(6, 14, 5, 2, '#48f0ff');
        r(6, 18, 9, 1, '#ee62ae');
        r(16, 14, 2, 2, '#ffcf4a');
      },
    ],
  ],
  halong: [
    [
      28,
      38,
      ({ r, e }) => {
        r(5, 12, 18, 25, '#7d8f94');
        e(13.5, 12, 9, 10, '#7d8f94');
        r(6, 14, 4, 20, '#b5c4c2');
        r(17, 16, 4, 20, '#596a72');
        e(12, 5, 8, 4, '#3f9a5a');
        e(19, 11, 5, 3, '#3f9a5a');
        e(6, 17, 3, 2, '#5fbf6a');
        e(10, 4, 4, 2, '#86d880');
      },
    ],
    [
      30,
      36,
      ({ l }) => {
        l(14, 34, 12, 12, '#a8713a', 3);
        for (const [x, y] of [
          [2, 14],
          [4, 5],
          [25, 15],
          [22, 5],
          [12, 1],
        ]) {
          l(13, 10, x, y, '#2f9a62', 3);
          l(13, 9, x, y - 1, '#86e08a', 1);
        }
      },
    ],
    [
      22,
      32,
      ({ r }) => {
        r(10, 8, 2, 23, '#5c3a26');
        r(6, 29, 10, 2, '#5c3a26');
        r(4, 6, 14, 2, '#5c3a26');
        r(5, 9, 12, 11, '#e8453f');
        r(7, 9, 2, 11, '#ff8a5a');
        r(5, 9, 12, 1, '#f2c14e');
        r(5, 19, 12, 1, '#f2c14e');
        r(10, 20, 2, 4, '#f2c14e');
      },
    ],
  ],
  tuyet: [
    pine('#3c7a86', '#5fa3a8', '#ffffff'),
    crystal('#8fd4f4', '#eafcff', '#5a9ccc'),
    [
      22,
      28,
      ({ r, e }) => {
        e(10.5, 20, 7, 7, '#ffffff');
        e(10.5, 10, 5, 5, '#ffffff');
        r(6, 3, 9, 3, '#3a3f66');
        r(4, 5, 13, 1, '#3a3f66');
        r(8, 9, 1, 2, '#1c1020');
        r(12, 9, 1, 2, '#1c1020');
        r(10, 11, 4, 1, '#ff8a3a');
        r(5, 14, 11, 2, '#e2453f');
        r(13, 15, 2, 5, '#e2453f');
      },
    ],
  ],
  lua: [
    rock('#4a3038', '#7a5054', '#2c1a22'),
    [
      26,
      34,
      ({ r, l }) => {
        l(12, 32, 13, 12, '#3a2228', 4);
        l(13, 20, 4, 9, '#3a2228', 2);
        l(14, 16, 22, 4, '#3a2228', 2);
        l(13, 12, 10, 1, '#3a2228', 2);
        l(19, 9, 24, 12, '#3a2228', 1);
        l(7, 13, 2, 15, '#3a2228', 1);
        r(13, 22, 1, 7, '#ff7a2e');
        r(14, 17, 1, 3, '#ffcf4a');
      },
    ],
    crystal('#e2453f', '#ffb08a', '#8a1f2c'),
  ],
  nam: [
    shroom('#e0508a', '#ffe0ee', '#f0e0c8'),
    shroom('#48c8b0', '#e0fff4', '#cfd8e8'),
    tree('#4a3f92', '#8f7fe0', '#3a2a44'),
  ],
  may: [
    [
      20,
      36,
      ({ r }) => {
        r(6, 6, 8, 27, '#fff4e0');
        r(6, 6, 2, 27, '#ffffff');
        r(12, 6, 2, 27, '#d8c4a4');
        r(3, 2, 14, 4, '#f2b13e');
        r(3, 32, 14, 3, '#f2b13e');
        r(9, 9, 1, 21, '#e6d4b4');
      },
    ],
    tree('#ff9ac0', '#ffd4e4', '#8a5a5a'),
    [
      28,
      22,
      ({ r, e }) => {
        e(9, 13, 7, 6, '#ffffff');
        e(18, 11, 8, 8, '#ffffff');
        r(3, 14, 23, 6, '#ffffff');
        r(5, 18, 19, 2, '#c4d6f4');
        e(16, 9, 3, 2, '#e8f2ff');
      },
    ],
  ],
};

const PSPR = {};

const prop = (th, i) =>
  (PSPR[th + i] ??= sprite(...PROPS[th][i], ['tuyet', 'may'].includes(th) ? '#4a6a94' : '#1c1020'));

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);

// ---- kiểu lát mặt đường. p: màu [thường, tối, sáng] của LAND; dither: ngưỡng Bayer của điểm ảnh
const GRID = 20; // lưới nhiễu GRID × GRID
const ROAD = {
  dirt(x, y, p, { noise, dither }) {
    const n = noise(x, y, 7);
    if (n > 0.62 + dither * 0.12) return p[2];
    return n < 0.3 + dither * 0.1 ? p[1] : p[0];
  },
  cobble(x, y, p, { grid }) {
    const row = (y / 6) | 0;
    const sx = x + (row % 2) * 4;
    if (sx % 8 === 0 || y % 6 === 0) return shade(p[1], -0.18);
    if (y % 6 === 1) return p[2];
    const tone = grid[(((sx / 8) | 0) * 7 + row * 13) % grid.length];
    if (tone < 0.35) return p[1];
    return tone > 0.8 ? p[2] : p[0];
  },
  brick(x, y, p, { grid }) {
    const row = (y / 6) | 0;
    const sx = x + (row % 2) * 6;
    if (sx % 12 === 0 || y % 6 === 0) return p[1];
    if (y % 6 === 1) return p[2];
    return grid[(((sx / 12) | 0) * 5 + row * 11) % grid.length] < 0.2 ? shade(p[0], -0.08) : p[0];
  },
  wood(x, y, p, { noise }) {
    const gap = (x + ((y / 5) | 0) * 11) % 24 === 0;
    if (y % 5 === 0) return shade(p[1], -0.25);
    if (y % 5 === 1) return p[2];
    if (gap) return shade(p[1], -0.25);
    return noise(x * 0.4, y * 3, 3) > 0.7 ? p[1] : p[0];
  },
  metal(x, y, p) {
    const a = x % T;
    const b = y % T;
    if (a === 0 || b === 0) return p[1];
    if (a === 1 || b === 1) return p[2];
    return a > 10 && a < 13 && b > 10 && b < 13 ? '#48f0ff' : p[0];
  },
  crack(x, y, p, { noise }) {
    const n = Math.abs(noise(x, y, 9) - 0.5);
    if (n < 0.025) return '#ff8a3a';
    if (n < 0.06) return '#8a3428';
    return noise(x + 7, y, 6) > 0.6 ? p[2] : p[0];
  },
};

// Nền của một giai đoạn, vẽ một lần rồi dùng lại. Trả về canvas kèm:
// water: các ô ao (để vẽ gợn sóng), wave: màu gợn, tall: cảnh vật cao xếp lớp với tướng
function makeBg(game) {
  const { th, sd } = game.map;
  const canvas = mk(COLS * T, ROWS * T);
  const g = canvas.getContext('2d');
  const rnd = seededRandom((sd % 2147483646) + 1);
  const grid = Array.from({ length: GRID * GRID }, rnd);
  const scene = { th, land: LAND[th], g, rnd, grid, noise: smoothNoise(grid), r: tools(g, COLS * T).r };
  scene.toRoad = roadDistance(game.paths, scene);
  paintGround(scene);
  if (th === 'tuonglai') paintFloorGrid(scene);
  paintTufts(scene);
  canvas.water = paintPools(scene, game.blocks);
  canvas.wave = scene.land.w[1];
  canvas.tall = game.blocks.filter(b => b.t >= 0).map(b => placeProp(scene, b));
  return canvas;
}

// Nhiễu mượt để nền loang tự nhiên; scale càng lớn thì mảng loang càng to
function smoothNoise(grid) {
  return (x, y, scale) => {
    x /= scale;
    y /= scale;
    const i = x | 0;
    const j = y | 0;
    const a = x - i;
    const b = y - j;
    const at = (m, n) => grid[((j + n) % GRID) * GRID + ((i + m) % GRID)];
    return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b;
  };
}

// Khoảng cách từ mỗi điểm ảnh tới tim đường gần nhất; đường đất, đá thì mép gồ ghề
function roadDistance(paths, { land, noise }) {
  const W = COLS * T;
  const H = ROWS * T;
  const lines = paths.flatMap(p =>
    p.seg.map(q => [q.ax, q.ay, q.ax + q.dx * q.l, q.ay + q.dy * q.l].map(v => v * T + T / 2)),
  );
  const rough = !['metal', 'brick'].includes(land.st);
  const dist = new Float32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let d = 99;
      for (const [x0, y0, x1, y1] of lines) {
        const dx = Math.max(Math.min(x0, x1) - x, 0, x - Math.max(x0, x1));
        const dy = Math.max(Math.min(y0, y1) - y, 0, y - Math.max(y0, y1));
        d = Math.min(d, rough ? Math.hypot(dx, dy) : Math.max(dx, dy));
      }
      dist[y * W + x] = d + (rough ? (noise(x + 40, y + 9, 5) - 0.5) * 2.2 : 0);
    }
  return dist;
}

function paintGround(scene) {
  const { th, land, g, noise, grid, toRoad } = scene;
  const W = COLS * T;
  const H = ROWS * T;
  const [plain, dark, light] = land.g;
  const rim = shade(dark, -0.28);
  const glow = th === 'tuonglai' || th === 'lua'; // hai bối cảnh có viền đường phát sáng
  const colorAt = (x, y) => {
    const d = toRoad[y * W + x];
    const dither = BAYER[(y & 3) * 4 + (x & 3)];
    if (d < 10) {
      const color = ROAD[land.st](x, y, land.p, { noise, grid, dither });
      const above = y > 1 ? toRoad[(y - 2) * W + x] : d;
      return above >= 10 ? shade(color, -0.28) : color; // bóng ở mép trên
    }
    if (d < 11.6) return land.e;
    if (d < 13 && glow) return dither < 0.5 ? shade(land.e, -0.45) : dark;
    if (d < 13.4) return dither < 0.55 ? rim : dark;
    const n = noise(x, y, 26) * 0.65 + noise(x + 99, y + 50, 9) * 0.35;
    if (n > 0.56 + (dither - 0.5) * 0.14) return light;
    return n < 0.42 + (dither - 0.5) * 0.14 ? dark : plain;
  };
  fillPixels(g, W, H, colorAt);
}

// Tô từng điểm ảnh theo hàm màu colorAt(x, y) -> '#rrggbb'
function fillPixels(g, W, H, colorAt) {
  const image = g.createImageData(W, H);
  const rgb = {};
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const color = colorAt(x, y);
      image.data.set((rgb[color] ??= [...hex(color), 255]), (y * W + x) * 4);
    }
  g.putImageData(image, 0, 0);
}

const farFromRoad = ({ toRoad }, x, y) => toRoad[(y | 0) * COLS * T + (x | 0)] > 15;

// Kẻ ô mờ trên sàn thành phố tương lai
function paintFloorGrid(scene) {
  const { g, r, land } = scene;
  const W = COLS * T;
  const H = ROWS * T;
  const dot = (x, y) => farFromRoad(scene, x, y) && r(x, y, 1, 1, land.g[1]);
  g.globalAlpha = 0.5;
  for (let x = 0; x < W; x += T) for (let y = 0; y < H; y++) dot(x, y);
  for (let y = 0; y < H; y += T) for (let x = 0; x < W; x++) dot(x, y);
  g.globalAlpha = 1;
}

// Cỏ, vệt đất và hoa rải ngoài đường
function paintTufts(scene) {
  const { th, land, rnd, r } = scene;
  const grassy = ['viet', 'trung', 'halong', 'nam'].includes(th);
  const [, dark, light] = land.g;
  for (let i = 0; i < 170; i++) {
    const x = rnd() * (COLS * T - 4);
    const y = 3 + rnd() * (ROWS * T - 6);
    if (!farFromRoad(scene, x, y) || !farFromRoad(scene, x + 3, y)) continue;
    const kind = rnd();
    if (grassy && kind < 0.75) {
      r(x, y, 1, 3, dark);
      r(x + 1, y - 1, 1, 3, light);
      r(x + 3, y, 1, 3, light);
    } else if (kind < 0.85) r(x, y, (2 + rnd() * 4) | 0, 1, rnd() < 0.5 ? light : dark);
    else {
      const petal = land.bits[(rnd() * land.bits.length) | 0];
      r(x, y, 1, 1, petal);
      r(x + 1, y + 1, 1, 1, petal);
      r(x - 1, y + 1, 1, 1, petal);
      r(x, y + 2, 1, 1, petal);
      r(x, y + 1, 1, 1, '#fff6c0');
    }
  }
}

// Ao, hồ, dung nham: các ô liền nhau nối thành một mặt. Trả về danh sách ô [x, y].
function paintPools({ th, land, g, r }, blocks) {
  const pools = blocks.filter(b => b.t < 0).map(b => [b.x, b.y]);
  const isPool = (x, y) => pools.some(([a, b]) => a === x && b === y);
  const fill = (inset, color) => {
    for (const [x, y] of pools) {
      const px = x * T;
      const py = y * T;
      const [left, right] = [isPool(x - 1, y), isPool(x + 1, y)];
      const [up, down] = [isPool(x, y - 1), isPool(x, y + 1)];
      const a = left ? 0 : inset;
      const b = up ? 0 : inset;
      const w = T - a - (right ? 0 : inset);
      const h = T - b - (down ? 0 : inset);
      r(px + a + 2, py + b, w - 4, h, color);
      r(px + a, py + b + 2, w, h - 4, color);
      if (left) r(px, py + b, 3, h, color);
      if (right) r(px + T - 3, py + b, 3, h, color);
      if (up) r(px + a, py, w, 3, color);
      if (down) r(px + a, py + T - 3, w, 3, color);
    }
  };
  fill(1, land.w[2]);
  fill(3, shade(land.w[0], -0.25));
  g.save();
  g.translate(0, 1);
  fill(4, land.w[0]);
  g.restore();
  if (th === 'viet') for (const [x, y] of pools) plantRice(r, x * T, y * T);
  return pools;
}

// Ruộng lúa: chín khóm mạ trong một ô nước
function plantRice(r, px, py) {
  for (let i = 0; i < 9; i++) {
    const x = px + 6 + (i % 3) * 5;
    const y = py + 6 + ((i / 3) | 0) * 5;
    r(x, y, 1, 3, '#d8e85a');
    r(x - 1, y - 1, 1, 2, '#9ccc3c');
    r(x + 1, y - 1, 1, 2, '#9ccc3c');
  }
}

// Vẽ bóng của cảnh vật lên nền, còn hình thì để render.js vẽ sau cho đúng lớp
function placeProp({ th, g }, { x, y, t }) {
  const img = prop(th, t % PROPS[th].length);
  g.fillStyle = '#0003';
  g.fillRect(x * T + 3, y * T + 19, 19, 4);
  g.fillRect(x * T + 5, y * T + 18, 15, 6);
  const left = x * T + T / 2 - (img.width >> 1);
  return { x: Math.max(0, Math.min(COLS * T - img.width, left)), y, img };
}
