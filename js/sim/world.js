// Bản đồ và các vòng: đang ở vòng nào, đường quái đi, ô nào đặt được tướng.

const randomOf = list => list[(Math.random() * list.length) | 0];

// Số ngẫu nhiên lặp lại được: cùng hạt giống thì cùng dãy số
function seededRandom(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

class World {
  // ---- các vòng
  // Khai báo của vòng hiện tại (xem ROUNDS trong data/rounds.js)
  get def() {
    return this.roundAt(this.wave);
  }

  // Giai đoạn: 1 đến 4, vô tận từ 5 trở đi
  get st() {
    return World.stageOf(this.def);
  }

  static stageOf(round) {
    return round.st || +round.r[0];
  }

  static label(w) {
    return w < LAST ? ROUNDS[w].r : `${5 + (((w - LAST) / 7) | 0)}-${((w - LAST) % 7) + 1}`;
  }

  roundAt(w) {
    if (w < LAST || !this.endless) return ROUNDS[Math.min(w, LAST - 1)];
    this.eseed ||= 1 + ((Math.random() * 1e6) | 0);
    this.edef ??= {};
    return (this.edef[w] ??= this.endlessRound(w - LAST));
  }

  // Vòng vô tận thứ n, theo cửa đã chọn cho giai đoạn đó; phần còn lại luôn ra như nhau với cùng hạt giống eseed
  endlessRound(n) {
    const i = n % 7;
    const st = 5 + ((n / 7) | 0);
    const rnd = k => {
      const x = Math.sin(this.eseed * 0.013 + st * 78.233 + k * 37.719) * 43758.5453;
      return x - Math.floor(x);
    };
    const choose = (list, k) => list[(rnd(k) * list.length) | 0];

    // bản lưu trước khi có ba cửa thì bốc theo hạt giống
    const { door, mut, boss } = this.path[st] || {
      door: 1,
      mut: [choose(Object.keys(MUTS), 90)],
      boss: choose(Object.keys(DOOR_BOSSES), 91),
    };
    const [t, might, groups] = ENDLESS[i];
    const round = { r: `${st}-${i + 1}`, w: 'tuonglai', t, st, mut };
    if (t === 'market') return round;

    const crowd = 1 + Math.min(0.6, (st - 5) * 0.12) + (mut.includes('dong') ? 0.3 : 0);
    round.m = ENDLESS_HP * might * GROW ** (st - 4) * DOORS[door].hp;
    const rush = crowd / (mut.includes('don') ? 0.6 : 1);
    round.g = (t === 'boss' ? DOOR_BOSSES[boss] : choose(groups, i)).map(([k, count, gap]) =>
      FOES[k].boss ? [k, count, gap] : [k, Math.round(count * crowd), gap / rush],
    );
    if (t === 'boss') {
      const first = (rnd(92) * OLD_BOSSES.length) | 0;
      for (let n = 0; n < (st > 10 ? 2 : st > 7 ? 1 : 0); n++)
        round.g.push([OLD_BOSSES[(first + n) % OLD_BOSSES.length], 1, 2]);
      round.g.push([boss, 1, 1]);
    }
    if (t === 'farm') Object.assign(round, { l: 13, it: 8 });
    return round;
  }

  // Các vòng của một giai đoạn, để vẽ thanh tiến trình
  rounds(st) {
    const first = st < 5 ? ROUNDS.findIndex(r => World.stageOf(r) === st) : LAST + (st - 5) * 7;
    const count = st < 5 ? ROUNDS.filter(r => World.stageOf(r) === st).length : 7;
    return Array.from({ length: count }, (_, i) => this.roundAt(first + i));
  }

  // ---- bản đồ
  // Bản đồ của bốn giai đoạn đầu
  static pickMaps() {
    const maps = [];
    while (maps.length < 4) maps.push(World.nextMap(maps));
    return maps;
  }

  // Bản đồ tiếp theo, tránh những gì mới gặp: bối cảnh của 3 bản đồ trước, đường đi của 9 bản đồ trước,
  // hình dáng (kind) của 3 bản đồ trước
  static nextMap(before) {
    const recent = (key, n) => before.slice(-n).map(key);
    const themes = recent(m => m.th, 3);
    const layouts = recent(m => m.ly, 9);
    const kinds = recent(m => LAYOUTS[m.ly].kind, 3);
    const ly = randomOf(
      Object.keys(LAYOUTS).filter(k => !layouts.includes(k) && !kinds.includes(LAYOUTS[k].kind)),
    );
    const [fx, fy] = randomOf(World.flips(ly));
    return {
      ly,
      fx, // 1: lật trái phải
      fy, // 1: lật trên dưới
      th: randomOf(Object.keys(THEMES).filter(k => !themes.includes(k))),
      bs: (Math.random() * 2) | 0, // loại quái nào trong cặp 'a|b'
      sd: 1 + ((Math.random() * 1e6) | 0), // hạt giống rải cảnh vật
    };
  }

  // Các đường của một bản đồ, đã lật: [[[x, y], ...], ...]
  static routes({ ly, fx, fy }) {
    return LAYOUTS[ly].paths.map(path =>
      path.split(' ').map(point => {
        const [x, y] = point.split(',').map(Number);
        return [fx ? COLS - 1 - x : x, fy ? ROWS - 1 - y : y];
      }),
    );
  }

  // Các chiều lật dùng được. Thành cao hai ô nên không nằm được ở hàng trên cùng,
  // và không che đoạn đường nào ngoài đoạn dẫn vào cổng.
  static flips(ly) {
    return [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ].filter(([fx, fy]) => {
      const routes = World.routes({ ly, fx, fy });
      const [cx, cy] = routes[0].at(-1);
      return (
        cy > 0 &&
        routes.map(World.measurePath).every(({ cell, len }) => {
          const above = cell[[cx, cy - 1]];
          return !above || above.join() === String(len - 1);
        })
      );
    });
  }

  // Đang chờ chọn cửa thì vẫn thấy bản đồ của giai đoạn trước
  get map() {
    if (this.doors) return this.maps[this.st - 2];
    while (this.maps.length < this.st) this.maps.push(World.nextMap(this.maps));
    return this.maps[this.st - 1];
  }

  get theme() {
    return THEMES[this.map.th];
  }

  get castle() {
    return World.routes(this.map)[0].at(-1);
  }

  // Tính đường đi và các ô của map hiện tại.
  // paths: đường quái đi; road: ô đường; closed: ô không đặt được tướng đứng ngoài đường
  setMap() {
    this.paths = World.routes(this.map).map(World.measurePath);
    const onRoad = this.paths.flatMap(p => Object.keys(p.cell));
    this.closed = new Set(onRoad);
    this.road = new Set(onRoad);
    const [cx, cy] = this.castle;
    for (const c of [`${cx},${cy - 1}`, `${cx},${cy}`]) {
      this.closed.add(c);
      this.road.delete(c);
    }
    // quái ra từ cổng dịch chuyển giữa bàn: không đứng chặn ngay trên cổng
    for (const [x, y] of this.portals) this.road.delete([x, y].join());
    // hai bên thành bị tường che, không đặt tướng
    for (const x of [cx - 1, cx + 1])
      if (!this.road.has([x, cy - 1].join())) this.closed.add([x, cy - 1].join());
    this.blocks = this.scatter();
    for (const b of this.blocks) this.closed.add([b.x, b.y].join());
    this.webs = this.def.g?.some(([k]) => k === 'nhenchua') ? this.bestCells(4) : [];
    for (const c of this.webs) this.closed.add(c.join());
  }

  // n ô ngoài đường nhìn thấy nhiều đường nhất, cách nhau ít nhất 2 ô. Nhện Chúa giăng tơ khóa các ô này.
  bestCells(n) {
    const steps = this.paths.flatMap((p, lane) =>
      Array.from({ length: Math.floor(p.len * 2) }, (_, i) => {
        const at = { lane, d: i / 2 };
        this.pos(at);
        return at;
      }),
    );
    const cells = [];
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++)
        if (!this.closed.has([x, y].join()))
          cells.push({ x, y, seen: steps.filter(s => Math.hypot(s.x - x, s.y - y) <= 2.6).length });
    cells.sort((a, b) => b.seen - a.seen);
    const out = [];
    for (const { x, y } of cells)
      if (out.length < n && out.every(([a, b]) => Math.hypot(a - x, b - y) >= 2)) out.push([x, y]);
    return out;
  }

  // Đường bắt đầu ngay trong bàn thì quái chui ra từ một cổng dịch chuyển
  get portals() {
    return this.paths.map(({ seg: [s] }) => [s.ax, s.ay]).filter(([x, y]) => World.inside(x, y));
  }

  static inside(x, y) {
    return x >= 0 && y >= 0 && x < COLS && y < ROWS;
  }

  // Các điểm gấp khúc -> seg: từng đoạn thẳng, len: tổng độ dài,
  // cell: ô 'x,y' cách đầu đường bao xa, chỗ đường tự cắt thì có nhiều số
  static measurePath(points) {
    const seg = [];
    const cell = {};
    let len = 0;
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1];
      const [bx, by] = points[i];
      const l = Math.abs(bx - ax) + Math.abs(by - ay);
      const s = { ax, ay, dx: Math.sign(bx - ax), dy: Math.sign(by - ay), l, at: len };
      seg.push(s);
      for (let j = i > 1 ? 1 : 0; j <= l; j++)
        (cell[[ax + s.dx * j, ay + s.dy * j].join()] ??= []).push(len + j);
      len += l;
    }
    return { seg, len, cell };
  }

  // Xếp cảnh vật thành cụm có lý do, cố định theo hạt giống của map:
  // home và yard: công trình ven đường, quay mặt ra đường; pool: một ao hoặc thửa ruộng;
  // wood: một lùm cạnh nước, một lùm sát mép bản đồ (g là số thứ tự lùm); rock: đá dưới chân lùm.
  scatter() {
    const rnd = seededRandom(this.map.sd);
    rnd();
    const out = [];
    const used = new Set(this.closed);
    const isFree = (x, y) => World.inside(x, y) && !used.has([x, y].join());
    const isRoad = (x, y) => this.road.has([x, y].join());
    const add = (x, y, t, g = 0) => {
      out.push({ x, y, t, g });
      used.add([x, y].join());
    };
    const cells = [];
    // near: số ô đường xung quanh, càng nhiều thì càng nên chừa cho tướng
    const near = {};
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        let n = 0;
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) n += isRoad(x + a, y + b);
        near[[x, y]] = n;
        cells.push([x, y]);
      }
    // ô có điểm thấp nhất trong các ô còn trống, score trả về undefined thì bỏ qua
    const pick = (list, score) => {
      let best;
      let low = Infinity;
      for (const c of list) {
        const v = isFree(...c) ? score(...c) : undefined;
        if (v < low) [best, low] = [c, v];
      }
      return best;
    };
    const beside = (x, y) => [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ];

    // chừa trống quanh thành để cảnh vật không che mất
    const [cx, cy] = this.castle;
    for (let a = -2; a < 3; a++) for (let b = -2; b < 2; b++) used.add([cx + a, cy + b].join());

    const home = pick(cells, (x, y) => {
      const facing = isRoad(x, y + 1) || (isFree(x, y + 1) && isRoad(x, y + 2));
      if (y < 1 || !facing || !(isFree(x + 1, y) || isFree(x - 1, y))) return;
      return Math.abs(Math.hypot(x - cx, y - cy) - 3) + near[[x, y]] * 0.4 + rnd() * 3;
    });
    if (home) {
      const [x, y] = home;
      add(x, y, 'home');
      add(isFree(x + 1, y) && (rnd() < 0.5 || !isFree(x - 1, y)) ? x + 1 : x - 1, y, 'yard');
    }

    let water;
    let low = Infinity;
    for (const [w, h] of [
      [2, 2],
      [3, 1],
      [2, 1],
      [1, 2],
    ])
      for (const [x, y] of cells) {
        const box = Array.from({ length: w * h }, (_, i) => [x + (i % w), y + ((i / w) | 0)]);
        if (!box.every(c => isFree(...c))) continue;
        const v = box.reduce((sum, c) => sum + near[c], 0) / box.length - box.length * 0.5 + rnd() * 1.5;
        if (v < low) [water, low] = [box, v];
      }
    for (const c of water || []) add(...c, 'pool');

    for (let g = 0; g < 2; g++) {
      const grove = [];
      const seed = pick(!g && water ? water.flatMap(c => beside(...c)) : cells, (x, y) => {
        const inland = Math.min(x, y, COLS - 1 - x, ROWS - 1 - y);
        const crowd = out.some(b => b.t === 'wood' && Math.hypot(b.x - x, b.y - y) < 5) ? 6 : 0;
        return near[[x, y]] + (g ? inland * 2 + crowd : 0) + rnd() * 1.5;
      });
      if (!seed) continue;
      const size = 2 + ((rnd() * 2) | 0);
      for (let c = seed; c && grove.length < size;) {
        grove.push(c);
        add(...c, 'wood', g);
        c = pick(
          grove.flatMap(q => beside(...q)),
          (x, y) =>
            near[[x, y]] < 4 ? near[[x, y]] + Math.hypot(x - seed[0], y - seed[1]) + rnd() : undefined,
        );
      }
      const rock = pick(
        grove.flatMap(q => beside(...q)),
        (x, y) => (near[[x, y]] < 4 ? near[[x, y]] + rnd() * 3 : undefined),
      );
      if (rock) add(...rock, 'rock', g);
    }
    return out;
  }

  // Tướng đỡ đòn đứng trên đường, các tướng khác đứng ngoài đường.
  open(x, y, k) {
    const c = [x, y].join();
    return World.inside(x, y) && (k && HEROES[k].hp ? this.road.has(c) : !this.closed.has(c));
  }

  // Đổi quãng đường f.d đã đi thành tọa độ trên bản đồ
  pos(f) {
    const { seg } = this.paths[f.lane];
    let s = seg[0];
    for (const q of seg) if (f.d >= q.at) s = q;
    const t = Math.min(f.d - s.at, s.l);
    f.x = s.ax + s.dx * t;
    f.y = s.ay + s.dy * t;
    if (s.dx) f.face = s.dx;
  }
}
