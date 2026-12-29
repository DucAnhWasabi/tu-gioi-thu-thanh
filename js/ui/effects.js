// Hiệu ứng: hạt, tia, vòng sáng. Luật chơi báo sự kiện qua game.fx, playEffects() biến chúng thành hình và tiếng.

let particles = []; // hạt và số bay lên
let beams = []; // tia, vòng, sóng: t là thời gian còn lại, life là thời gian ban đầu
let motes = []; // bụi, lá, tuyết bay lơ lửng theo bối cảnh

// Màu đạn và tia lửa của từng tướng: [chính, sáng]
const HERO_COLORS = {
  nothan: ['#f7d873', '#fff'],
  thosan: ['#7de35a', '#fff'],
  bang: ['#8ff0ff', '#fff'],
  tute: ['#ffcf4a', '#ff7b39'],
  tesla: ['#9dfcff', '#fff'],
  x9: ['#48f0ff', '#fff'],
  hiepsi: ['#fff', '#ffe9a8'],
  giong: ['#ff9a2e', '#ff4d2e'],
  thachsanh: ['#fff', '#f7d873'],
  tuongda: ['#d9b878', '#fff'],
  khien: ['#7ff6ff', '#fff'],
  nutuong: ['#ffcf4a', '#ff5a5f'],
  rongcon: ['#5fe0c0', '#ffcf4a'],
  cuagiap: ['#ff8a5a', '#fff'],
  bongma: ['#cfc4f8', '#fff'],
  daotac: ['#eef6ff', '#57915e'],
  tienca: ['#7fe0ff', '#fff'],
  cuongthi: ['#9dff9a', '#ffe88a'],
  ninja: ['#48f0ff', '#ff3f9c'],
  nguphu: ['#f4e6c4', '#fff'],
  phuthuy: ['#b07cff', '#ff9a3a'],
  kysi: ['#7dffb0', '#ff9a2e'],
  bocap: ['#7de35a', '#c24a80'],
  auco: ['#ffe9a8', '#ff8fb0'],
  thuytinh: ['#4fc4ea', '#fff'],
  tuthan: ['#c78cff', '#fff'],
  ra: ['#ffe27a', '#ff8a2e'],
  titan: ['#ff9fd2', '#48f0ff'],
  thomo: ['#ff9a2e', '#ffe27a'],
  thaylang: ['#7de35a', '#e8ffe0'],
  ech: ['#ff6f9c', '#5fcf5a'],
  yta: ['#7dffb0', '#fff'],
  cungxuong: ['#b57bff', '#efe6d0'],
  bastet: ['#7dffb0', '#fff'],
  kimquy: ['#ffd86a', '#fff'],
  kiemsi: ['#ff5a7a', '#ffe0e8'],
  thiensu: ['#ffe07a', '#fff'],
  camap: ['#e8f4fb', '#e2453f'],
  laclong: ['#4fc4ea', '#fff'],
  hientri: ['#ff8a2e', '#ffe27a'],
};

// Rắc n hạt từ (x, y) ra mọi phía. up: đẩy thêm lên trên
function spark(x, y, n, colors, speed = 40, life = 0.4, up = 0) {
  for (let i = 0; i < n && particles.length < 500; i++) {
    const a = Math.random() * 6.28;
    const v = speed * (0.3 + Math.random() * 0.7);
    particles.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - up,
      t: life * (0.5 + Math.random() * 0.5),
      c: randomOf(colors),
      s: Math.random() < 0.4 ? 2 : 1,
    });
  }
}

const floatText = (num, x, y, c, t, vy) => particles.push({ num, x, y, vx: 0, vy, t, c });
const addBeam = (kind, life, props) => beams.push({ kind, t: life, life, ...props });

// ---- sự kiện từ trận đấu
// Mỗi loại sự kiện một hàm; e là sự kiện, (x, y) là vị trí trên canvas
const EFFECTS = {
  hit(e, x, y) {
    spark(x, y, 3, HERO_COLORS[e.k]);
    sfx('hit', 60);
  },
  slash(e, x, y) {
    addBeam('slash', 0.12, { x, y, c: HERO_COLORS[e.k][0] });
    sfx('hit', 60);
  },
  cast(e, x, y) {
    spark(x, y, 6, HERO_COLORS[e.k], 30, 0.4, 20);
    sfx('cast', 120);
  },
  num(e, x, y) {
    floatText(e.n, x + Math.random() * 8 - 4, y - 10, DMG[e.type].color, 0.7, -18);
  },
  gold(e, x, y) {
    floatText('+' + (e.n || 1), x, y - 14, '#f2c14e', 0.9, -14);
  },
  die(e, x, y) {
    if (FOES[e.k].boss) {
      spark(x, y, 60, ['#fff', '#f2c14e', '#ff7d5a'], 90);
      shake = 0.5;
    } else spark(x, y, 9, ['#fff', '#cfc3e0'], 45);
    sfx('die', 50);
  },
  loot(e, x, y) {
    spark(x, y, 24, ['#ffd23e', '#fff'], 50, 0.7, 20);
    addBeam('prize', 1.1, { x: Math.round(x), y: Math.round(y), type: e.g, v: e.v });
    toast('Nhặt được ' + giftText([e.g, e.v]));
    sfx('buy');
  },
  looting() {
    toast('Hết quái! Rê chuột tới các quả cầu để nhặt');
  },
  down(e, x, y) {
    spark(x, y, 20, ['#fff', '#ff5a5f'], 50);
    toast(`${HEROES[e.k].name} gục ngã!`);
    sfx('leak', 150);
  },
  leak(e, x, y) {
    floatText('-' + e.n, x - 6, y - 16, '#ff5a5f', 1, -14);
    spark(x, y, 14, ['#ff5a5f', '#fff']);
    shake = 0.25;
    sfx('leak', 150);
  },
  ring(e, x, y) {
    addBeam('ring', 0.4, { r: e.r * T, x, y, c: e.c });
    if (e.snow) snowfall(x, y, e.r * T);
  },
  soul(e, x, y) {
    addBeam('ring', 0.3, { r: T, x, y, c: '#cfc4f8' });
    spark(x, y, 7, HERO_COLORS.bongma, 35, 0.5, 20);
  },
  wave() {
    addBeam('wave', 0.7);
  },
  sun(e, x, y) {
    addBeam('sun', 0.35, { x, y });
    spark(x, y, 22, HERO_COLORS.tute, 60);
  },
  fire(e, x, y) {
    for (let i = 0; i < 50; i++) {
      const a = (i / 50) * 6.28;
      const v = e.r * T * 2.2 * (0.6 + Math.random() * 0.4);
      const c = ['#ffe27a', '#ff9a2e', '#ff4d2e'][i % 3];
      particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.45, c, s: 3 });
    }
  },
  zap(e) {
    addBeam('zap', 0.25, { points: e.pts.map(p => p.map(px)) });
  },
  beam(e, x, y) {
    addBeam('ray', 0.3, { angle: e.a, x, y, c: e.c || '#48f0ff' });
  },
  line(e, x, y) {
    addBeam('line', 0.2, { to: e.to.map(px), x, y, c: e.c });
  },
  heal(e, x, y) {
    for (let i = 0; i < 6; i++)
      particles.push({
        x: x + Math.random() * 18 - 9,
        y: y + Math.random() * 8 - 4,
        vx: 0,
        vy: -22,
        t: 0.4 + Math.random() * 0.4,
        c: i % 2 ? '#6fe06a' : '#d8ffd0',
        s: 2,
      });
  },
  star({ u }) {
    sfx('star');
    if (u.b < 0) spark(px(u.x), px(u.y), 30, ['#f2c14e', '#fff'], 60);
    toast(`${HEROES[u.k].name} lên ${u.star} sao!`);
  },
  lvl() {
    toast(`Lên cấp ${game.lvl}: đặt được ${game.cap} tướng`);
  },
  boss(e) {
    banner(FOES[e.k].name, 'Trùm xuất hiện!');
    sfx('boss');
    shake = 0.4;
  },
  rage() {
    banner('Quái nổi điên', 'Hết bị làm chậm, choáng, đẩy lùi và đánh càng lúc càng đau!');
  },
  world() {
    const mutants = game.def.mut?.map(q => MUTS[q].name).join(', ');
    const news = game.endless
      ? `Giai đoạn ${game.st}, ${DOORS[game.path[game.st].door].name}. Biến dị: ${mutants}`
      : 'Bản đồ mới, đường đi đã đổi. Xếp lại đội nhé!';
    banner(game.theme.land, news);
  },
  webs() {
    banner('Tơ giăng khắp nơi', 'Nhện Chúa khóa 4 ô đẹp, tướng ở đó phải dời đi. Xếp lại đội nhé!');
  },
  egg(e, x, y) {
    spark(x, y, 40, ['#ffe27a', '#ff9a2e', '#ff4d2e'], 70);
    toast('Phượng Hoàng hóa trứng! Đập vỡ trong 6 giây');
    sfx('boss');
  },
  chest(e) {
    banner(`Quà ${DOORS[e.door].name}`, capital(giftSum(e.gift)));
    sfx('star');
  },
};

const REDRAW_AFTER = ['loot', 'looting', 'star', 'lvl', 'world', 'webs', 'chest']; // sự kiện làm đổi bảng điều khiển

function playEffects() {
  const events = game.fx.splice(0);
  for (const e of events) EFFECTS[e.t](e, px(e.x), px(e.y));
  if (events.some(e => REDRAW_AFTER.includes(e.t))) draw();
}

function snowfall(x, y, r) {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * 6.28;
    const d = Math.random() * r;
    particles.push({
      x: x + Math.cos(a) * d,
      y: y + Math.sin(a) * d - 14,
      vx: 6,
      vy: 30,
      t: 0.6,
      c: '#fff',
      s: 1 + (i & 1),
    });
  }
}

// ---- vẽ
function drawParticles(dt) {
  for (const p of particles) {
    p.t -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.num !== undefined) digits(p.num, p.x, p.y, p.c);
    else rect(p.c, Math.round(p.x), Math.round(p.y), p.s, p.s);
  }
  particles = particles.filter(p => p.t > 0);
}

function drawBeams(dt) {
  for (const b of beams) {
    b.t -= dt;
    BEAMS[b.kind](b, Math.max(0, b.t / b.life));
  }
  beams = beams.filter(b => b.t > 0);
}

// left: phần thời gian còn lại, từ 1 về 0
const BEAMS = {
  prize: (b, left) => drawPrize(b, left),
  wave(b, left) {
    const front = Math.round((BOARD_W + 20) * (1 - left)) - 10;
    for (let y = 0; y < BOARD_H; y += 2) {
      const x = front + Math.round(Math.sin(y * 0.12 + clock * 6) * 4);
      rect('#4fc4ea66', x - 14, y, 14, 2);
      rect('#e0faff', x, y, 2, 2);
    }
  },
  ring(b, left) {
    const r = b.r * (1 - left * 0.7);
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TURN;
      rect(b.c, Math.round(b.x + Math.cos(a) * r), Math.round(b.y + Math.sin(a) * r), 2, 2);
    }
  },
  sun(b, left) {
    const w = Math.ceil(16 * left);
    rect('#ffcf4aa0', (b.x - w / 2) | 0, 0, w, b.y);
    rect('#fff3b8', (b.x - w / 6) | 0, 0, Math.ceil(w / 3), b.y);
  },
  slash(b) {
    for (let i = -5; i <= 5; i++)
      rect(b.c, Math.round(b.x + i), Math.round(b.y - i * 0.8 + (i * i) / 8 - 2), 2, 2);
  },
  // Tia sét: mỗi đoạn chia 5 khúc, các điểm giữa lệch ngẫu nhiên
  zap({ points }) {
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1];
      const [bx, by] = points[i];
      let [x0, y0] = [ax, ay];
      for (let j = 1; j <= 5; j++) {
        const jitter = j === 5 ? 0 : 7;
        const x = ax + ((bx - ax) * j) / 5 + (Math.random() - 0.5) * jitter;
        const y = ay + ((by - ay) * j) / 5 + (Math.random() - 0.5) * jitter;
        stroke(x0, y0, x, y, (px1, py1, z) => rect(z % 3 ? '#9dfcff' : '#fff', px1, py1, 2, 2));
        x0 = x;
        y0 = y;
      }
    }
  },
  line(b) {
    stroke(b.x, b.y, ...b.to, (x, y) => rect(b.c, x - 1, y - 1, 3, 3));
  },
  ray(b, left) {
    const w = Math.ceil(6 * left);
    for (let i = 8; i < 300; i += 2) {
      const x = Math.round(b.x + Math.cos(b.angle) * i);
      const y = Math.round(b.y - 2 + Math.sin(b.angle) * i);
      rect(b.c, x - (w >> 1), y - (w >> 1), w, w);
      if (w > 2) rect('#fff', x - (w >> 2), y - (w >> 2), w >> 1, w >> 1);
    }
  },
};

// Gọi plot(x, y, i) cho từng điểm ảnh trên đoạn thẳng
function stroke(x0, y0, x1, y1, plot) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
  for (let i = 0; i <= n; i++)
    plot(Math.round(x0 + ((x1 - x0) * i) / (n || 1)), Math.round(y0 + ((y1 - y0) * i) / (n || 1)), i);
}

// ---- bụi, lá, tuyết theo bối cảnh: [màu, vận tốc ngang, vận tốc dọc]
const AMBIENT = {
  leaf: ['#d9e87a', 9, 6],
  dust: ['#fff0c4', 26, 2],
  star: ['#7ff6ff', 0, -4],
  mist: ['#ffffff', 7, 0],
  snow: ['#ffffff', 6, 16],
  ember: ['#ff9a3a', 4, -16],
  spore: ['#9dffb8', 3, -6],
  petal: ['#ffb0cc', 10, 9],
};

function scatterMotes() {
  motes = Array.from({ length: 16 }, () => ({
    x: Math.random() * BOARD_W,
    y: Math.random() * BOARD_H,
    phase: Math.random() * 6,
  }));
}

function drawMotes(dt) {
  const [color, vx, vy] = AMBIENT[LAND[game.map.th].fx];
  for (const m of motes) {
    m.x = (m.x + (vx + Math.sin(clock + m.phase) * 5) * dt + BOARD_W) % BOARD_W;
    m.y = (m.y + vy * dt + BOARD_H) % BOARD_H;
    const glow = Math.sin(clock * 1.3 + m.phase);
    if (glow < -0.5) continue;
    ctx.globalAlpha = 0.45 + 0.4 * glow;
    rect(color, m.x | 0, m.y | 0, glow > 0.6 ? 2 : 1, vy > 12 ? 2 : 1);
    ctx.globalAlpha = 1;
  }
}
