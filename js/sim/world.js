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

  // Vòng vô tận thứ n, luôn ra như nhau với cùng hạt giống eseed
  endlessRound(n) {
    const i = n % 7;
    const st = 5 + ((n / 7) | 0);
    const rnd = k => {
      const x = Math.sin(this.eseed * 0.013 + st * 78.233 + k * 37.719) * 43758.5453;
      return x - Math.floor(x);
    };
    const choose = (list, k) => list[(rnd(k) * list.length) | 0];

    const mut = [choose(Object.keys(MUTS), 90)];
    if (st > 7) {
      const others = Object.keys(MUTS).filter(k => k !== mut[0]);
      mut.push(choose(others, 91));
    }
    const [t, might, groups] = ENDLESS[i];
    const round = { r: `${st}-${i + 1}`, w: 'tuonglai', t, st, mut };
    if (t === 'market') return round;

    const crowd = 1 + Math.min(0.6, (st - 5) * 0.12) + (mut.includes('dong') ? 0.3 : 0);
    round.m = might * GROW ** (st - 4);
    round.g = choose(groups, i).map(([k, count, gap]) => {
      if (FOES[k].boss) return [k, count + (st > 7 && t === 'boss' ? 1 : 0), gap];
      return [k, Math.round(count * crowd), gap / crowd];
    });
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
  // Bốn giai đoạn, bốn bối cảnh và bốn đường đi khác nhau
  static pickMaps() {
    const shuffled = o =>
      Object.keys(o)
        .map(k => [Math.random(), k])
        .sort((a, b) => a[0] - b[0])
        .map(([, k]) => k);
    const themes = shuffled(THEMES);
    const layouts = shuffled(LAYOUTS);
    return [0, 1, 2, 3].map(i => ({
      th: themes[i],
      ly: layouts[i],
      bs: (Math.random() * 2) | 0, // loại quái nào trong cặp 'a|b'
      sd: 1 + ((Math.random() * 1e6) | 0), // hạt giống rải cảnh vật
    }));
  }

  get map() {
    while (this.maps.length < this.st) this.maps.push({ ...World.pickMaps()[0], bs: 0 });
    return this.maps[this.st - 1];
  }

  get theme() {
    return THEMES[this.map.th];
  }

  get castle() {
    return LAYOUTS[this.map.ly].castle;
  }

  // Tính đường đi và các ô của map hiện tại.
  // paths: đường quái đi; road: ô đường; closed: ô không đặt được tướng đứng ngoài đường
  setMap() {
    this.paths = LAYOUTS[this.map.ly].paths.map(World.measurePath);
    const onRoad = this.paths.flatMap(p => Object.keys(p.cell));
    this.closed = new Set(onRoad);
    this.road = new Set(onRoad);
    const [cx, cy] = this.castle;
    for (const c of [`${cx},${cy - 1}`, `${cx},${cy}`]) {
      this.closed.add(c);
      this.road.delete(c);
    }
    this.blocks = this.scatter();
    for (const b of this.blocks) this.closed.add([b.x, b.y].join());
  }

  // Các điểm gấp khúc -> seg: từng đoạn thẳng, len: tổng độ dài, cell: ô 'x,y' cách đầu đường bao xa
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
      for (let j = 0; j <= l; j++) cell[[ax + s.dx * j, ay + s.dy * j].join()] = len + j;
      len += l;
    }
    return { seg, len, cell };
  }

  // Rải cảnh vật (cây, đá, ao) vào các ô xa đường, cố định theo hạt giống của map.
  scatter() {
    const rnd = seededRandom(this.map.sd);
    rnd();
    const free = [];
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++)
        if (!this.closed.has([x, y].join())) {
          let n = 0;
          for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) n += this.road.has([x + a, y + b].join());
          if (n < 4) free.push({ x, y, v: n + rnd() * 2.5 });
        }
    free.sort((a, b) => a.v - b.v);
    const out = free.slice(0, 5 + ((rnd() * 3) | 0)).map(c => ({ x: c.x, y: c.y, t: (rnd() * 3) | 0 }));
    if (out[0]) {
      out[0].t = -1;
      for (const o of out) if (Math.abs(o.x - out[0].x) + Math.abs(o.y - out[0].y) === 1) o.t = -1;
    }
    return out;
  }

  // Tướng đỡ đòn đứng trên đường, các tướng khác đứng ngoài đường.
  open(x, y, k) {
    const c = [x, y].join();
    return (
      x >= 0 && y >= 0 && x < COLS && y < ROWS && (k && HEROES[k].hp ? this.road.has(c) : !this.closed.has(c))
    );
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
