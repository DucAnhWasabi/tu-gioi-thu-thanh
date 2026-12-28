// Bộ cọ pixel dùng chung: hình chữ nhật, đối xứng, elip, đường thẳng và tự thêm viền.
const T = 24;
const mk = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const shade = (c, k) =>
  '#' +
  hex(c)
    .map(v =>
      Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
function tools(g, w) {
  const r = (x, y, a, b, c) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), a, b);
  };
  const m = (x, y, a, b, c) => {
    r(x, y, a, b, c);
    r(w - x - a, y, a, b, c);
  }; // đối xứng
  const e = (cx, cy, rx, ry, c) => {
    for (let y = Math.ceil(-ry); y <= ry; y++) {
      const l = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
      r(cx - l, cy + y, l * 2 + (Number.isInteger(cx) ? 1 : 0), 1, c);
    }
  };
  const l = (x0, y0, x1, y1, c, s = 1) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) r(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, s, s, c);
  };
  return { r, m, e, l };
}
// Vẽ hình phẳng, rồi tự thêm viền tối, sáng ở trên, tối ở dưới bên phải.
function sprite(w, h, fn, out = '#1c1020') {
  const c = mk(w, h);
  const g = c.getContext('2d', { willReadFrequently: true });
  fn(tools(g, w), g);
  const s = g.getImageData(0, 0, w, h);
  const o = g.createImageData(w, h);
  const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : s.data[(y * w + x) * 4 + 3]);
  const oc = hex(out);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (A(x, y)) {
        const k = !A(x, y - 1) ? 1.22 : !A(x + 1, y) || !A(x, y + 1) ? 0.74 : !A(x - 1, y) ? 1.1 : 1;
        for (let j = 0; j < 3; j++) o.data[i + j] = Math.min(255, s.data[i + j] * k);
        o.data[i + 3] = 255;
      } else if (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1)) {
        for (let j = 0; j < 3; j++) o.data[i + j] = oc[j];
        o.data[i + 3] = 255;
      }
    }
  g.putImageData(o, 0, 0);
  return c;
}

// Ngưỡng Bayer 4×4: hai màu chuyển nhau bằng chấm, không cần màu trung gian
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);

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
