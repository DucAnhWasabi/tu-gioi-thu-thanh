// Khung viền pixel, dùng làm border-image. Màu truyền vào theo bối cảnh.

const tile = fn => {
  const c = mk(24, 24);
  fn(tools(c.getContext('2d'), 24));
  return c.toDataURL();
};

const cut = (r, x, y, w, h, c) => {
  r(x + 2, y, w - 4, h, c);
  r(x + 1, y + 1, w - 2, h - 2, c);
  r(x, y + 2, w, h - 4, c);
};

const O = '#0b0d18';

function frame(fill, gem) {
  return tile(({ r }) => {
    // khung vàng của bàn cờ và hộp thoại
    cut(r, 0, 0, 24, 24, O);
    cut(r, 1, 1, 22, 22, '#c98a34');
    r(3, 1, 18, 1, '#fff0a8');
    r(1, 3, 1, 18, '#ffd97a');
    r(3, 22, 18, 1, '#7a4a20');
    r(22, 3, 1, 18, '#8f5a26');
    r(3, 3, 18, 18, '#5a3418');
    r(4, 4, 16, 16, fill);
    for (const [x, y] of [
      [0, 0],
      [18, 0],
      [0, 18],
      [18, 18],
    ]) {
      r(x, y, 6, 6, O);
      r(x + 1, y + 1, 4, 4, '#ffcf5a');
      r(x + 1, y + 1, 4, 1, '#fff6c8');
      r(x + 2, y + 2, 2, 2, gem);
    }
  });
}

const panel = (fill, hi, lo) =>
  tile(({ r }) => {
    cut(r, 0, 0, 24, 24, O);
    cut(r, 1, 1, 22, 21, hi);
    r(2, 2, 20, 19, fill);
    r(2, 20, 20, 2, lo);
  });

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
  });

// hoa văn nền: mặt trời kiểu trống đồng, rất chìm
function motif(bg, a, b) {
  const c = mk(48, 48);
  const g = c.getContext('2d');
  const { r, e } = tools(g, 48);
  r(0, 0, 48, 48, bg);
  const ring = (x, y, d, n, c) => {
    for (let i = 0; i < n; i++)
      r(x + Math.cos((i / n) * 6.284) * d, y + Math.sin((i / n) * 6.284) * d, 1, 1, c);
  };
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6;
    for (let d = 6; d < 11; d++) r(24 + Math.cos(t) * d, 24 + Math.sin(t) * d, 1, 1, b);
  }
  e(24, 24, 3, 3, b);
  ring(24, 24, 14, 60, a);
  ring(24, 24, 17, 30, a);
  for (const [x, y] of [
    [0, 0],
    [48, 0],
    [0, 48],
    [48, 48],
  ]) {
    e(x, y, 4, 4, a);
    ring(x, y, 8, 40, a);
  }
  return c.toDataURL();
}
