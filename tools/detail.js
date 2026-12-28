// Thêm chi tiết cho bản vẽ nhỏ trong sprite-source.js để khớp với bản đồ mịn gấp đôi:
// phóng gấp đôi, bo răng cưa, viền trong ngả theo màu bên cạnh, sáng từ góc trái trên. Dáng và màu giữ nguyên.
const SIDES = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
];
// Hình có chữ thập: chỉ bo đường bao ngoài, giữ góc vuông bên trong
const SQUARE = ['yta', 'thiensu', 'hiepsi'];

const channels = c => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const light = ([r, g, b]) => r * 0.3 + g * 0.59 + b * 0.11;

// k < 0: tối và lạnh hơn, k > 0: sáng và ấm hơn
function tone(rgb, k) {
  const [r, g, b] = rgb.map(v => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let l = (max + min) / 2;
  let s = d ? d / (l > 0.5 ? 2 - max - min : max + min) : 0;
  let h = 0;
  if (d) h = max === r ? (g - b) / d : max === g ? 2 + (b - r) / d : 4 + (r - g) / d;
  h /= 6;
  const turn = to => (((((to - h + 0.5) % 1) + 1) % 1) - 0.5) * Math.abs(k);
  if (k < 0) {
    l *= 1 + k;
    s = Math.min(1, s * (1 - k * 0.1));
    h += turn(0.69) * 0.12;
  } else {
    l += (1 - l) * k;
    h += turn(0.13) * 0.18;
  }
  const a = s * Math.min(l, 1 - l);
  const at = n => {
    const t = (((n + h * 12) % 12) + 12) % 12;
    return Math.round((l - a * Math.max(-1, Math.min(t - 3, 9 - t, 1))) * 255);
  };
  return [at(0), at(8), at(4)];
}

// rgba: điểm ảnh của hình w × h. Trả về điểm ảnh của hình 2w × 2h.
function detail(id, w, h, rgba) {
  const key = Array.from({ length: w * h }, (_, i) =>
    rgba[i * 4 + 3] > 127 ? ((rgba[i * 4] << 16) | (rgba[i * 4 + 1] << 8) | rgba[i * 4 + 2]) + 1 : 0,
  );
  const src = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : key[y * w + x]);
  const rim = (x, y) => SIDES.some(([a, b]) => !src(x + a, y + b));

  // số ô liền nhau cùng màu, để nhận ra mắt, miệng, đinh, ngọc
  const area = new Array(w * h).fill(0);
  for (let i = 0; i < w * h; i++) {
    if (!key[i] || area[i]) continue;
    const seen = new Set([i]);
    for (const j of seen)
      for (const [a, b] of SIDES) {
        const [x, y] = [(j % w) + a, ((j / w) | 0) + b];
        if (src(x, y) === key[i]) seen.add(y * w + x);
      }
    for (const j of seen) area[j] = seen.size;
  }
  const small = (x, y) => area[y * w + x] <= 6 && src(x, y) > 0 && !rim(x, y);

  // màu viền: màu gặp nhiều nhất ở rìa hình
  const count = {};
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) if (src(x, y) && rim(x, y)) count[src(x, y)] = (count[src(x, y)] || 0) + 1;
  const inkKey = +Object.keys(count).reduce((a, b) => (count[b] > count[a] ? b : a));

  // phóng gấp đôi, bo góc bậc thang mà không pha màu
  const [W, H] = [w * 2, h * 2];
  const big = new Array(W * H).fill(0);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [c, u, d, l, r] = [src(x, y), src(x, y - 1), src(x, y + 1), src(x - 1, y), src(x + 1, y)];
      const keep = small(x, y) || (SQUARE.includes(id) && c > 0 && !rim(x, y));
      const four = keep
        ? [c, c, c, c]
        : [
            l === u && l !== d && u !== r ? u : c,
            u === r && u !== l && r !== d ? r : c,
            d === l && d !== r && l !== u ? l : c,
            r === d && r !== u && d !== l ? d : c,
          ];
      four.forEach((v, i) => (big[(y * 2 + (i >> 1)) * W + x * 2 + (i & 1)] = v));
    }

  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : big[y * W + x]);
  const solid = (x, y) => at(x, y) > 0;
  const ink = (x, y) => at(x, y) === inkKey;
  const color = (x, y) => channels(at(x, y) - 1);
  const tiny = (x, y) => solid(x, y) && small(x >> 1, y >> 1);
  // mép thật sự: giáp viền, nền, hoặc mảng khác hẳn màu; hai tông cùng chất liệu thì không tính
  const edge = (x, y, a, b) => {
    if (!solid(x + a, y + b)) return true;
    if (tiny(x + a, y + b)) return false;
    if (ink(x + a, y + b)) return true;
    const other = color(x + a, y + b);
    return color(x, y).reduce((sum, v, i) => sum + Math.abs(v - other[i]), 0) > 150;
  };
  const shade = (x, y) => {
    const [top, left] = [edge(x, y, 0, -1), edge(x, y, -1, 0)];
    let v = top && left ? 0.34 : top ? 0.26 : left ? 0.14 : 0;
    if (edge(x, y, 0, 1)) v -= 0.27;
    else if (edge(x, y, 1, 0)) v -= 0.2;
    else if (edge(x, y, 0, 2)) v -= 0.13;
    else if (v <= 0 && edge(x, y, 2, 0)) v -= 0.08;
    const l = light(color(x, y));
    if (v > 0) return l > 215 ? 0 : l < 60 ? v * 0.6 : v;
    return l > 200 ? v * 0.7 : v;
  };

  const out = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!solid(x, y)) continue;
      let c = color(x, y);
      if (!ink(x, y)) {
        const v = tiny(x, y) ? 0 : shade(x, y);
        if (v) c = tone(c, v);
      } else if (area[(y >> 1) * w + (x >> 1)] > 14 && SIDES.every(([a, b]) => solid(x + a, y + b))) {
        const near = [];
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++)
            if (solid(x + a, y + b) && !ink(x + a, y + b)) near.push(color(x + a, y + b));
        if (near.length) {
          const mean = [0, 1, 2].map(i => near.reduce((sum, n) => sum + n[i], 0) / near.length);
          c = tone(mean, -0.62).map((v, i) => Math.floor(v * 0.75 + c[i] * 0.25));
        }
      }
      out.set([...c, 255], (y * W + x) * 4);
    }

  // mắt tối: chấm sáng ở góc trái trên
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [X, Y] = [x * 2, y * 2];
      if (!small(x, y) || light(color(X, Y)) >= 70) continue;
      if (y && small(x, y - 1) && light(color(X, Y - 1)) < 70) continue;
      if (!solid(X, Y - 1) || ink(X, Y - 1)) continue;
      if (light(color(X - 1, Y)) > 90 && light(color(X + 2, Y)) > 90)
        out.set([235, 240, 250, 255], (Y * W + X) * 4);
    }
  return out;
}

module.exports = { detail };
