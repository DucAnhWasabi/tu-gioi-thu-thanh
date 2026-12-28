// Bản đồ: ghép nền từ các mảng vật liệu và cảnh vật trong assets/maps/<bối cảnh>/.
// Tranh mịn gấp đôi hình nhân vật: một ô bàn cờ là 48 điểm ảnh tranh.
// Ảnh mở bằng file:// không đọc lại được điểm ảnh, nên mọi mép đều cắt bằng mặt nạ tính riêng.

const FINE = 2; // số điểm ảnh tranh trên một điểm ảnh bàn cờ
// Nền mỗi bối cảnh: cỏ, cỏ có hoa, mặt đường, bờ đường, ao. Tên theo Đồng lúa Văn Lang.
const GROUND = ['co', 'hoa', 'duong', 'bo', 'lua'];
// Cảnh vật theo vai trò trong World.scatter(): woods là loại cây của lùm cạnh nước và lùm sát mép bản đồ,
// rock, home, yard mỗi loại lấy một, boat thả trên ao. laid: vật liệu xếp hàng lối (gạch, ván, tấm thép), không dán mảng tròn đè lên.
// Màu phủ: soft làm dịu nền, rim chân cỏ quanh bờ, lip mép bờ, shade bóng trên mặt đường,
// bank bờ ao, deep bóng nước dưới bờ, drop bóng cảnh vật.
// wave: gợn sóng trên ao (băng thì không có), fx: hạt bay trong không khí
const LAND = {
  viet: {
    woods: [['chuoi', 'cay'], ['tre']],
    rock: ['da'],
    home: ['mieu'],
    yard: ['rom'],
    fx: 'leaf',
    wave: '#a6e4e2',
    laid: [],
    paddy: true, // mỗi ô ao là một thửa lúa
    soft: '#7fb63a55',
    rim: '#1f5a2c70',
    lip: '#5a321c90',
    shade: '#7a431e58',
    bank: '#5a321c',
    deep: '#123f4a80',
    drop: '#123f2068',
  },
  trung: {
    woods: [['soi', 'thong'], ['thong']],
    rock: ['da'],
    home: ['gieng', 'thap'],
    yard: ['xe'],
    fx: 'leaf',
    wave: '#c4ecff',
    laid: [],
    soft: '#3f8f4c50',
    rim: '#123f3070',
    lip: '#4a3c3490',
    shade: '#2c344c60',
    bank: '#5a4a3c',
    deep: '#0f3a7080',
    drop: '#0c302868',
  },
  samac: {
    woods: [['co-la'], ['xuongrong']],
    rock: ['binh'],
    home: ['nhansu', 'thapda'],
    yard: ['bia'],
    fx: 'dust',
    wave: '#d0fff0',
    laid: ['duong'],
    soft: '#f4c66c40',
    rim: '#b8743060',
    lip: '#7a482090',
    shade: '#8a522450',
    bank: '#8a5428',
    deep: '#0c5a6480',
    drop: '#8a4c2060',
  },
  tuonglai: {
    woods: [['phale'], ['tu']],
    rock: ['thung'],
    home: ['tramsac', 'chao'],
    yard: ['den'],
    fx: 'star',
    wave: '#d8ffff',
    laid: ['co', 'hoa', 'duong'],
    edge: 22, // viền sáng mảnh hơn bờ đất
    straight: true, // đường kim loại, mép thẳng
    soft: '#2e285840',
    rim: '#ee62ae38',
    lip: '#5c1c5890',
    shade: '#05041070',
    bank: '#5c1c58',
    deep: '#08305080',
    drop: '#08061880',
  },
  halong: {
    woods: [['dua'], ['daovoi']],
    rock: ['sanho'],
    home: ['luoi'],
    yard: ['denlong'],
    boat: 'thuyen',
    fx: 'mist',
    wave: '#e8fff6',
    laid: ['duong'],
    soft: '#6cbc8440',
    rim: '#1c5c4870',
    lip: '#6a4c3090',
    shade: '#3c1c1458',
    bank: '#8a6a40',
    deep: '#0c5a6880',
    drop: '#0f403c68',
  },
  tuyet: {
    woods: [['bang'], ['thong']],
    rock: ['da'],
    home: ['den'],
    yard: ['cui', 'nguoituyet'],
    fx: 'snow',
    laid: [],
    soft: '#e4f0fa50',
    rim: '#7fa4cc60',
    lip: '#4c709890',
    shade: '#2c4c7850',
    bank: '#6c94bc',
    deep: '#3c80b870',
    drop: '#48689460',
  },
  lua: {
    woods: [['phale', 'hacthach'], ['cay']],
    rock: ['da', 'khoi'],
    home: ['so'],
    yard: ['hacthach'],
    fx: 'ember',
    wave: '#ffe88a',
    laid: [],
    soft: '#5a343a40',
    rim: '#1c0c1470',
    lip: '#0c060a90',
    shade: '#0a040870',
    bank: '#1a0c10',
    deep: '#a0281880',
    drop: '#10060a80',
  },
  nam: {
    woods: [
      ['xanh', 'hong'],
      ['cay', 'duongxi'],
    ],
    rock: ['bia'],
    home: ['nha'],
    yard: ['hong'],
    fx: 'spore',
    wave: '#c0d4ff',
    laid: [],
    soft: '#265c6050',
    rim: '#0c203480',
    lip: '#180c2890',
    shade: '#24123c60',
    bank: '#1c1030',
    deep: '#10104880',
    drop: '#06142480',
  },
  may: {
    woods: [['dao'], ['dammay']],
    rock: ['cot'],
    home: ['cong', 'dinh'],
    yard: ['denngoc'],
    fx: 'petal',
    wave: '#ffffff',
    laid: ['duong', 'bo'],
    soft: '#dce9fc48',
    rim: '#7c9cd460',
    lip: '#7a501c90',
    shade: '#a07c4048',
    bank: '#a87428',
    deep: '#2c68b870',
    drop: '#5878b858',
  },
};
const GRID = 20; // lưới nhiễu GRID × GRID
const ART = {}; // 'viet/co' -> ảnh

const propsOf = ({ woods, rock, home, yard, boat }) => [
  ...new Set([...woods.flat(), ...rock, ...home, ...yard, ...(boat ? [boat] : [])]),
];
const mapFiles = () =>
  Object.entries(LAND).flatMap(([th, look]) =>
    [...GROUND, ...(look.paddy ? ['nuoc'] : []), ...propsOf(look)].map(name => `${th}/${name}`),
  );

// Mảng vật liệu phủ kín bàn: lát gương để liền mép, rồi dán các mảng tròn lệch chỗ cho khỏi lặp
function material(id, w, h, rnd, patches = 90) {
  const img = ART[id];
  const [tw, th] = [img.width, img.height];
  // chỉ lật ngang: lật dọc làm cỏ và lúa mọc ngược
  const tile = mk(tw * 2, th);
  const t = tile.getContext('2d');
  t.drawImage(img, 0, 0);
  t.setTransform(-1, 0, 0, 1, tw * 2, 0);
  t.drawImage(img, 0, 0);
  const layer = mk(w, h);
  const g = layer.getContext('2d');
  if (!patches) {
    for (let y = 0; y < h; y += th) for (let x = 0; x < w; x += tw) g.drawImage(img, x, y);
    return layer;
  }
  for (let y = 0; y < h; y += th) for (let x = 0; x < w; x += tw * 2) g.drawImage(tile, x, y);
  for (let i = 0; i < patches; i++) {
    const r = 9 + rnd() * 9;
    const from = [r + rnd() * (tw - 2 * r), r + rnd() * (th - 2 * r)].map(Math.round);
    const to = [rnd() * w, rnd() * h].map(Math.round);
    g.save();
    g.beginPath();
    // mép tròn theo từng điểm ảnh để không bị nhòe
    for (let y = -Math.round(r); y <= r; y++) {
      const half = Math.round(Math.sqrt(Math.max(0, r * r - y * y)) + (rnd() - 0.5) * 3);
      if (half > 0) g.rect(to[0] - half, to[1] + y, half * 2, 1);
    }
    g.clip();
    g.drawImage(img, to[0] - from[0], to[1] - from[1]);
    g.restore();
  }
  return layer;
}

// Giữ lại phần của layer mà inside(x, y, dither) trả về true
function maskBy(layer, inside) {
  const { width: w, height: h } = layer;
  const mask = mk(w, h);
  const m = mask.getContext('2d');
  const image = m.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (inside(x, y, BAYER[(y & 3) * 4 + (x & 3)])) image.data[(y * w + x) * 4 + 3] = 255;
  m.putImageData(image, 0, 0);
  const g = layer.getContext('2d');
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(mask, 0, 0);
  g.globalCompositeOperation = 'source-over';
  return layer;
}

function flat(color, w, h) {
  const c = mk(w, h);
  const g = c.getContext('2d');
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  return c;
}

// Nền của một giai đoạn, vẽ một lần rồi dùng lại. Trả về canvas kèm:
// water: các ô ao (để vẽ gợn sóng), wave: màu gợn, tall: cảnh vật cao xếp lớp với tướng
function makeBg(game) {
  const { th, sd } = game.map;
  const [W, H] = [COLS * T * FINE, ROWS * T * FINE];
  const canvas = mk(W, H);
  const g = canvas.getContext('2d');
  const rnd = seededRandom((sd % 2147483646) + 1);
  const noise = smoothNoise(Array.from({ length: GRID * GRID }, rnd));
  const look = LAND[th];
  const lay = (name, inside, patches) => {
    const layer = material(`${th}/${name}`, W, H, rnd, look.laid.includes(name) ? 0 : patches);
    g.drawImage(maskBy(layer, inside), 0, 0);
  };
  const tint = (color, inside) => g.drawImage(maskBy(flat(color, W, H), inside), 0, 0);

  const road = roadField(game.paths, look.straight ? () => 0.5 : noise, W, H);
  const pools = game.blocks.filter(b => b.t === 'pool').map(b => [b.x, b.y]);
  const pool = boxField(pools.length ? [around(pools)] : [], look.straight ? 2 : 16, noise, W, H);
  const cellsOf = t => game.blocks.filter(b => b.t === t).map(b => [b.x, b.y]);
  const grove = boxField(
    cellsOf('wood').map(c => around([c])),
    12,
    noise,
    W,
    H,
  );
  const walk = walkField(cellsOf('home'), game.road, look.straight ? () => 0.5 : noise, W, H);

  const edge = look.edge || 23.5;
  lay('co', () => true, 150);
  lay('hoa', (x, y, d) => noise(x, y, 46) + (d - 0.5) * 0.08 > 0.68, 60);
  tint(look.soft, () => true); // dịu bớt cỏ để tướng và quái nổi lên
  tint(look.rim, (x, y, d) => grove(x, y) < 3 - d * 7); // nền tối dưới tán cây
  // lối mòn từ công trình ra đường
  lay('bo', (x, y) => walk(x, y) < 11, 30);
  lay('duong', (x, y, d) => walk(x, y) < 9 - d * 2, 60);
  // đường: viền cỏ sẫm, bờ đất nâu, mặt đường
  tint(look.rim, (x, y, d) => road(x, y) < 27 - d * 3);
  lay('bo', (x, y) => road(x, y) < edge, 60);
  tint(look.lip, (x, y) => road(x, y) < edge && road(x, y + 1) >= edge);
  lay('duong', (x, y, d) => road(x, y) < 20.5 - (look.straight ? 0 : d * 1.5), 110);
  tint(look.shade, (x, y, d) => road(x, y) < 20 && road(x, y - 4) >= 19 - d * 2); // bóng mép trên
  // ruộng nước: bờ đất, nước, rồi từng ô lúa
  if (pools.length) {
    tint(look.rim, (x, y, d) => pool(x, y) < 3 - d * 2);
    lay('bo', (x, y) => pool(x, y) < 0, 30);
    tint(look.bank, (x, y) => pool(x, y) < -3 && pool(x, y - 2) >= -3);
    lay(look.paddy ? 'nuoc' : 'lua', (x, y) => pool(x, y) < -4, look.paddy ? 30 : 0);
    tint(look.deep, (x, y) => pool(x, y) < -4 && pool(x, y - 3) >= -4);
    if (look.paddy)
      for (const [x, y] of pools) g.drawImage(ART[`${th}/lua`], 1, 0, 35, 37, x * 48 + 7, y * 48 + 6, 35, 37);
  }

  canvas.water = look.wave ? pools : [];
  canvas.wave = look.wave;
  const tall = placeProps(game.blocks, look, rnd).map(({ name, x, y }) => {
    const img = ART[`${th}/${name}`];
    const [w, h] = [img.width / FINE, img.height / FINE];
    return { img, w, h, x: Math.round(x - w / 2), y: Math.round(y) / T - 1, afloat: name === look.boat };
  });
  const spots = tall
    .filter(p => !p.afloat)
    .map(p => [(p.x + p.w / 2) * FINE, (p.y + 1) * T * FINE - 2, p.img.width * 0.46]);
  tint(look.drop, (x, y, d) =>
    spots.some(([cx, base, r]) => ((x - cx) / r) ** 2 + ((y - base) / 7) ** 2 < 1 - d * 0.25),
  );
  canvas.tall = tall;
  return canvas;
}

// Chọn hình cho từng ô cảnh vật; x, y là chân vật, tính bằng điểm ảnh bàn cờ.
// Lùm cây mọc lệch hàng, chen thêm cây giữa hai ô kề và cây ló ra ngoài mép bàn cho liền một khối.
function placeProps(blocks, look, rnd) {
  const list = [];
  const any = names => names[(rnd() * names.length) | 0];
  const put = (name, x, y, loose = 0) =>
    list.push({ name, x: x + (rnd() - 0.5) * loose, y: y + (rnd() - 0.5) * loose });
  const wood = new Map(blocks.filter(b => b.t === 'wood').map(b => [[b.x, b.y].join(), b.g]));
  for (const { x, y, t, g } of blocks) {
    const [cx, base] = [x * T + T / 2, (y + 1) * T - 2];
    if (t === 'pool') continue;
    if (t !== 'wood') {
      put(any(look[t]), cx, base);
      continue;
    }
    const names = look.woods[g];
    const loose = look.straight ? 0 : 7;
    put(any(names), cx, base - loose / 2, loose);
    if (look.straight) continue;
    if (wood.get([x + 1, y].join()) === g) put(any(names), cx + T / 2, base - 9, 4);
    if (wood.get([x, y + 1].join()) === g) put(any(names), cx + (rnd() < 0.5 ? -7 : 7), base + 10, 4);
    if (x === 0) put(any(names), -3, base - 10, 5);
    if (x === COLS - 1) put(any(names), COLS * T + 3, base - 10, 5);
    if (y === ROWS - 1) put(any(names), cx + 8, ROWS * T + 11, 5);
  }
  const pools = blocks.filter(b => b.t === 'pool');
  if (look.boat && pools.length) {
    const [x0, y0, x1, y1] = around(pools.map(b => [b.x, b.y]));
    put(look.boat, ((x0 + x1) / 2) * T, ((y0 + y1) / 2) * T + 12);
  }
  return list;
}

// Hình chữ nhật bao quanh các ô: trái, trên, phải, dưới
function around(cells) {
  const [xs, ys] = [cells.map(c => c[0]), cells.map(c => c[1])];
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1];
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

// Khoảng cách tới tim đường, mép gồ ghề nhẹ; đơn vị điểm ảnh tranh
function roadField(paths, noise, W, H) {
  const size = T * FINE;
  const lines = paths.flatMap(p =>
    p.seg.map(q => [q.ax, q.ay, q.ax + q.dx * q.l, q.ay + q.dy * q.l].map(v => v * size + size / 2)),
  );
  const dist = new Float32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let d = 99;
      for (const [x0, y0, x1, y1] of lines) {
        const dx = Math.max(Math.min(x0, x1) - x, 0, x - Math.max(x0, x1));
        const dy = Math.max(Math.min(y0, y1) - y, 0, y - Math.max(y0, y1));
        d = Math.min(d, Math.hypot(dx, dy));
      }
      dist[y * W + x] = d + (noise(x + 40, y + 9, 7) - 0.5) * 4;
    }
  return (x, y) => dist[Math.max(0, Math.min(H - 1, y)) * W + x];
}

// Khoảng cách tới mép các hình chữ nhật bo góc, âm là ở trong
function boxField(boxes, round, noise, W, H) {
  const size = T * FINE;
  const dist = new Float32Array(W * H).fill(99);
  for (const [x0, y0, x1, y1] of boxes) {
    const [cx, cy] = [((x0 + x1) / 2) * size, ((y0 + y1) / 2) * size];
    const [rx, ry] = [((x1 - x0) / 2) * size - round, ((y1 - y0) / 2) * size - round];
    for (let y = Math.max(0, y0 * size - 12); y < Math.min(H, y1 * size + 12); y++)
      for (let x = Math.max(0, x0 * size - 12); x < Math.min(W, x1 * size + 12); x++) {
        const [dx, dy] = [Math.abs(x + 0.5 - cx) - rx, Math.abs(y + 0.5 - cy) - ry];
        const d = Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - round;
        const at = y * W + x;
        dist[at] = Math.min(dist[at], d + 2 + (round > 2 ? (noise(x, y, 9) - 0.5) * 4 : 0));
      }
  }
  return (x, y) => dist[Math.max(0, y) * W + x];
}

// Khoảng cách tới lối mòn nối chân công trình với đường ở phía dưới
function walkField(homes, road, noise, W, H) {
  const size = T * FINE;
  const lines = homes.map(([x, y]) => {
    let end = y + 1;
    while (end < ROWS && !road.has([x, end].join())) end++;
    return [(x + 0.5) * size, (y + 1) * size - 8, (end + 0.5) * size];
  });
  return (x, y) => {
    let d = 99;
    for (const [cx, top, end] of lines) {
      const bend = (noise(3, y, 16) - 0.5) * 8;
      d = Math.min(d, Math.hypot(x - cx - bend, Math.max(top - y, 0, y - end)));
    }
    return d + (noise(x, y, 5) - 0.5) * 3;
  };
}
