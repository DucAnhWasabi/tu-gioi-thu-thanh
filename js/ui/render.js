// Vẽ bàn cờ lên canvas mỗi khung hình: nền, tướng, quái, đạn, thanh máu.
// Vật ở dưới (y lớn) vẽ sau để che vật ở trên.

const board = $('board');
const ctx = board.getContext('2d');
const BOARD_W = COLS * T;
const BOARD_H = ROWS * T;
const TURN = 6.283; // một vòng tròn
const INK = '#1c1020'; // màu viền tối của mọi hình nhỏ
const calm = matchMedia('(prefers-reduced-motion:reduce)');

let sharpness = 1; // canvas có bao nhiêu điểm ảnh thật cho một điểm ảnh bàn cờ, xem fit()
let clock = 0; // giây, chạy theo tốc độ chơi
let shake = 0;
let marketTime = 0;
let background = null;
let backgroundStage = '';

const px = v => v * T + T / 2; // tọa độ ô -> điểm ảnh ở giữa ô

function rect(color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function render(dt) {
  if (backgroundStage !== game.st) {
    background = makeBg(game);
    backgroundStage = game.st;
    scatterMotes();
  }
  clock += dt;
  ctx.setTransform(sharpness, 0, 0, sharpness, 0, 0);
  ctx.imageSmoothingEnabled = false;
  if (shake > 0) {
    shake -= dt;
    if (!calm.matches)
      ctx.translate(Math.round(Math.random() * 3 - 1.5), Math.round(Math.random() * 3 - 1.5));
  }
  ctx.drawImage(background, 0, 0);
  drawWater();
  if (game.phase === 'market') {
    drawMarket(dt);
    particles = [];
    return;
  }
  drawPlacement();
  drawEntities();
  if (!calm.matches) drawMotes(dt);
  for (const shot of game.shots) drawShot(shot);
  for (const orb of game.orbs) drawOrb(orb);
  drawBeams(dt);
  drawParticles(dt);
}

// ---- nền
function drawWater() {
  for (const [x, y] of background.water)
    for (let i = 0; i < 2; i++) {
      const phase = clock * 0.5 + x * 1.7 + y * 2.3 + i * 3.1;
      const a = Math.sin(phase);
      if (a <= 0) continue;
      const jump = (x * 31 + y * 17 + i * 41 + Math.floor(phase / TURN) * 13) % 10;
      rect(
        background.wave,
        x * T + 6 + Math.round(jump),
        y * T + 7 + ((i * 8 + x * 5) % 11),
        1 + Math.round(a * 3),
        1,
      );
    }
}

// Ô đặt được và vòng tầm đánh của tướng đang chọn hoặc đang kéo
function drawPlacement() {
  const u = drag?.on ? drag.unit : selected;
  if (!u) return;
  if (!(game.phase === 'fight' && u.b < 0))
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++)
        if (game.open(x, y, u.k)) {
          const isOver = drag?.over?.x === x && drag?.over?.y === y;
          rect(isOver ? '#ffffffa0' : '#ffffff38', x * T + 2, y * T + 2, T - 4, T - 4);
        }
  const center = drag?.on ? drag.over : u.b < 0 ? u : null;
  if (!center) return;
  const r = game.stats(u).range * T;
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * TURN + clock * 0.3;
    const x = Math.round(px(center.x) + Math.cos(a) * r);
    const y = Math.round(px(center.y) + Math.sin(a) * r);
    rect('#fff', x, y, i % 3 ? 1 : 2, 1);
  }
}

// ---- phiên chợ
// Vị trí tướng thứ i trên vòng xoay
function marketSpot(i) {
  const a = marketTime * 0.3 + (i / game.market.length) * TURN;
  return [BOARD_W / 2 + Math.cos(a) * 92, BOARD_H / 2 + 8 + Math.sin(a) * 50];
}

function drawMarket(dt) {
  if (marketPick < 0) marketTime += dt;
  rect('#0b0d18b8', 0, 0, BOARD_W, BOARD_H);
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * TURN;
    if (i % 4) rect('#f2c14e', Math.round(132 + Math.cos(a) * 92), Math.round(102 + Math.sin(a) * 50), 2, 1);
  }
  drawStall(114, 66);
  game.market
    .map((offer, i) => ({ offer, i, spot: marketSpot(i) }))
    .sort((a, b) => a.spot[1] - b.spot[1])
    .forEach(({ offer, i, spot }) => drawMarketHero(offer, i === marketPick, ...spot.map(Math.round)));
}

function drawStall(x, y) {
  rect('#8a5a34', x + 2, y + 10, 2, 30);
  rect('#8a5a34', x + 32, y + 10, 2, 30);
  rect('#b5683a', x, y + 26, 36, 13);
  rect('#94502c', x, y + 36, 36, 3);
  for (let i = 0; i < 6; i++) {
    const stripe = i % 2 ? '#fbe9c6' : '#e2453f';
    rect(stripe, x - 3 + i * 7, y + 2, 7, 11);
    rect(stripe, x - 2 + i * 7, y + 13, 5, 2);
  }
  for (let i = 0; i < 5; i++) rect('#f2c14e', x + 5 + i * 6, y + 22, 4, 4);
}

function drawMarketHero({ k, gift }, picked, x, y) {
  rect(picked ? '#fff' : COST_COLOR[HEROES[k].cost], x - 10, y + 6, 20, 4);
  ctx.drawImage(SPR[k], x - 12, y - 15 - (picked ? 3 : 0));
  gift.forEach(([type, v], j) => {
    const top = y - 24 + j * 13;
    if (type === 'item') ctx.drawImage(ICO[v], x + 5, top);
    else if (type === 'dup') ctx.drawImage(ICO['dup' + v], x + 5, top);
    else {
      ctx.drawImage(GIFT_IMG[type], x + 5, top);
      digits(v, x + 20, top + 4, '#fff');
    }
  });
}

// ---- tướng, quái, thành và cảnh vật cao
function drawEntities() {
  const [cx, cy] = game.castle;
  const entities = [
    ...background.tall.map(p => ({
      y: p.y + 0.35,
      draw: () => ctx.drawImage(p.img, p.x, (p.y + 1) * T - p.img.height),
    })),
    { y: cy + 0.45, draw: () => drawCastle(cx, cy) },
    ...game.field.map(u => ({ y: u.y + 0.3, draw: () => drawHero(u) })),
    ...game.foes.map(f => ({ y: f.y + 0.2, draw: () => drawFoe(f) })),
  ];
  entities.sort((a, b) => a.y - b.y).forEach(e => e.draw());
}

function drawCastle(cx, cy) {
  const x = Math.max(0, Math.min(cx * T - 6, BOARD_W - 36));
  const bottom = (cy + 1) * T;
  ctx.drawImage(SPR['c_' + game.map.th], x, bottom - 40);
  if (Math.random() < 0.2) spark(x + 18, bottom - 10, 1, [game.theme.color, '#fff'], 14, 0.8, 14);
}

function drawHero(u) {
  const x = u.x * T;
  const y = u.y * T;
  const fighting = game.phase === 'fight';
  const down = fighting && u.hp === 0;
  rect('#0004', x + 5, y + 19, 14, 3);
  if (u === selected) rect('#f2c14e', x + 3, y + 20, 18, 3);

  const flip = u.face < 0;
  const bob = Math.sin(clock * 3 + u.id) > 0.3 ? 1 : 0;
  const lean = u.act > 0 ? (flip ? -2 : 2) : 0;
  const flash = u.hurt > 0.06 && !down;
  const sprite = flash ? WHITE[u.k][+flip] : (flip ? FLIP : SPR)[u.k];
  if (drag?.on && drag.unit === u) ctx.globalAlpha = 0.35;
  if (down) ctx.globalAlpha = 0.3;
  ctx.drawImage(sprite, 0, 0, 24, 24, x + lean, y - 3 + bob, 24, 24 - bob);
  ctx.globalAlpha = 1;

  if (u.star > 1) drawStars(u.star, x, y);
  if (fighting && u.hp > 0) {
    rect(INK, x + 2, y - 7, 20, 4);
    rect('#6fe06a', x + 3, y - 6, Math.round((18 * u.hp) / u.max), 2);
    if (u.sh > 0) rect('#d5fbff', x + 3, y - 6, Math.min(18, Math.round((18 * u.sh) / u.max)), 1);
  }
  if (suits(u)) drawFitArrow(x + 8, y - 11 + Math.round(Math.sin(clock * 7) * 1.5));
  if (game.up(u.k)) drawCoreMark(x + 20, y - 2 + Math.round(Math.sin(clock * 3)));
  if (u.hard > 0) outline('#f7d873', x + 1.5, y - 2.5, 21, 24);
  if (fighting && !down) {
    const mana = Math.min(1, u.mana / game.stats(u).mana);
    rect(INK, x + 4, y + 21, 16, 3);
    rect('#58b8ff', x + 5, y + 22, Math.round(14 * mana), 1);
  }
  (u.it || []).forEach((item, i) => drawWornItem(item, x, y + i * 7));
  if (u.stun > 0) drawStun('#7ff6ff', x + 12, y - 1, 8, 3);
}

function outline(color, x, y, w, h) {
  ctx.strokeStyle = color;
  ctx.strokeRect(x, y, w, h);
}

function drawStars(n, x, y) {
  const color = n > 2 ? '#ffd23e' : '#e8f2ff';
  for (let i = 0; i < n; i++) {
    const left = x + 13 - n * 3 + i * 6;
    rect(INK, left - 1, y + 16, 5, 3);
    rect(INK, left, y + 15, 3, 5);
    rect(color, left, y + 17, 3, 1);
    rect(color, left + 1, y + 16, 1, 3);
  }
}

// Mũi tên xanh: tướng này hợp với món đang chọn trong túi
function drawFitArrow(x, y) {
  rect(INK, x - 1, y - 1, 10, 6);
  rect(INK, x + 2, y + 4, 4, 4);
  rect('#7dff6a', x, y, 8, 2);
  rect('#7dff6a', x + 1, y + 2, 6, 1);
  rect('#7dff6a', x + 2, y + 3, 4, 1);
  rect('#7dff6a', x + 3, y + 4, 2, 2);
}

// Dấu sao vàng: kỹ năng đã đổi nhờ lõi tướng
function drawCoreMark(x, y) {
  rect(INK, x - 3, y - 1, 7, 3);
  rect(INK, x - 1, y - 3, 3, 7);
  rect('#ffd23e', x - 2, y, 5, 1);
  rect('#ffd23e', x, y - 2, 1, 5);
}

// Màu của từng loại mảnh trên ô trang bị nhỏ cạnh tướng
const PART_COLOR = {
  k: '#e8f2ff',
  c: '#94562f',
  g: '#b07cff',
  a: '#6d7592',
  d: '#e2453f',
  b: '#58b8ff',
  r: '#ff3a4a',
  e: '#5a4884',
  x: '#f2c14e',
  t: '#ffe9a8',
  n: '#e8704a',
  m: '#9a80f0',
};

function drawWornItem(item, x, y) {
  const full = item.length > 1;
  rect(INK, x - 1, y + 1, 7, 7);
  rect(full ? '#f2c14e' : '#7a6a72', x, y + 2, 5, 5);
  [...item].forEach((part, j) => {
    ctx.fillStyle = PART_COLOR[part];
    ctx.fillRect(x + 1 + (full ? j * 2 : 0), y + 3, full ? 1 + j : 3, 3);
  });
}

function drawStun(color, x, y, rx, ry) {
  for (let i = 0; i < 3; i++) {
    const a = clock * 6 + i * 2.1;
    rect(color, (x + Math.cos(a) * rx) | 0, (y + Math.sin(a) * ry) | 0, 2, 2);
  }
}

function drawFoe(f) {
  const { fly, spd, boss } = f.e;
  const { width, height } = SPR[f.k];
  const midX = px(f.x);
  const midY = px(f.y);
  const flip = f.face < 0;
  const held = f.tank && !boss; // nhiều quái cùng bị chặn thì đứng xòe ra
  const hop = f.stun > 0 ? 0 : Math.abs(Math.sin(clock * (fly ? 4 : 7) * Math.sqrt(spd) + f.id)) * 2;
  const x = Math.round(midX - width / 2 + (f.lunge > 0 ? 3 * f.face : 0) + (held ? (f.id % 3) * 2 - 2 : 0));
  const y = Math.round(
    midY + 9 - height - (f.tank ? 0 : hop) - (fly ? 3 : 0) + (held ? ((f.id * 5) % 9) - 4 : 0),
  );
  const shadow = (width * 0.6) | 0;
  rect('#0004', Math.round(midX - shadow / 2), Math.round(midY) + 8, shadow, 3);
  if (f.elite) drawEliteMark(redOf(f.k)[+flip], x, y, Math.round(midX));
  ctx.drawImage(f.hit > 0.05 ? WHITE[f.k][+flip] : (flip ? FLIP : SPR)[f.k], x, y);
  if (f.loot) drawLootBag(Math.round(midX), y - 10 + Math.round(Math.sin(clock * 5)));
  if (f.slow > 0 || f.dotT > 0)
    for (let i = 0; i < 3; i++)
      rect(
        f.dotT > 0 ? '#7de35a' : '#8ff0ff',
        x + (((i * 7 + f.id * 3 + clock * 9) % width) | 0),
        y + height - 2 - (((clock * 12 + i * 5) % 10) | 0),
        1,
        2,
      );
  if (f.stun > 0) drawStun('#ffe27a', midX, y, 7, 2);
  if (f.sh > 0) outline('#7ff6ffb0', x - 0.5, y - 0.5, width + 1, height + 1);
  if (f.hp < f.max || boss) {
    const w = boss ? 34 : 14;
    const left = Math.round(midX - w / 2);
    const top = Math.max(1, y - 4);
    rect(INK, left - 1, top - 1, w + 2, boss ? 5 : 4);
    rect(boss ? '#ff4d5a' : '#6fe06a', left, top, Math.ceil((w * Math.max(0, f.hp)) / f.max), boss ? 3 : 2);
  }
}

// Bóng đỏ của quái, vẽ lệch bốn phía thành viền tinh nhuệ
const redSprites = {};
function redOf(k) {
  return (redSprites[k] ??= WHITE[k].map(white => {
    const canvas = mk(white.width, white.height);
    const c = canvas.getContext('2d');
    c.drawImage(white, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#ff3a3a';
    c.fillRect(0, 0, white.width, white.height);
    return canvas;
  }));
}

function drawEliteMark(red, x, y, midX) {
  ctx.drawImage(red, x - 1, y);
  ctx.drawImage(red, x + 1, y);
  ctx.drawImage(red, x, y - 1);
  ctx.drawImage(red, x, y + 1);
  rect('#ffd23e', midX - 3, y - 9, 7, 2);
  rect('#ffd23e', midX - 3, y - 11, 1, 2);
  rect('#ffd23e', midX, y - 12, 1, 3);
  rect('#ffd23e', midX + 3, y - 11, 1, 2);
}

function drawLootBag(x, y) {
  rect(INK, x - 4, y - 1, 8, 7);
  rect('#ffd23e', x - 3, y, 6, 5);
  rect('#fff', x - 2, y + 1, 2, 2);
}

// ---- đạn
const ARROWS = ['nothan', 'thosan', 'nguphu', 'cungxuong']; // tướng bắn tên, còn lại bắn quả cầu

function drawShot(p) {
  const x = Math.round(px(p.x));
  const y = Math.round(px(p.y) - 3);
  const [color, light] = HERO_COLORS[p.k];
  const length = p.k === 'x9' ? 9 : ARROWS.includes(p.k) ? 6 : 0;
  const size = p.big ? 2 : 1;
  const angle = p.a || 0;
  for (let i = 0; i < length; i++)
    rect(
      i < 2 ? light : color,
      Math.round(x - Math.cos(angle) * i),
      Math.round(y - Math.sin(angle) * i),
      size,
      size,
    );
  if (length) return;
  rect(color, x - 2, y - 1, 5, 3);
  rect(color, x - 1, y - 2, 3, 5);
  rect(light, x - 1, y - 1, 2, 2);
}

// ---- chữ số 3×5 điểm ảnh, viền tối
const DIGITS = [
  '111101101101111',
  '010110010010111',
  '111001111100111',
  '111001111001111',
  '101101111001001',
  '111100111001111',
  '111100111101111',
  '111001001001001',
  '111101111101111',
  '111101111001111',
];

function digits(value, centerX, top, color) {
  const text = String(value);
  const x = Math.round(centerX - text.length * 2);
  const y = Math.round(top);
  for (const [dx, dy] of [
    [0, 1],
    [1, 0],
    [-1, 0],
    [0, -1],
  ])
    drawText(text, x + dx, y + dy, INK);
  drawText(text, x, y, color);
}

function drawText(text, x, y, color) {
  ctx.fillStyle = color;
  [...text].forEach((ch, i) => {
    const left = x + i * 4;
    if (ch === '+' || ch === '-') {
      ctx.fillRect(left, y + 2, 3, 1);
      if (ch === '+') ctx.fillRect(left + 1, y + 1, 1, 3);
      return;
    }
    for (let j = 0; j < 15; j++)
      if (DIGITS[ch][j] === '1') ctx.fillRect(left + (j % 3), y + ((j / 3) | 0), 1, 1);
  });
}
