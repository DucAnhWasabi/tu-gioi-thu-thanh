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
let backgroundMap = null;

const px = v => v * T + T / 2; // tọa độ ô -> điểm ảnh ở giữa ô

function rect(color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function render(dt) {
  if (backgroundMap !== game.map) {
    background = makeBg(game);
    backgroundMap = game.map;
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
  ctx.drawImage(background, 0, 0, BOARD_W, BOARD_H);
  drawWater();
  if (game.phase === 'market') {
    drawMarket(dt);
    particles = [];
    return;
  }
  for (const [x, y] of game.portals) drawPortal(px(x), px(y));
  if (game.phase === 'prep') drawFlow();
  for (const [x, y] of game.webs) drawWeb(x * T, y * T);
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

// Cổng dịch chuyển: xoáy sáng dẹt đang quay, chỗ quái chui ra khi đường bắt đầu giữa bàn
const SWIRL = ['#2a1466', '#5a2fc0', '#9a6cff', '#d8c4ff', '#5a2fc0'];
function drawPortal(x, y) {
  for (let v = -8; v < 8; v++)
    for (let u = -11; u < 11; u++) {
      const r = Math.hypot((u + 0.5) / 11, (v + 0.5) / 8);
      if (r > 1) continue;
      const arm = (Math.atan2(v + 0.5, (u + 0.5) * 0.73) / TURN) * 2 + r * 2.6 - clock * 0.9;
      const band = Math.floor((arm - Math.floor(arm)) * SWIRL.length);
      rect(r > 0.88 ? INK : r < 0.2 ? '#fff' : SWIRL[band], x + u, y + v, 1, 1);
    }
  if (!calm.matches && Math.random() < 0.15) spark(x, y, 1, ['#c9a6ff', '#7ff6ff'], 16, 0.7, 10);
}

// Tơ Nhện Chúa khóa một ô: tám sợi từ giữa ra và ba vòng tơ
function drawWeb(x, y) {
  rect('#1c102070', x + 1, y + 1, T - 2, T - 2);
  const c = T / 2;
  const spoke = i => [Math.cos((i / 8) * TURN), Math.sin((i / 8) * TURN)];
  for (let i = 0; i < 8; i++) {
    const [ax, ay] = spoke(i);
    const [bx, by] = spoke(i + 1);
    const plot = (px1, py1) => rect('#f0ecffd0', x + px1, y + py1, 1, 1);
    stroke(c, c, c + ax * 11, c + ay * 11, plot);
    for (const r of [4, 7, 10]) stroke(c + ax * r, c + ay * r, c + bx * r, c + by * r, plot);
  }
}

// Lúc chuẩn bị: mũi tên chạy dọc đường cho biết quái đi từ đâu tới đâu
const ARROW_GAP = 2.5;
function drawFlow() {
  game.paths.forEach((path, lane) => {
    const shift = calm.matches ? 0.6 : (clock * 0.9) % ARROW_GAP;
    for (let d = shift; d < path.len - 0.8; d += ARROW_GAP) {
      const at = { lane, d };
      game.pos(at);
      const { dx, dy } = path.seg.findLast(q => d >= q.at);
      const [x, y] = [Math.round(px(at.x)), Math.round(px(at.y))];
      for (const [color, drop] of [
        ['#0006', 1],
        ['#fff8e0b8', 0],
      ])
        for (let i = -3; i <= 3; i++) {
          const back = 2 - Math.abs(i);
          rect(color, x + dx * back + dy * i, y + dy * back + dx * i + drop, dx ? 2 : 1, dy ? 2 : 1);
        }
    }
  });
}

// ---- phiên chợ
// Vị trí tướng thứ i trên vòng xoay
function marketSpot(i) {
  const a = marketTime * 0.3 + (i / game.market.length) * TURN;
  return [BOARD_W / 2 + Math.cos(a) * 92, BOARD_H / 2 + 8 + Math.sin(a) * 50];
}

function drawMarket(dt) {
  if (marketPick < 0) marketTime += dt;
  rect('#1a102898', 0, 0, BOARD_W, BOARD_H);
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * TURN;
    if (i % 4)
      rect(
        '#f2c14e',
        Math.round(BOARD_W / 2 + Math.cos(a) * 92),
        Math.round(BOARD_H / 2 + 18 + Math.sin(a) * 50),
        2,
        1,
      );
  }
  drawFine(ctx, STALL, BOARD_W / 2 - 23, BOARD_H / 2 - 22);
  game.market
    .map((offer, i) => ({ offer, i, spot: marketSpot(i) }))
    .sort((a, b) => a.spot[1] - b.spot[1])
    .forEach(({ offer, i, spot }) => drawMarketHero(offer, i === marketPick, ...spot.map(Math.round)));
}

// Sạp chợ: mái vải sọc viền răng cưa, đèn lồng, quầy gỗ bày hàng. Vẽ mịn như cảnh vật trên bản đồ.
const STALL = sprite(92, 92, ({ r, m, e }) => {
  m(8, 26, 5, 60, '#8a5a34');
  m(11, 26, 2, 60, '#6a4024');
  r(13, 34, 66, 26, '#3a2430');
  r(13, 34, 66, 3, '#241624');
  // hàng treo phía trong: bình thuốc, khiên, kiếm
  for (const [x, c] of [
    [24, '#4fc3f0'],
    [40, '#7fe06a'],
    [56, '#c878f0'],
  ]) {
    r(x + 2, 42, 3, 4, '#e8dcc8');
    e(x + 3, 50, 5, 5, c);
    r(x, 47, 2, 3, '#ffffffb0');
  }
  // mái vải
  for (let i = 0; i < 8; i++) {
    const [c, d] = i % 2 ? ['#fff0d0', '#d8bc98'] : ['#e0453c', '#a82c34'];
    const x = 2 + i * 11;
    for (let y = 0; y < 22; y++) {
      const pull = Math.round((46 - x) * 0.012 * (22 - y));
      r(x + pull, 6 + y, 11, 1, y > 15 ? d : c);
      if (y < 15) r(x + pull + 1, 6 + y, 2, 1, i % 2 ? '#fffaf0' : '#f4746a');
    }
    r(x, 28, 11, 5, c);
    r(x + 1, 33, 9, 2, d);
    r(x + 3, 35, 5, 1, d);
  }
  r(4, 26, 84, 1, '#5a2430');
  // quầy gỗ
  r(4, 60, 84, 28, '#a8693a');
  for (let y = 64; y < 86; y += 7) {
    r(4, y + 6, 84, 1, '#6a4024');
    r(4, y, 84, 1, '#c4854c');
  }
  for (const x of [22, 46, 70]) r(x, 64, 1, 22, '#6a4024');
  r(1, 57, 90, 5, '#c98c50');
  r(1, 57, 90, 1, '#f0bc78');
  r(1, 61, 90, 1, '#7a4a28');
  // hàng bày trên quầy: táo, vàng, vải
  r(8, 52, 20, 5, '#8a5a34');
  for (let i = 0; i < 5; i++) e(10.5 + i * 4, 50, 2, 2, i % 2 ? '#e0453c' : '#f07a4a');
  for (const [x, n] of [
    [36, 4],
    [43, 6],
    [50, 3],
  ])
    for (let k = 0; k < n; k++) {
      r(x, 55 - k * 2, 6, 2, '#e8a838');
      r(x, 55 - k * 2, 6, 1, '#ffe08a');
    }
  for (const [k, c] of ['#4f7fd8', '#c878f0', '#58b86a'].entries()) r(62, 54 - k * 4, 20, 3, c);
  // đèn lồng hai bên
  for (const x of [5, 86]) {
    r(x, 36, 1, 3, '#3a2430');
    e(x, 43, 4, 5, '#ff7a3a');
    e(x, 43, 2, 3, '#ffe08a');
    r(x - 2, 38, 5, 1, '#f2c14e');
    r(x - 2, 48, 5, 1, '#f2c14e');
  }
});

function drawMarketHero({ k, gift }, picked, x, y) {
  rect(picked ? '#fff' : COST_COLOR[HEROES[k].cost], x - 10, y + 6, 20, 4);
  drawFine(ctx, SPR[k], x - 12, y - 15 - (picked ? 3 : 0));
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
      draw: () => {
        ctx.drawImage(p.img, p.x, (p.y + 1) * T - p.h, p.w, p.h);
      },
    })),
    { y: cy + 0.1, draw: () => drawCastle(cx, cy) }, // tướng, quái cùng hàng đứng trước cổng
    ...game.field.map(u => ({ y: u.y + 0.3, draw: () => drawHero(u) })),
    ...game.foes.map(f => ({ y: f.y + 0.2, draw: () => drawFoe(f) })),
  ];
  entities.sort((a, b) => a.y - b.y).forEach(e => e.draw());
}

function drawCastle(cx, cy) {
  const img = SPR['c_' + game.map.th];
  const [w, h] = [img.width / FINE, img.height / FINE];
  // thành rộng hơn một ô: cổng nằm giữa ô, sát mép bản đồ thì lùi vào cho khỏi bị cắt
  const x = Math.round(Math.max(0, Math.min(px(cx) - w / 2, BOARD_W - w)));
  const bottom = (cy + 1) * T;
  rect('#0004', x + 2, bottom - 3, w - 4, 4);
  drawFine(ctx, img, x, bottom - h);
  if (Math.random() < 0.2) spark(x + w / 2, bottom - 8, 1, [game.theme.color, '#fff'], 14, 0.8, 14);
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
  ctx.drawImage(sprite, x + lean, y - 3 + bob, 24, 24 - bob);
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
  const [width, height] = [SPR[f.k].width / FINE, SPR[f.k].height / FINE];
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
  if (f.elite) {
    drawHalo(tintOf(f.k, '#ff3a3a')[+flip], x, y);
    drawCrown(y, Math.round(midX));
  }
  if (f.shell) drawHalo(tintOf(f.k, DMG[f.shell].color)[+flip], x, y);
  drawFine(ctx, f.hit > 0.05 ? WHITE[f.k][+flip] : (flip ? FLIP : SPR)[f.k], x, y);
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

// Bóng một màu của quái, vẽ lệch bốn phía thành viền: đỏ là tinh nhuệ, cam hoặc tím là vỏ Ốc Pha Lê
const tinted = {};
function tintOf(k, color) {
  return (tinted[k + color] ??= WHITE[k].map(white => {
    const canvas = mk(white.width, white.height);
    const c = canvas.getContext('2d');
    c.drawImage(white, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = color;
    c.fillRect(0, 0, white.width, white.height);
    return canvas;
  }));
}

function drawHalo(shadow, x, y) {
  drawFine(ctx, shadow, x - 1, y);
  drawFine(ctx, shadow, x + 1, y);
  drawFine(ctx, shadow, x, y - 1);
  drawFine(ctx, shadow, x, y + 1);
}

function drawCrown(y, midX) {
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
