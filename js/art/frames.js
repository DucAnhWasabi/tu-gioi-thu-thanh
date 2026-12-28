// Khung và mặt vật liệu của giao diện, vẽ bằng code rồi dùng làm border-image và ảnh nền.
// Mỗi bối cảnh có một chất liệu riêng, bảng màu ở SKIN trong js/ui/icons.js.

const tile = (fn, size = 24) => {
  const c = mk(size, size);
  fn(tools(c.getContext('2d'), size));
  return c.toDataURL();
};

const cut = (r, x, y, w, h, c) => {
  r(x + 2, y, w - 4, h, c);
  r(x + 1, y + 1, w - 2, h - 2, c);
  r(x, y + 2, w, h - 4, c);
};

const O = '#0b0d18';

// Khung bàn cờ và hộp thoại: thanh vật liệu dày, nẹp vàng phía trong, bốn góc bọc kim loại gắn ngọc.
// Ruột để trống để thấy mặt vật liệu bên dưới. Lát cắt 11.
const frame = ({ rim, metal }, gem) =>
  tile(({ r }) => {
    const ring = (d, c) => {
      const n = 34 - 2 * d;
      r(d, d, n, 1, c);
      r(d, d, 1, n, c);
      r(d, 33 - d, n, 1, c);
      r(33 - d, d, 1, n, c);
    };
    const lit = (d, light, dark) => {
      ring(d, dark);
      r(d, d, 34 - 2 * d, 1, light);
      r(d, d, 1, 34 - 2 * d, light);
    };
    ring(0, O);
    lit(1, shade(rim, 0.35), shade(rim, -0.35));
    for (let d = 2; d < 6; d++) lit(d, shade(rim, 0.06 - d * 0.02), shade(rim, -0.12));
    lit(6, shade(rim, -0.45), shade(rim, 0.1));
    ring(7, O);
    lit(8, shade(metal, 0.45), shade(metal, -0.35));
    lit(9, metal, shade(metal, -0.5));
    ring(10, '#0b0d1890');
    for (const [x, y] of [
      [0, 0],
      [23, 0],
      [0, 23],
      [23, 23],
    ]) {
      cut(r, x, y, 11, 11, O);
      cut(r, x + 1, y + 1, 9, 9, shade(metal, -0.35));
      r(x + 2, y + 2, 7, 7, metal);
      r(x + 2, y + 2, 7, 1, shade(metal, 0.6));
      r(x + 2, y + 2, 1, 7, shade(metal, 0.35));
      cut(r, x + 3, y + 3, 5, 5, O);
      r(x + 4, y + 4, 3, 3, gem);
      r(x + 4, y + 4, 2, 1, shade(gem, 0.6));
      r(x + 6, y + 6, 1, 1, shade(gem, -0.4));
    }
  }, 34);

// Khung của các bảng: viền mảnh, góc có ke kim loại và đinh tán. Lát cắt 10, ruột để trống.
const panel = ({ rim, metal }) =>
  tile(({ r }) => {
    r(0, 2, 1, 26, O);
    r(29, 2, 1, 26, O);
    r(2, 0, 26, 1, O);
    r(2, 29, 26, 1, O);
    r(1, 1, 28, 2, shade(rim, 0.3));
    r(1, 1, 2, 28, shade(rim, 0.12));
    r(27, 2, 2, 27, shade(rim, -0.2));
    r(2, 27, 27, 2, shade(rim, -0.35));
    r(3, 3, 24, 1, '#0006');
    r(3, 3, 1, 24, '#0004');
    for (const [x, y] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ]) {
      // cánh dài 9 dọc theo hai cạnh của góc
      const at = (a, b, w, h, c) => r(x ? 30 - a - w : a, y ? 30 - b - h : b, w, h, c);
      at(1, 1, 9, 5, O);
      at(1, 1, 5, 9, O);
      at(1, 1, 8, 4, metal);
      at(1, 1, 4, 8, metal);
      r(x ? 21 : 1, y ? 25 : 1, 8, 1, shade(metal, 0.5));
      at(4, 4, 1, 4, shade(metal, -0.4));
      at(4, 4, 4, 1, shade(metal, -0.4));
      at(2, 2, 2, 2, shade(metal, -0.55));
    }
  }, 30);

const well = (fill, rim, lit) =>
  tile(({ r }) => {
    cut(r, 0, 0, 24, 24, rim);
    cut(r, 1, 1, 22, 21, O);
    r(2, 3, 20, 18, fill);
    if (lit) r(3, 22, 18, 1, lit);
  });

const button = (top, mid, low) =>
  tile(({ r }) => {
    cut(r, 0, 0, 24, 24, O);
    cut(r, 1, 1, 22, 22, low);
    cut(r, 1, 1, 22, 18, mid);
    r(3, 1, 18, 2, top);
    r(2, 3, 1, 14, blend(top, mid, 0.5));
    r(21, 3, 1, 14, blend(low, mid, 0.5));
    r(3, 17, 18, 1, blend(low, mid, 0.5));
    r(3, 21, 18, 1, shade(low, -0.3));
  });

// ---- mặt vật liệu lát nền cho các bảng, một mảng 96 điểm ảnh lặp lại
const WALL = 96;
const WALLS = {
  // ván gỗ ghép ngang, có thớ và đinh
  plank({ r, l, rnd }, c) {
    for (let y = 0; y < WALL; y += 16) {
      const tone = shade(c, (rnd() - 0.5) * 0.1);
      const joint = (rnd() * WALL) | 0;
      r(0, y, WALL, 16, tone);
      for (let i = 0; i < 16; i++) {
        const x = rnd() * WALL;
        const w = 6 + rnd() * 26;
        const h = y + 2 + ((rnd() * 12) | 0);
        const grain = shade(tone, rnd() < 0.6 ? -0.13 : 0.06);
        r(x, h, w, 1, grain);
        r(x - WALL, h, w, 1, grain);
      }
      r(0, y, WALL, 1, shade(tone, 0.1));
      r(0, y + 15, WALL, 1, shade(c, -0.42));
      r(joint, y, 1, 16, shade(c, -0.42));
      r(joint + 1, y, 1, 15, shade(tone, 0.08));
      for (const dx of [-4, 4]) r(joint + dx, y + 7, 2, 2, shade(c, -0.5));
    }
  },
  // gạch đá xây so le
  brick({ r, rnd }, c) {
    r(0, 0, WALL, WALL, shade(c, -0.4));
    for (let y = 0; y < WALL; y += 16)
      for (let x = (y / 16) % 2 ? -16 : 0; x < WALL; x += 32) {
        const tone = shade(c, (rnd() - 0.5) * 0.14);
        for (const at of x < 0 ? [x, x + WALL] : [x]) {
          cut(r, at, y, 31, 15, tone);
          r(at + 2, y, 27, 1, shade(tone, 0.13));
          r(at, y + 2, 1, 11, shade(tone, 0.07));
          r(at + 2, y + 14, 27, 1, shade(tone, -0.2));
        }
        for (let i = 0; i < 4; i++)
          r(x + 18 + rnd() * 10, y + 3 + rnd() * 9, 1 + rnd() * 2, 1, shade(tone, rnd() < 0.5 ? -0.16 : 0.1));
      }
  },
  // tấm thép bắt vít, có vạch đèn
  plate({ r }, c, glow) {
    r(0, 0, WALL, WALL, shade(c, -0.45));
    for (const [x, y, w, h] of [
      [0, 0, 64, 32],
      [64, 0, 32, 64],
      [0, 32, 32, 64],
      [32, 32, 32, 32],
      [32, 64, 64, 32],
    ]) {
      cut(r, x, y, w - 1, h - 1, c);
      r(x + 2, y, w - 5, 1, shade(c, 0.16));
      r(x, y + 2, 1, h - 5, shade(c, 0.08));
      r(x + 2, y + h - 2, w - 5, 1, shade(c, -0.2));
      for (const a of [x + 3, x + w - 6]) for (const b of [y + 3, y + h - 6]) r(a, b, 2, 2, shade(c, -0.3));
      if (w !== h) r(x + w / 2 - 6, y + h / 2, 12, 1, blend(c, glow, 0.4));
    }
  },
  // băng khối, vân sáng chéo
  ice({ r, l, rnd }, c) {
    WALLS.brick({ r, l, rnd }, c);
    for (let i = 0; i < 14; i++) {
      const x = rnd() * WALL;
      const y = rnd() * WALL;
      const n = 3 + rnd() * 7;
      l(x, y + n, x + n, y, shade(c, 0.14));
      if (i % 3 === 0) l(x + 3, y + n, x + n + 3, y, shade(c, 0.08));
    }
  },
  // đá núi lửa, khe nứt còn đỏ
  basalt({ r, l, rnd }, c, glow) {
    WALLS.brick({ r, l, rnd }, c);
    for (let i = 0; i < 5; i++) {
      const y = 15 + 16 * ((rnd() * 6) | 0);
      const x = rnd() * 70;
      r(x, y, 8 + rnd() * 16, 1, blend(c, glow, 0.55));
      r(x + 3, y, 5, 1, blend(c, glow, 0.85));
    }
  },
  // sơn mài, hoa văn mây chìm
  lacquer({ r, rnd }, c, glow) {
    r(0, 0, WALL, WALL, c);
    const line = blend(c, glow, 0.13);
    for (const [x, y] of [
      [12, 16],
      [60, 40],
      [12, 64],
      [60, 88],
    ]) {
      r(x, y, 26, 1, line);
      r(x + 26, y - 5, 1, 5, line);
      r(x + 19, y - 6, 7, 1, line);
      r(x + 18, y - 5, 1, 3, line);
      r(x + 19, y - 2, 4, 1, line);
      r(x - 5, y + 3, 20, 1, line);
      r(x - 1, y - 7, 1, 7, line);
      r(x, y - 8, 9, 1, line);
      r(x + 9, y - 7, 1, 4, line);
      r(x + 5, y - 3, 4, 1, line);
    }
    for (let i = 0; i < 60; i++) r(rnd() * WALL, rnd() * WALL, 1, 1, shade(c, rnd() < 0.5 ? 0.06 : -0.12));
  },
};
const wall = (kind, color, glow) => tile(t => WALLS[kind]({ ...t, rnd: seededRandom(5) }, color, glow), WALL);
