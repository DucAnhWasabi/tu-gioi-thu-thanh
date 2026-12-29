// Thử chế độ vô tận và bản lưu: node test/endless.js
const { RULES_CODE, load } = require('../tools/lib');
const { Game, HEROES, REC, ITEMS, EMB, LAST, AUGS } = load(
  RULES_CODE,
  ['Game', 'HEROES', 'REC', 'ITEMS', 'EMB', 'LAST', 'AUGS'],
  { structuredClone },
);
for (const k in HEROES) if (!REC[k] || REC[k].some(x => !ITEMS[x] || EMB[x])) console.log('REC sai', k);
for (const x of 'kcgadbnmre')
  for (const y of 'kcgadbnmre') {
    const P = 'kcgadbnmre';
    const id = P.indexOf(x) <= P.indexOf(y) ? x + y : y + x;
    if (!ITEMS[id]) console.log('thiếu món', id);
  }
for (const mode of ['thuong', 'acmong'])
  for (let rep = 0; rep < 3; rep++) {
    let g = new Game(null, mode);
    g.wave = LAST;
    g.lvl = 9;
    g.gold = 60;
    g.augs = ['thanluc', 'cuong', 'baophep'];
    g.units = [];
    g.hp = 9;
    g = new Game(Game.upgrade(JSON.parse(JSON.stringify(g.endlessSave()))), mode);
    const team =
      rep < 1
        ? ['titan', 'khien', 'thachsanh', 'ra', 'hientri', 'laclong', 'tuthan', 'x9', 'thuytinh']
        : ['titan', 'khien', 'kimquy', 'auco', 'hientri', 'laclong', 'giong', 'thiensu', 'thuytinh'];
    team.forEach((k, i) => {
      g.units.push(
        g.fresh({ id: g.uid++, k, star: 3 - (i % 3 === 2), b: -1, x: -9, y: -9, it: [...REC[k]] }),
      );
    });
    g.setMap();
    const out = [];
    let n = 0;
    while ((g.phase === 'prep' || g.phase === 'market') && n++ < 80) {
      if (g.doors) g.enterDoor(n % 3);
      while (g.offer) g.choose(0);
      if (g.phase === 'market') {
        if (!g.pick(0)) {
          g.units = g.units.filter(u => u.b < 0);
          g.pick(0);
        }
        continue;
      }
      const R = Object.keys(g.paths[0].cell)
        .map(s => s.split(',').map(Number))
        .sort((a, b) => g.paths[0].cell[a.join()] - g.paths[0].cell[b.join()]);
      const m = R[(R.length * 0.55) | 0];
      const F = g.units.filter(u => u.b < 0);
      for (const u of F) u.x = u.y = -9;
      for (const u of F) {
        let b;
        let bd = 99;
        for (let y = 0; y < 7; y++)
          for (let x = 0; x < 11; x++)
            if (g.open(x, y, u.k) && !g.at(x, y)) {
              const d = Math.hypot(x - m[0], y - m[1]);
              if (d < bd) {
                bd = d;
                b = [x, y];
              }
            }
        [u.x, u.y] = b;
      }
      const r = g.def.r;
      const h = g.hp;
      g.start();
      let t = 0;
      while (g.phase === 'fight' && t < 400) {
        g.step(1 / 20);
        g.fx.length = 0;
        t += 0.05;
      }
      out.push(r + (h - g.hp ? '-' + (h - g.hp) : '') + ' ' + t.toFixed(0) + 's');
      if (t >= 400) {
        out.push('TREO');
        break;
      }
      if (n === 4) {
        const s = JSON.parse(JSON.stringify(g.save()));
        const q = new Game(Game.upgrade(s));
        if (JSON.stringify(q.def) !== JSON.stringify(g.def) || q.map.th !== g.map.th) out.push('LƯU LỆCH');
      }
    }
    console.log(mode, out.join(' '), g.phase, 'lõi', g.augs.length);
  }
