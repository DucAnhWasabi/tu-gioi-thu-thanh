// Cho máy tự chơi để cân bằng: node test/bot.js [số ván] [thuong|kho|acmong]
// GIỎI: thử nhiều đội hình bằng mô phỏng rồi chọn cái tốt nhất. BỪA: mua và đặt ngẫu nhiên.
const { RULES_CODE, load } = require('../tools/lib');
const {
  AUGS,
  EMB,
  SLOT,
  Game,
  World,
  HEROES,
  ROUNDS,
  TRAITS,
  COLS,
  ROWS,
  LAYOUTS,
  THEMES,
  MODES,
  mix,
  RULES,
} = load(
  RULES_CODE,
  [
    'AUGS',
    'EMB',
    'SLOT',
    'Game',
    'World',
    'HEROES',
    'ROUNDS',
    'TRAITS',
    'COLS',
    'ROWS',
    'LAYOUTS',
    'THEMES',
    'MODES',
    'mix',
    'RULES',
  ],
  { structuredClone },
);
const N = +process.argv[2] || 6;
const mode = process.argv[3] || 'thuong';
if (process.env.HP) MODES[mode].hp = +process.env.HP;
const pts = new Map();
const P = g => {
  const k = [g.map.ly, g.map.fx, g.map.fy].join();
  if (!pts.has(k)) {
    const a = [];
    g.paths.forEach((p, lane) => {
      for (let d = 0; d < p.len - 0.5; d += 0.5) {
        const f = { lane, d };
        g.pos(f);
        a.push([f.x, f.y]);
      }
    });
    pts.set(k, a);
  }
  return pts.get(k);
};
const cover = (g, x, y, r) => P(g).filter(p => Math.hypot(p[0] - x, p[1] - y) <= r).length;
const tank = u => !!HEROES[u.k].hp;
const val = u => {
  const h = HEROES[u.k];
  return (
    (h.hp ? h.hp / 12 + h.dmg : (h.dmg / h.cd) * (h.tr.includes('phapsu') ? 1.7 : 1.3)) *
    [0, 1, 2.2, 5][u.star] *
    (1 + 0.25 * u.it.join('').length)
  );
};
function team(us, n, tanks, noise) {
  const out = [];
  const left = [...us];
  while (out.length < n && left.length) {
    let b;
    let bs = -1;
    for (const u of left) {
      const h = HEROES[u.k];
      const ks = new Set(out.map(o => o.k));
      let s = val(u) * (1 + Math.random() * noise);
      const tk = out.filter(tank).length;
      if (h.hp) s *= tk >= tanks ? 0.05 : out.length >= n - tanks ? 9 : 1;
      if (!ks.has(u.k))
        for (const t of h.tr) {
          const c = [...ks].filter(k => HEROES[k].tr.includes(t)).length;
          if (TRAITS[t].steps.includes(c + 1)) s *= 1.35;
          else if (c) s *= 1.1;
        }
      else s *= 0.85;
      if (s > bs) {
        bs = s;
        b = u;
      }
    }
    out.push(b);
    left.splice(left.indexOf(b), 1);
  }
  return out;
}
function place(g, pick, noise) {
  let n = 0;
  for (const u of g.units) {
    u.b = 100 + n++;
    u.x = u.y = -1;
  }
  const spots = [];
  for (const u of pick.filter(tank)) {
    let best;
    let bc = -1;
    for (const c of g.road) {
      const [x, y] = c.split(',').map(Number);
      if (!g.open(x, y, u.k) || g.at(x, y)) continue;
      let v = 0;
      for (let a = -2; a <= 2; a++)
        for (let b = -2; b <= 2; b++) if (g.open(x + a, y + b)) v += 1 / (1 + Math.abs(a) + Math.abs(b));
      const d = Math.min(...g.paths.map(p => p.cell[c] ?? 99));
      if (d < 3) v *= 0.6;
      if (g.paths.length > 1 && g.paths.every(p => p.cell[c] !== undefined)) v *= 1.7;
      if (spots.length) v *= 1.6 / (1 + Math.hypot(x - spots[0].x, y - spots[0].y) * 0.4);
      v *= 1 + Math.random() * noise;
      if (v > bc) {
        bc = v;
        best = { x, y };
      }
    }
    if (best) {
      g.move(u, best);
      spots.push(best);
    }
  }
  for (const u of pick.filter(u => !tank(u)).sort((a, b) => HEROES[a.k].range - HEROES[b.k].range)) {
    let best;
    let bc = -1;
    const r = HEROES[u.k].range;
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++)
        if (g.open(x, y) && !g.at(x, y)) {
          const c =
            (cover(g, x, y, r) + spots.filter(s => Math.hypot(s.x - x, s.y - y) <= r - 0.4).length * 12) *
            (1 + Math.random() * noise);
          if (c > bc) {
            bc = c;
            best = { x, y };
          }
        }
    if (best) g.move(u, best);
  }
}
const run = (g, cap = 260, dt = 1 / 30) => {
  g.start();
  let t = 0;
  while (g.phase === 'fight' && t < cap) {
    g.step(dt);
    if (g.orbs.length) g.collectAll();
    g.fx.length = 0;
    t += dt;
  }
  return t;
};
function trial(g, k) {
  const s = g.save();
  s.units.forEach(u => {
    u.b = u.b >= 100 ? 8 : u.b;
  });
  s.hp = 200;
  const c = Object.create(Game.prototype);
  Object.assign(c, JSON.parse(JSON.stringify(s)), {
    offer: null,
    log: {},
    foes: [],
    orbs: [],
    shots: [],
    queue: [],
    fx: [],
    time: 0,
    dealt: {},
    got: [],
    phase: 'prep',
  });
  c.units.forEach(u => c.fresh(u));
  c.setMap();
  c.endWave = function () {
    this.phase = 'x';
  };
  const M = MODES[mode];
  const h = M.hp;
  const a = M.atk;
  M.hp *= k;
  M.atk *= k;
  const t = run(c, 110, 1 / 12);
  M.hp = h;
  M.atk = a;
  return (200 - c.hp) * 10 + t / 20;
}
const GOOD = {
  dps: ['kk', 'kb', 'kd', 'cg', 'cd', 'ka', 'kc', 'cc', 'kn', 'cn', 'cb', 'kg', 'nn', 'nm'],
  mage: ['gg', 'kb', 'gb', 'cg', 'gn', 'gd', 'ga', 'bm', 'cb', 'bb', 'ka'],
  tank: ['aa', 'ad', 'dd', 'am', 'mm', 'db', 'an', 'dm', 'ab'],
};
function items(g) {
  const ds = g.field.filter(u => !tank(u)).sort((a, b) => val(b) - val(a));
  const tk = g.field.filter(tank).sort((a, b) => val(b) - val(a));
  const give = id => {
    const kind = GOOD.tank.includes(id) && tk.length ? tk : ds;
    for (const u of kind) if (u.it.length < 3) return u;
  };
  for (let q = 0; q < 20; q++) {
    let b;
    let bs = -1;
    g.bag.forEach((x, i) =>
      g.bag.forEach((y, j) => {
        if (j <= i || x.length > 1 || y.length > 1) return;
        if ('re'.includes(x) && 're'.includes(y)) {
          if (bs < 30) {
            bs = 30;
            b = [i, j];
          }
          return;
        }
        const m = mix(x, y);
        const mg = ds[0] && HEROES[ds[0].k].tr.includes('phapsu');
        const L = mg ? GOOD.mage : GOOD.dps;
        const s = L.includes(m)
          ? 20 - L.indexOf(m)
          : GOOD.tank.includes(m) && tk.length
            ? 14 - GOOD.tank.indexOf(m)
            : EMB[m]
              ? 6
              : 1;
        if (s > bs) {
          bs = s;
          b = [i, j];
        }
      }),
    );
    if (!b || (bs < 2 && g.bag.length < 6)) break;
    g.forge(...b);
  }
  for (let i = g.bag.length - 1; i >= 0; i--)
    if (g.bag[i].length === 2 || g.wave > 19) {
      const u = give(g.bag[i]);
      if (u) g.equip(i, u);
    }
}
// save: chơi tiếp từ bản lưu. more(g): gọi khi thắng 4-7, trả về ván vô tận để chơi tiếp hoặc không gì cả. door: chọn cửa nào ở vô tận
function play(smart, more, door = 1, save = null) {
  let g = new Game(save, mode);
  const use = {};
  const rec = [];
  const AV = {
    cuong: 9,
    daidao: 9,
    thanluc: 10,
    doihinh: 9,
    baophep: 8,
    khobau: 8,
    tinhthuc: 9,
    rensan: 7,
    quyphong: 7,
    huyenthoai: 8,
    mai: 6,
    nhe: 6,
    haimanh: 5,
    tuivang: 5,
    ruongvang: 6,
    thoigian: 8,
    bayBang: 6,
    battu: 5,
    vuongmien: 9,
    sieusao: 5,
    quacap: 7,
    hangsang: 6,
    vuongtoc: 8,
    muacau: 6,
    lieulinh: 6,
  };
  const aug = () => {
    while (g.offer) {
      const o = g.offer.ids
        .map((a, i) => [
          i,
          smart
            ? AV[a] || (AUGS[a].hero ? (g.units.some(u => u.k === AUGS[a].hero) ? 8 : 5) : 4)
            : Math.random(),
        ])
        .sort((a, b) => b[1] - a[1])[0][0];
      g.choose(o);
    }
  };
  while (g.phase === 'prep' || g.phase === 'market') {
    if (g.doors) g.enterDoor(door);
    aug();
    const own = k => g.units.filter(u => u.k === k).length;
    if (g.phase === 'market') {
      const o = g.market
        .map((m, i) => [i, smart ? own(m.k) * 2 + HEROES[m.k].cost * 1.5 : Math.random()])
        .sort((a, b) => b[1] - a[1])[0][0];
      if (!g.pick(o)) {
        g.sell(g.units.filter(u => u.b >= 0).sort((a, b) => val(a) - val(b))[0]);
        g.pick(o);
      }
      continue;
    }
    const st = parseInt(g.def.r);
    const floor = smart ? (g.wave > 17 ? 0 : st === 1 ? 0 : st === 2 ? 20 : 40) : 0;
    for (let n = 0; n < 80; n++) {
      let b = false;
      g.shop
        .map((k, i) => [k, i])
        .filter(a => a[0])
        .sort((a, b) => (smart ? own(b[0]) - own(a[0]) || HEROES[b[0]].cost - HEROES[a[0]].cost : 0))
        .forEach(([k, i]) => {
          if (
            !smart ||
            (own(k) && g.gold >= floor * 0.6) ||
            g.units.length < g.cap + 2 ||
            (HEROES[k].cost > 3 && g.gold > 25)
          )
            if (['ok', 'star'].includes(g.buy(i))) b = true;
        });
      if (b) continue;
      if (g.free > 0) {
        g.reroll();
        continue;
      }
      if (smart && g.lvl < Math.min(10, 2.6 + g.wave / 2.9) && g.gold >= 4 + floor / 2 && g.buyXp()) continue;
      if (smart ? g.gold >= floor + 5 : g.gold >= 3 && Math.random() < 0.5) {
        g.reroll();
        continue;
      }
      if (!smart && g.gold >= 4 && Math.random() < 0.4) {
        g.buyXp();
        continue;
      }
      break;
    }
    for (const size of [2, 1])
      while (g.dups[size - 1]) {
        const u = g.units
          .filter(u => !g.whyNoCopy(u, size))
          .sort((a, b) => HEROES[b.k].cost - HEROES[a.k].cost)[0];
        if (!u) break;
        g.copyHero(u, size);
      }
    if (smart) {
      let best;
      let bs = 1e9;
      const tries = process.env.TRY || 6;
      for (let q = 0; q < tries; q++) {
        const pick = team(g.units, g.cap, 1 + (q % 3), q ? 0.4 : 0);
        place(g, pick, q ? 0.35 : 0);
        const snap = g.units.map(u => [u, u.b, u.x, u.y]);
        const s = trial(g, 1.25);
        if (s < bs) {
          bs = s;
          best = snap;
        }
      }
      for (const [u, b, x, y] of best) Object.assign(u, { b, x, y });
      for (const u of [...g.units])
        if (u.b >= 100) {
          const f = g.freeBench();
          if (f < 0) g.sell(u);
          else u.b = f;
        }
      const bn = g.units.filter(u => u.b >= 0).sort((a, b) => val(a) - val(b));
      while (bn.length > 6) g.sell(bn.shift());
      items(g);
    } else {
      for (const u of g.units)
        if (u.b >= 0)
          for (let t = 0; t < 40; t++) {
            const x = (Math.random() * COLS) | 0;
            const y = (Math.random() * ROWS) | 0;
            if (
              !g.at(x, y) &&
              g.open(x, y, u.k) &&
              cover(g, x, y, HEROES[u.k].range) > 1 &&
              !g.move(u, { x, y })
            )
              break;
          }
      for (let i = g.bag.length - 1; i >= 0; i--) {
        const f = g.field;
        if (f.length) g.equip(i, f[(Math.random() * f.length) | 0]);
      }
    }
    const h = g.hp;
    const w = g.wave;
    const t = run(g, 400);
    if (t >= 400) {
      console.log('TREO', g.def.r);
      break;
    }
    for (const u of g.units) if (g.dealt[u.id]) use[u.k] = (use[u.k] || 0) + g.dealt[u.id];
    rec[w] = [h - g.hp, t, g.gold, g.lvl];
    if (g.phase === 'won') g = more?.(g) || g;
  }
  return { won: g.phase === 'won', rec, use, hp: g.hp, g };
}
module.exports = { COLS, ROWS, Game, World, play, LAYOUTS, THEMES, MODES };
if (require.main === module)
  for (const smart of process.env.ONLY ? [+process.env.ONLY] : [1, 0]) {
    const t0 = Date.now();
    const R = [];
    while (R.length < N * (smart ? 1 : 5) && Date.now() - t0 < 55000) R.push(play(smart));
    const av = (i, j) => {
      const a = R.filter(r => r.rec[i]);
      return a.length ? a.reduce((s, r) => s + r.rec[i][j], 0) / a.length : 0;
    };
    const W = R.filter(r => r.won);
    console.log(
      smart ? 'GIỎI' : 'BỪA',
      mode,
      'hp',
      MODES[mode].hp,
      'ván',
      R.length,
      'thắng',
      W.length,
      'máu khi thắng',
      (W.reduce((s, r) => s + r.hp, 0) / (W.length || 1)).toFixed(1),
    );
    console.log(
      ROUNDS.map((r, i) =>
        r.g && R.some(q => q.rec[i])
          ? `${r.r}:-${av(i, 0).toFixed(1)} ${av(i, 1).toFixed(0)}s L${av(i, 3).toFixed(0)} n${R.filter(q => q.rec[i]).length}`
          : '',
      )
        .filter(Boolean)
        .join(' | '),
    );
    const use = {};
    R.forEach(r => {
      for (const k in r.use) use[k] = (use[k] || 0) + r.use[k];
    });
    const tot = Object.values(use).reduce((a, b) => a + b);
    for (const k in use) use[k] = Math.round((use[k] / tot) * 100);
    console.log(JSON.stringify(use));
  }
