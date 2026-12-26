// Luật chơi, không đụng tới giao diện nên có thể chạy thử tự động.
class Game {
  constructor(save, mode = 'thuong') {
    Object.assign(this, { phase: 'prep', wave: 0, hp: RULES.hp, gold: RULES.gold, lvl: RULES.lvl, xp: 0, streak: 0, endless: false, eseed: 0, enc: null, tiers: null, augs: [], offer: null, free: 0, mode, log: {}, logOf: '', bag: [], tools: RULES.tools, maps: Game.pickMaps(), shop: [], units: [], uid: 1, kills: 0, dealt: {} }, save || {});
    if (!this.tiers) { let r = Math.random()*TIER_SEQ.reduce((a, b) => a + b[1], 0); this.tiers = TIER_SEQ.find(q => (r -= q[1]) < 0)[0]; }
    this.foes = []; this.shots = []; this.queue = []; this.fx = []; this.time = 0;
    if (!save) this.roll();
    for (const u of this.units) { u.it ??= []; this.bag.push(...u.it.filter(x => SLOT.includes(x))); u.it = u.it.filter(x => !SLOT.includes(x)); }
    this.got = []; if (!save) this.meet();
    this.setMap(); if (save) this.rehome(); this.enter();
  }
  save() {
    const { wave, hp, gold, lvl, xp, free, shop, uid, kills, market, mode, bag, tools, maps, enc, tiers, augs, offer, streak, endless, eseed } = this;
    return { v: 4, streak, endless, eseed, enc, tiers, augs: [...augs], offer: offer && structuredClone(offer), mode, bag: [...bag], tools, maps, wave, hp, gold, lvl, xp, free, shop: [...shop], uid, kills, market,
      units: this.units.map(({ id, k, star, b, x, y, it, aim }) => ({ id, k, star, b, x, y, aim, it: [...it] })) };
  }
  // Bản lưu của phiên bản 10 đợt: giữ nguyên đội hình và vàng, chuyển sang vòng tương ứng.
  static upgrade(s) {
    if (s?.v === 1) s = Game.fromV1(s);
    // Bản 2 chưa có trang bị: tặng số mảnh tương đương những gì đáng lẽ đã nhặt.
    if (s?.v === 2) s = { ...s, v: 3, mode: 'thuong', market: null, tools: RULES.tools, maps: Game.pickMaps(), bag: Array.from({ length: s.wave*.75|0 }, Game.part) };
    if (s?.v === 3) s = { ...s, v: 4, enc: null, tiers: null, augs: [], offer: null, market: null };
    return s?.v === 4 ? s : null;
  }
  static part(gem = .07) { return Math.random() < gem ? 're'[Math.random()*2|0] : BASIC[Math.random()*BASIC.length|0]; }
  static full() { return mix(Game.part(0), Game.part(0)); }
  static pickMaps() {
    const sh = o => Object.keys(o).map(k => [Math.random(), k]).sort((a, b) => a[0]-b[0]).map(a => a[1]), t = sh(THEMES), l = sh(LAYOUTS);
    return [0, 1, 2, 3].map(i => ({ th: t[i], ly: l[i], bs: Math.random()*2|0, sd: 1 + (Math.random()*1e6|0) }));
  }
  static fromV1(s) { return { ...s, v: 2, free: 0, wave: [0, 1, 2, 3, 4, 8, 11, 15, 17, 21][s.wave], units: s.units.map(u => ({ ...u, b: u.b < 0 ? 100 : u.b })) }; }
  get def() { return this.roundAt(this.wave); }
  get st() { return this.def.st || +this.def.r[0]; }
  get map() { while (this.maps.length < this.st) this.maps.push({ ...Game.pickMaps()[0], bs: 0 }); return this.maps[this.st-1]; }
  static label(w) { return w < LAST ? ROUNDS[w].r : `${5 + ((w-LAST)/7|0)}-${(w-LAST)%7 + 1}`; }
  roundAt(w) {
    if (w < LAST || !this.endless) return ROUNDS[Math.min(w, LAST-1)];
    this.eseed ||= 1 + (Math.random()*1e6|0); this.edef ??= {}; if (this.edef[w]) return this.edef[w];
    const n = w-LAST, i = n%7, st = 5 + (n/7|0), rnd = k => { const x = Math.sin(this.eseed*.013 + st*78.233 + k*37.719)*43758.5453; return x - Math.floor(x); };
    const mk = Object.keys(MUTS), mut = [mk[rnd(90)*mk.length|0]]; if (st > 7) { const l = mk.filter(k => k !== mut[0]); mut.push(l[rnd(91)*l.length|0]); }
    const [t, m, gs] = ENDLESS[i], d = { r: `${st}-${i+1}`, w: 'tuonglai', t, st, mut }; if (t === 'market') return this.edef[w] = d;
    const many = 1 + Math.min(.6, (st-5)*.12) + (mut.includes('dong') ? .3 : 0);
    d.m = m * GROW**(st-4); d.g = gs[rnd(i)*gs.length|0].map(([k, c, gap]) => FOES[k].boss ? [k, c + (st > 7 && t === 'boss' ? 1 : 0), gap] : [k, Math.round(c*many), gap/many]);
    if (t === 'farm') { d.l = 8; d.it = 4; } return this.edef[w] = d;
  }
  rounds(st) { const out = []; for (let w = st < 5 ? 0 : LAST + (st-5)*7; ; w++) { if (w >= LAST && st < 5) break; const d = this.roundAt(w); if ((d.st || +d.r[0]) > st) break; if ((d.st || +d.r[0]) === st) out.push(d); } return out; }
  // Bản lưu để đi tiếp vào vô tận: thành hồi đầy máu, nhận thu nhập như mọi vòng
  endlessSave() { return { ...this.save(), endless: true, wave: LAST, hp: RULES.hp, hpWin: this.hp, market: null, offer: null, gold: this.gold + RULES.income + Math.min(this.maxInterest, this.gold/10|0) + this.streakGold }; }
  get theme() { return THEMES[this.map.th]; }
  get castle() { return LAYOUTS[this.map.ly].castle; }
  get field() { return this.units.filter(u => u.b < 0); }

  // ---- Kỳ ngộ và Lõi nâng cấp
  meet() {
    const ks = Object.keys(ENCOUNTERS); this.enc = ks[Math.random()*ks.length|0]; const E = ENCOUNTERS[this.enc];
    if (E.tiers) this.tiers = this.tiers.map((t, i) => E.tiers[i] || t);
    this.reward(E.now); this.stage();
  }
  stage() { // đầu mỗi giai đoạn
    if (this.enc === 'phucap') this.gain('gold', 5 + (Math.random()*6|0)); if (this.enc === 'vedoi') this.gain('free', 5);
  }
  fx1(k) { let n = 0; for (const a of this.augs) n += AUGS[a].fx?.[k] || 0; return n; }
  need(l = this.lvl) { return Math.max(1, RULES.xpNeed[l] - (this.enc === 'recap' ? 2 : 0)); }
  get cap() { return this.lvl + this.fx1('slot') + this.bag.filter(x => SLOT.includes(x)).length; }
  get streakGold() { return STREAK[Math.min(this.streak, STREAK.length-1)]; }
  get maxInterest() { return RULES.interestMax + this.fx1('interest'); }
  any(f) { const l = Object.keys(HEROES).filter(f); return l[Math.random()*l.length|0]; }
  reward(list = []) {
    for (const [t, v] of list) {
      if (t === 'part') this.gain('item', Game.part(0)); else if (t === 'full') this.gain('item', Game.full()); else if (t === 'gem') this.gain('item', 're'[Math.random()*2|0]);
      else if (t === 'emblem') { const l = EMBS; this.gain('item', l[Math.random()*l.length|0]); }
      else if (t === 'cost') this.gain('hero', this.any(k => HEROES[k].cost === v));
      else if (t === 'up') { const k = this.any(k => HEROES[k].cost === v); for (let i = 0; i < 3; i++) this.gain('hero', k); }
      else if (t === 'heal') this.hp = Math.min(RULES.hp, this.hp + v);
      else if (t === 'crest') { const n = this.traits().n, l = EMBS.filter(k => !TRAITS[EMB[k]].solo).sort((a, b) => (n[EMB[b]]||0) - (n[EMB[a]]||0) || Math.random()-.5), e = l[0]; this.gain('item', e); this.gain('hero', this.any(k => HEROES[k].tr.includes(EMB[e]) && HEROES[k].cost <= this.st + 1)); }
      else this.gain(t, v);
    }
  }
  deal(t, not = []) {
    const ok = Object.keys(AUGS).filter(a => AUGS[a].t === t && !AUGS[a].hero && !this.augs.includes(a) && !not.includes(a) && !(AUGS[a].now?.[0][0] === 'heal' && this.hp > RULES.hp - 4) && !(AUGS[a].eco && not.filter(b => AUGS[b]?.eco).length > 1));
    return ok[Math.random()*ok.length|0];
  }
  dealHero(t, not = []) { // ưu tiên tướng đang có
    const ok = Object.keys(AUGS).filter(a => AUGS[a].t === t && AUGS[a].hero && !this.augs.includes(a) && !not.includes(a)), mine = ok.filter(a => this.units.some(u => u.k === AUGS[a].hero)), l = mine.length ? mine : ok;
    return l[Math.random()*l.length|0];
  }
  up(k) { return this.augs.includes('h_' + k); }
  skillOf(k) { const h = HEROES[k], a = this.up(k) && AUGS['h_' + k]; return a ? { skill: a.skill, desc: a.d + '.', sk: a.sk, up: 1 } : h; }
  aimed(u, l) { // chọn mục tiêu trong danh sách đã xếp theo gần thành nhất
    if (l.length < 2 || !u.aim || u.aim === 'first') return l[0]; if (u.aim === 'last') return l[l.length-1];
    return l.reduce((a, b) => (u.aim === 'strong' ? b.hp + b.sh > a.hp + a.sh : b.hp + b.sh < a.hp + a.sh) ? b : a);
  }
  redeal(i) { const o = this.offer; if (!o?.left[i]) return false; o.left[i]--; const seen = [...o.seen]; o.ids[i] = (AUGS[o.ids[i]].hero && this.dealHero(o.t, seen)) || this.deal(o.t, seen) || o.ids[i]; o.seen.push(o.ids[i]); return true; }
  choose(i) { const id = this.offer?.ids[i]; if (!id) return false; this.offer = null; this.augs.push(id); this.reward(AUGS[id].now); if (AUGS[id].fx?.roll) this.free += AUGS[id].fx.roll; this.ask(); return true; }
  ask() { // tới 2-2, 3-2, 4-2 thì mời chọn lõi
    const due = AUG_ROUNDS.filter(r => ROUNDS.findIndex(x => x.r === r) <= this.wave).length + (this.endless ? Math.max(0, Math.floor((this.wave - LAST - 1)/7) + 1) : 0);
    if (this.offer || this.augs.length >= due) return;
    const t = this.tiers[this.augs.length] || 2 + (Math.random()*2|0); let ids = []; for (let i = 0; i < 3; i++) ids.push(this.deal(t, ids)); if (Math.random() < .75) ids[Math.random()*3|0] = this.dealHero(t); ids = ids.map(a => a || Object.keys(AUGS).find(b => !this.augs.includes(b) && !ids.includes(b))).filter((a, i, l) => a && l.indexOf(a) === i); if (!ids.length) return;
    const n = this.enc === 'trinhsat' ? 2 : 1; this.offer = { t, ids, seen: [...ids], left: [n, n, n] };
  }

  // Vào vòng mới: hoặc chuẩn bị đánh, hoặc đi chợ.
  enter() {
    this.phase = this.def.t === 'market' ? 'market' : 'prep'; this.ask();
    for (const u of this.units) if (u.b >= 100) { const b = this.freeBench(); if (b < 0) this.sell(u); else u.b = b; }
    if (this.phase === 'market' && !this.market) {
      const st = Math.min(4, this.st), all = Object.keys(HEROES).sort(() => Math.random() - .5), mk = { 2: [1,1,2,2,2,3,3,3], 3: [1,2,2,3,3,3,4,4], 4: [2,3,3,4,4,4,5,5] }[st];
      this.market = mk.map(c => all.splice(all.findIndex(k => HEROES[k].cost === c), 1)[0]).sort(() => Math.random() - .5)
        .map((k, i) => ({ k, gift: [['item', i < 1 ? 're'[Math.random()*2|0] : Game.part()], ...(HEROES[k].cost > st ? [] : HEROES[k].cost === st ? [['gold', 1]] : [[['gold', 2+st], ['free', 2], ['xp', 3+st]][Math.random()*3|0]])] }));
    }
  }
  pick(i) {
    const m = this.market?.[i]; if (!m) return false;
    if (this.freeBench() < 0 && this.copies(m.k) < 2) return false;
    this.gain('hero', m.k); for (const x of m.gift) this.gain(...x);
    this.market = null; this.wave++; this.enter(); return true;
  }
  // Nhận tài nguyên: vàng, kinh nghiệm, lượt đổi miễn phí hoặc tướng.
  gain(t, v) {
    if (t === 'hero') { let b = this.freeBench(); if (b < 0 && this.copies(v) < 2) { t = 'gold'; v = HEROES[v].cost; } else { this.units.push(this.fresh({ id: this.uid++, k: v, star: 1, b: b < 0 ? 99 : b, x: -1, y: -1 })); this.merge(); } }
    if (t === 'gold') this.gold += v; if (t === 'xp') this.addXp(v); if (t === 'free') this.free += v; if (t === 'item') this.bag.push(v); if (t === 'tool') this.tools += v;
    this.got.push([t, v]); return [t, v];
  }
  drop(f) {
    const st = Math.min(4, this.st), q = Math.random(), hs = Object.keys(HEROES).filter(k => HEROES[k].cost <= (st < 2 ? 1 + (Math.random() < .4) : st + 1) && HEROES[k].cost >= st - 1);
    const g = f.loot > 1 ? ['item', Game.part(f.e.boss ? .25 : .1)] : q < .42 ? ['gold', 1 + st + (Math.random()*2|0)] : q < .56 ? ['xp', 2 + st] : q < .7 ? ['free', 2] : ['hero', hs[Math.random()*hs.length|0]];
    const [t, v] = this.gain(...g); this.fx.push({ t: 'loot', x: f.x, y: f.y, g: t, v });
  }

  // ---- bản đồ
  setMap() {
    this.paths = LAYOUTS[this.map.ly].paths.map(p => {
      const seg = []; let len = 0;
      for (let i = 1; i < p.length; i++) {
        const [ax, ay] = p[i-1], [bx, by] = p[i], l = Math.abs(bx-ax) + Math.abs(by-ay);
        seg.push({ ax, ay, dx: Math.sign(bx-ax), dy: Math.sign(by-ay), l, at: len }); len += l;
      }
      return { seg, len };
    });
    this.closed = new Set(); this.road = new Set();
    for (const p of this.paths) { p.cell = {}; for (const s of p.seg) for (let i = 0; i <= s.l; i++) { const c = [s.ax + s.dx*i, s.ay + s.dy*i].join(); this.closed.add(c); this.road.add(c); p.cell[c] = s.at + i; } }
    const [cx, cy] = this.castle; for (const c of [[cx, cy-1].join(), [cx, cy].join()]) { this.closed.add(c); this.road.delete(c); }
    this.blocks = this.scatter(); for (const b of this.blocks) this.closed.add([b.x, b.y].join());
  }
  // Rải cảnh vật (cây, đá, ao) vào các ô xa đường, cố định theo hạt giống của map.
  scatter() {
    let s = this.map.sd; const rnd = () => (s = (s*16807) % 2147483647) / 2147483647; rnd();
    const free = []; for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (!this.closed.has([x, y].join())) {
      let n = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) n += this.road.has([x+a, y+b].join()); if (n < 4) free.push({ x, y, v: n + rnd()*2.5 }); }
    free.sort((a, b) => a.v-b.v); const out = free.slice(0, 5 + (rnd()*3|0)).map(c => ({ x: c.x, y: c.y, t: rnd()*3|0 }));
    if (out[0]) { out[0].t = -1; for (const o of out) if (Math.abs(o.x-out[0].x) + Math.abs(o.y-out[0].y) === 1) o.t = -1; }
    return out;
  }
  // Tướng đỡ đòn đứng trên đường, các tướng khác đứng ngoài đường.
  open(x, y, k) { const c = [x, y].join(); return x >= 0 && y >= 0 && x < COLS && y < ROWS && (k && HEROES[k].hp ? this.road.has(c) : !this.closed.has(c)); }
  at(x, y) { return this.units.find(u => u.b < 0 && u.x === x && u.y === y); }
  pos(f) {
    const { seg } = this.paths[f.lane]; let s = seg[0];
    for (const q of seg) if (f.d >= q.at) s = q;
    const t = Math.min(f.d - s.at, s.l);
    f.x = s.ax + s.dx*t; f.y = s.ay + s.dy*t; if (s.dx) f.face = s.dx;
  }

  // ---- cửa hàng
  roll() {
    const o = ODDS[this.lvl], sum = o.reduce((a, b) => a + b);
    this.shop = Array.from({ length: 5 }, () => {
      let r = Math.random()*sum, c = 1; for (; c < 5 && r >= o[c-1]; c++) r -= o[c-1];
      const l = Object.keys(HEROES).filter(k => HEROES[k].cost === c); return l[Math.random()*l.length|0];
    });
  }
  reroll() { if (this.free > 0) this.free--; else if (this.gold >= RULES.reroll && Math.random() < this.fx1('luck')) this.lucky = true; else { if (this.gold < RULES.reroll) return false; this.gold -= RULES.reroll; } this.roll(); return true; }
  freeBench() { for (let i = 0; i < RULES.bench; i++) if (!this.units.some(u => u.b === i)) return i; return -1; }
  copies(k, star = 1) { return this.units.filter(u => u.k === k && u.star === star).length; }
  buy(i) {
    const k = this.shop[i]; if (!k) return 'none';
    if (this.gold < HEROES[k].cost) return 'gold';
    let b = this.freeBench(); if (b < 0) { if (this.copies(k) < 2) return 'full'; b = 99; }
    this.gold -= HEROES[k].cost; this.shop[i] = null;
    this.units.push(this.fresh({ id: this.uid++, k, star: 1, b, x: -1, y: -1 }));
    return this.merge() ? 'star' : 'ok';
  }
  fresh(u) { u.it ??= []; u.ink = 0; u.S = null; u.hp = null; u.wind = 0; u.beat = 0; u.aura = 0; u.rev = 0; u.sh = 0; u.hard = 0; u.haste = 0; u.cd = .2; u.mana = 0; u.stun = 0; u.act = 0; return u; }
  merge() {
    let any = false;
    for (let again = true; again;) {
      again = false;
      for (const u of this.units) {
        if (u.star > 2) continue;
        const same = this.units.filter(v => v.k === u.k && v.star === u.star);
        if (same.length < 3) continue;
        same.sort((a, b) => (a.b >= 0) - (b.b >= 0) || a.b - b.b);
        const [keep, p, q] = same; this.units = this.units.filter(v => v !== p && v !== q);
        const all = [...keep.it, ...p.it, ...q.it].sort((a, b) => b.length-a.length); keep.it = []; for (const id of all) if (!this.wear(keep, id)) this.bag.push(id);
        keep.star++; this.fx.push({ t: 'star', u: keep }); any = again = true; break;
      }
    }
    return any;
  }
  price(u) { return HEROES[u.k].cost * 3**(u.star-1); }
  // ---- trang bị
  wear(u, id) { // mảnh gặp mảnh thì ghép thành món hoàn chỉnh
    if (SLOT.includes(id)) return false; // vương miện nằm trong túi
    if (EMB[id] && (HEROES[u.k].tr.includes(EMB[id]) || u.it.includes(id))) return false; // đã có hệ này
    const j = id.length === 1 ? u.it.findIndex(x => x.length === 1) : -1;
    if (j >= 0) { const m = mix(u.it[j], id); if (SLOT.includes(m)) { u.it.splice(j, 1); this.bag.push(m); return true; } if (EMB[m] && (HEROES[u.k].tr.includes(EMB[m]) || u.it.includes(m))) return false; u.it[j] = m; return true; }
    if (u.it.length >= RULES.items) return false; u.it.push(id); return true;
  }
  equip(i, u) { if (!this.wear(u, this.bag[i])) return false; this.bag.splice(i, 1); return true; }
  forge(i, j) { const [a, b] = [this.bag[i], this.bag[j]]; if (i === j || a?.length !== 1 || b?.length !== 1) return false; this.bag[i] = mix(a, b); this.bag.splice(j, 1); return true; }
  strip(u) { if (!this.tools || !u.it.length) return false; this.tools--; this.bag.push(...u.it); u.it = []; return true; }
  sell(u) { this.bag.push(...u.it); this.gold += this.price(u); this.units = this.units.filter(v => v !== u); }
  buyXp() {
    if (this.gold < RULES.xpCost || this.lvl >= RULES.maxLvl) return false;
    this.gold -= RULES.xpCost; this.addXp(RULES.xpGain); return true;
  }
  addXp(n) {
    this.xp += n;
    while (this.lvl < RULES.maxLvl && this.xp >= this.need()) { this.xp -= this.need(); this.lvl++; this.fx.push({ t: 'lvl' }); }
  }
  // to: {b} hoặc {x,y}. Trả về '' nếu được, hoặc lý do.
  move(u, to) {
    if (this.phase === 'fight' && u.b < 0) return 'Đang đánh, không dời được tướng trên bàn';
    if (to.b !== undefined) {
      const o = this.units.find(v => v.b === to.b); if (o === u) return '';
      if (o) { if (this.phase === 'fight') return 'Ô này có tướng rồi'; Object.assign(o, { b: u.b, x: u.x, y: u.y }); }
      Object.assign(u, { b: to.b, x: -1, y: -1 }); return '';
    }
    if (!this.open(to.x, to.y, u.k)) return HEROES[u.k].hp ? 'Tướng đỡ đòn phải đứng trên đường quái đi' : this.road.has([to.x, to.y].join()) ? 'Chỉ tướng đỡ đòn mới đứng trên đường được' : 'Không đặt tướng ở ô này được';
    const o = this.at(to.x, to.y); if (o === u) return '';
    if (o && this.phase === 'fight') return 'Ô này có tướng rồi';
    if (this.phase === 'market') return 'Đi chợ xong mới xếp tướng được';
    if (!o && u.b >= 0 && this.field.length >= this.cap) return `Chỉ đặt được ${this.cap} tướng. Mua kinh nghiệm để thêm chỗ`;
    if (o) Object.assign(o, { b: u.b, x: u.x, y: u.y });
    Object.assign(u, { b: -1, x: to.x, y: to.y }); return '';
  }
  traits() {
    const n = {}, lv = {};
    const by = {}; for (const u of this.field) { const s = by[u.k] ??= new Set(HEROES[u.k].tr); for (const x of u.it) if (EMB[x]) s.add(EMB[x]); }
    for (const k in by) for (const t of by[k]) n[t] = (n[t]||0)+1;
    for (const k in TRAITS) lv[k] = TRAITS[k].steps.filter(s => n[k] >= s).length;
    return { n, lv };
  }
  stats(u, T = this.traits().lv) {
    const h = HEROES[u.k], it = u.it || [], is = t => h.tr.includes(t) || it.some(x => EMB[x] === t), A = k => this.fx1(k), all = it.join(''), n = c => all.split(c).length-1, has = c => it.filter(x => x === c).length;
    return { dmg: h.dmg * STAR[u.star] * TV.viet[T.viet] * (is('dausi') ? TV.dausi[T.dausi] : 1) * (1 + A('dmg') + (this.phase === 'fight' && this.time > 15 ? A('late') : 0)) * (is('phudong') && this.phase === 'fight' ? 1 + Math.min(.6, (this.time/4|0)*.06) : 1) * (1 + .15*n('k') + .35*has('kk') + .2*has('nm')),
      cd: h.cd / (is('xathu') ? TV.xathu[T.xathu] : 1) / (1 + TV.troluc[T.troluc] + A('as')) / (u.haste > 0 ? 1.35 : 1) / (1 + .15*n('c') + (has('cc') ? .03*Math.min(15, u.wind||0)*has('cc') : 0) + (u.aura ? .15 : 0)), range: h.range + .8*has('ca'),
      hp: h.hp ? Math.round(h.hp * STARHP[u.star] * TV.dodon[T.dodon] * (1 + .2*n('d') + A('hp'))) : 0, ar: (h.ar||0) + 30*n('a') + 12*has('am')*(u.held||0), mr: (h.mr||0) + 30*n('m') + 12*has('am')*(u.held||0), regen: .04*has('dd') + .025*has('mm') + TV.thansu[T.thansu] + A('regen'), crit: (is('satthu') ? TV.satthu[T.satthu] : 0) + .12*n('n') + .3*has('nn'), block: h.hp ? h.block + RULES.block[u.star] + 2*has('ad') : 0,
      twice: is('cogioi') ? TV.cogioi[T.cogioi] + .25*has('kc') : .25*has('kc'),
      skill: (is('phapsu') ? TV.phapsu[T.phapsu] : 1) * (1 + .2*n('g') + .5*has('gg') + (u.grail ? .2 : 0) + A('ap')), mana: h.mana / TV.tuonglai[T.tuonglai] / (1 + .15*n('b') + A('mana')) };
  }

  // ---- trận đánh
  start() {
    if (this.phase !== 'prep' || this.offer || this.field.length > this.cap) return; this.stolen = 0;
    this.phase = 'fight'; this.hp0 = this.hp; this.time = 0; this.queue = []; this.dealt = {}; this.log = {}; this.logOf = this.def.r; this.got = []; let t = .5, n = 0;
    for (const [kk, c, gap] of this.def.g) { const k = this.foe(kk); for (let i = 0; i < c; i++) { this.queue.push({ k, at: t, lane: n++ % this.paths.length }); t += gap; } t += .8; }
    const l = this.def.l || 0, q = this.queue; for (let i = 0; i < l; i++) q[q.length - 1 - Math.floor(i*q.length/l)].loot = i < (this.def.it||0) ? 2 : 1;
    const el = Math.max(2, MODES[this.mode].elite - (Math.max(0, this.st-4)/2|0)); if (this.st > 1) q.forEach((x, i) => { if (i % el === el-1 && !FOES[x.k].boss && !x.loot) x.elite = 1; if (FOES[x.k].boss && this.def.t === 'boss') x.loot = 2; });
    const T = this.traits().lv; for (const u of this.units) { this.fresh(u); if (u.it.includes('gb')) u.mana = this.stats(u, T).mana; }
  }
  // Thống kê từng tướng: p/m/t sát thương vật lý, phép, chuẩn; hpLost, block chống chịu; heal, shield hồi phục
  note(u, key, n) { if (!(n > 0)) return; const l = this.log[u ? u.id : 0] ??= { k: u?.k, p: 0, m: 0, t: 0, lp: 0, lm: 0, block: 0, heal: 0, shield: 0 }; if (u) l.star = u.star; l[key] += n; }
  heal(u, n, src = u) { if (!(u.hp > 0)) return; const v = Math.min(n, u.max - u.hp); if (v > 0) { u.hp += v; this.note(src, 'heal', v); } }
  shield(u, n, src) { if (u.hp > 0 && n > u.sh) { this.note(src, 'shield', n - u.sh); u.sh = n; } }
  foe(k) { const v = k.split('|'); return v[(this.map.bs|0) % v.length]; }
  spawn(k, lane = 0, d = 0, elite = 0) {
    let e = FOES[k]; for (const q of this.def.mut || []) e = { ...e, ...MUTS[q].f(e) }; const M = MODES[this.mode], m = this.def.m || 1, hp = e.hp*m*M.hp*(elite ? ELITE.hp : 1), f = { k, e, hp, max: hp, elite, atk: e.atk*m*M.atk*FOEATK*(elite ? ELITE.atk : 1), sh: (e.shield||0)*hp, tank: null, acd: .5, lunge: 0, d, lane, face: 1, slow: 0, slowT: 0, stun: 0, dot: 0, dotT: 0, mark: 0, dash: 0, cast: 4, id: this.uid++, hit: 0 };
    this.pos(f); this.foes.push(f); return f;
  }
  hurt(f, n, type, src, big) {
    if (f.dead) return; const it = src?.it || [];
    const arm = type === 'phys' ? f.e.armor * (src && src.k === 'x9' ? .5 : 1) : type === 'magic' ? f.e.mr * (f.spark ? .5 : 1) : 0, pen = (it.includes('ka') ? .4 : 1) * (f.shred > 0 ? .6 : 1); this.crit = false;
    n = n * 100 / (100 + arm*pen) * (f.mark > 0 ? 1.25 : 1);
    if (type !== 'true') { if (src?.S?.crit && Math.random() < src.S.crit) { n *= it.includes('kn') ? 3 : 2; this.crit = true; } if (it.includes('kd') && (f.e.boss || f.elite)) n *= 1.4; if (it.includes('kb') && Math.random() < .25*it.filter(x => x === 'kb').length) n *= 2; }
    if (big && it.includes('gn') && Math.random() < .35) n *= 2;
    if (big && src) { if (it.includes('ga')) f.mark = Math.max(f.mark, 3); if (it.includes('gd')) { f.dot = Math.max(n*.4/3, f.dotT > 0 ? f.dot : 0); f.dotT = 3; f.dotU = src; } }
    const real = Math.min(n, f.hp + f.sh); this.note(src, { phys: 'p', magic: 'm', true: 't' }[type], real); if (src) this.dealt[src.id] = (this.dealt[src.id]||0) + real;
    const leech = it.length ? .12*it.filter(x => x === 'km').length + .08*it.filter(x => x === 'nm').length : 0; if (leech) { const a = src.hp > 0 ? src : this.tanks().sort((a, b) => a.hp/a.max - b.hp/b.max)[0]; if (a) this.heal(a, real*leech, src); }
    if (big) this.fx.push({ t: 'num', x: f.x, y: f.y, n: Math.round(n), type });
    if (f.sh > 0) { const a = Math.min(f.sh, n); f.sh -= a; n -= a; }
    f.hp -= n; f.hit = .1;
    if (f.hp <= 0 && f.k === 'xuong' && !f.rev) { f.rev = 1; f.hp = f.max*.5; f.stun = Math.max(f.stun, 1); this.fx.push({ t: 'hit', x: f.x, y: f.y, k: 'bongma' }); return; }
    if (f.hp <= 0) {
      if (f.k === 'slime') for (let i = 0; i < 2; i++) this.spawn('nhon', f.lane, Math.max(0, f.d - .15 - i*.3), f.elite);
      f.dead = 1; this.kills++; if (it.includes('bn') && src.S) src.mana += src.S.mana*.2; const boom = TV.ulinh[this.T.ulinh]; if (boom && !f.boomed) { this.fx.push({ t: 'soul', x: f.x, y: f.y }); for (const g of this.near(f.x, f.y, 1)) { this.hurt(g, f.max*boom*(f.e.boss ? .3 : 1), 'magic', null); } } this.fx.push({ t: 'die', x: f.x, y: f.y, k: f.k });
      if (f.e.boss) { this.gold += RULES.bossGold; this.fx.push({ t: 'gold', x: f.x, y: f.y, n: RULES.bossGold }); }
      if (f.loot) this.drop(f);
      if (this.fx1('loot')) { if (f.elite) { this.gold++; this.fx.push({ t: 'gold', x: f.x, y: f.y }); } if (f.e.boss) this.gain('item', Game.part(0)); }
      if (this.T.samac && this.kills % TV.samac[this.T.samac] === 0) { this.gold++; this.fx.push({ t: 'gold', x: f.x, y: f.y }); }
    }
  }
  near(x, y, r) { return this.foes.filter(f => !f.dead && (f.x-x)**2 + (f.y-y)**2 <= r*r).sort((a, b) => b.d/this.paths[b.lane].len - a.d/this.paths[a.lane].len); }
  tanks() { return this.field.filter(u => u.hp > 0); }
  harm(u, n, f) { // quái đánh tướng đỡ đòn
    if (!(u.hp > 0)) return; if (u.it.includes('an') && Math.random() < .25) return this.note(u, 'block', n); if (this.mad) n *= 1.05**(this.time - 90); const raw = n, S = u.S || this.stats(u, this.T), magic = f?.e.at === 'magic'; n *= 100 / (100 + (magic ? S.mr : S.ar)); if (u.hard > 0) n *= .25; if (f && u.it.includes('aa')) this.hurt(f, n*.6, 'true', u); u.hurt = .12; u.mana += .25;
    if (u.sh > 0) { const a = Math.min(u.sh, n); u.sh -= a; n -= a; }
    this.note(u, 'block', raw - n); this.note(u, magic ? 'lm' : 'lp', Math.min(n, u.hp));
    u.hp -= n; if (u.hp <= 0 && u.it.includes('db') && !u.rev) { u.rev = 1; u.hp = u.max*.5; this.note(u, 'heal', u.hp); this.fx.push({ t: 'ring', x: u.x, y: u.y, r: 1, c: '#ffe27a' }); }
    if (u.hp <= 0) { u.hp = 0; this.fx.push({ t: 'down', x: u.x, y: u.y, k: u.k }); }
  }
  hitBasic(u, f, s) {
    if (f.dead) return;
    const it = u.it; if (it.includes('cm')) f.shred = 3; if (it.includes('dn')) this.hurt(f, f.hp*(f.e.boss ? .006 : .03), 'true', u);
    if (u.k === 'rongcon' || it.includes('ne')) { f.dot = Math.max(s.dmg*.8/3, f.dotT > 0 ? f.dot : 0); f.dotT = 3; f.dotU = u; }
    this.hurt(f, s.dmg, HEROES[u.k].type, u);
    if (this.crit && it.includes('cn')) for (const g of this.near(f.x, f.y, 1.8).filter(g => g !== f).slice(0, 2)) { this.fx.push({ t: 'hit', x: g.x, y: g.y, k: u.k }); this.hurt(g, s.dmg*.6, HEROES[u.k].type, u); }
    if (u.it.includes('kg')) this.hurt(f, s.dmg*.3, 'magic', u);
    if (u.it.includes('cd')) for (const g of this.near(f.x, f.y, .9)) if (g !== f) this.hurt(g, s.dmg*.35, HEROES[u.k].type, u);
    if (u.k === 'bang') { f.slow = Math.max(f.slow, .25); f.slowT = Math.max(f.slowT, 1.2); }
    if (u.k === 'giong') for (const g of this.near(f.x, f.y, .8)) if (g !== f) this.hurt(g, s.dmg*.4, 'phys', u);
    if (this.T.trung && !f.e.boss && Math.random() < TV.trung[this.T.trung]) f.stun = Math.max(f.stun, .6);
  }
  cast(u, f, s, echo) {
    if (!echo && Math.random() < this.fx1('echo')) { this.cast(u, f, s, 1); if (f.dead && !(f = this.aimed(u, this.near(u.x, u.y, s.range)))) return; }
    const d = s.dmg * s.skill, { x, y } = u; u.act = .35;
    const fx = o => this.fx.push({ x, y, k: u.k, ...o });
    fx({ t: 'cast' });
    if (u.it.includes('bb')) for (const a of this.field) if (a !== u && Math.hypot(a.x-x, a.y-y) <= 2.5) a.mana += 2;
    if (this.up(u.k)) return this.cast2(u, f, d, s, fx);
    if (u.k === 'nothan') for (const g of this.near(x, y, s.range + .6).slice(0, 5)) this.shots.push({ k: 'nothan', x, y, f: g, u, dmg: d*2, big: 1 });
    if (u.k === 'hiepsi') { fx({ t: 'ring', r: s.range, c: '#ffe9a8' }); for (const g of this.near(x, y, s.range)) { this.hurt(g, d*1.8, 'phys', u, 1); g.stun = Math.max(g.stun, g.e.boss ? .5 : 1.2); } }
    if (u.k === 'tute') { fx({ t: 'sun', x: f.x, y: f.y }); for (const g of this.near(f.x, f.y, 1.3)) this.hurt(g, d*2.1, 'magic', u, 1); }
    if (u.k === 'bang') { fx({ t: 'ring', r: s.range, c: '#bff2ff', snow: 1 }); for (const g of this.near(x, y, s.range)) { this.hurt(g, d*1.8, 'magic', u, 1); g.slow = g.e.boss ? .3 : .5; g.slowT = 2.5; } }
    if (u.k === 'thosan') this.shots.push({ k: 'thosan', x, y, f, u, dmg: s.dmg, dot: d*4.5/3, big: 1 });
    if (u.k === 'tesla') {
      const hit = [f]; let c = f;
      while (hit.length < 6) { const n = this.near(c.x, c.y, 2).filter(g => !hit.includes(g)).sort((a, b) => Math.hypot(a.x-c.x, a.y-c.y) - Math.hypot(b.x-c.x, b.y-c.y))[0]; if (!n) break; hit.push(n); c = n; }
      fx({ t: 'zap', pts: [[x, y-.3], ...hit.map(g => [g.x, g.y])] }); for (const g of hit) this.hurt(g, d*1.9, 'magic', u, 1);
    }
    if (u.k === 'tuongda') { u.hard = 3; fx({ t: 'ring', r: .9, c: '#d9c08a' }); }
    if (u.k === 'thachsanh') { fx({ t: 'ring', r: s.range, c: '#fff' }); for (const g of this.near(x, y, s.range)) this.hurt(g, d*2.4, 'phys', u, 1); this.heal(u, s.hp*.2); }
    if (u.k === 'khien') for (const t of this.tanks()) { this.shield(t, s.hp*.25, u); fx({ t: 'ring', x: t.x, y: t.y, r: .8, c: '#7ff6ff' }); }
    if (u.k === 'nutuong') { fx({ t: 'ring', r: 2.5, c: '#ffcf4a' }); for (const g of this.near(x, y, s.range)) this.hurt(g, d*2, 'phys', u, 1); for (const a of this.field) if (Math.hypot(a.x-x, a.y-y) <= 2.5) a.haste = 4; }
    if (u.k === 'rongcon') { fx({ t: 'fire', x: f.x, y: f.y, r: 1.5 }); for (const g of this.near(f.x, f.y, 1.5)) this.hurt(g, d*2.6, 'magic', u, 1); }
    const area = (r, m, o, X = x, Y = y) => { for (const g of this.near(X, Y, r)) { this.hurt(g, d*m, HEROES[u.k].sk || HEROES[u.k].type, u, 1); o?.(g); } };
    const stun = t => g => { g.stun = Math.max(g.stun, g.e.boss ? t*.35 : t); };
    if (u.k === 'cuagiap') { this.fx.push({ t: 'slash', x: f.x, y: f.y, k: u.k }); this.hurt(f, d*2.6, 'phys', u, 1); stun(1.5)(f); }
    if (u.k === 'bongma') { const l = this.near(x, y, s.range).slice(0, 3); for (const g of l) { this.fx.push({ t: 'soul', x: g.x, y: g.y }); this.hurt(g, d*1.9, 'magic', u, 1); } }
    if (u.k === 'daotac') { const g = this.near(x, y, s.range).sort((a, b) => a.hp-b.hp)[0]; if (g) { this.fx.push({ t: 'slash', x: g.x, y: g.y, k: u.k }); this.hurt(g, d*3, 'true', u, 1); if (g.dead && this.stolen < 2) { this.stolen++; this.gold++; this.fx.push({ t: 'gold', x: g.x, y: g.y }); } } }
    if (u.k === 'tienca') { fx({ t: 'ring', r: 2.5, c: '#7fe0ff' }); for (const a of this.field) if (a !== u && Math.hypot(a.x-x, a.y-y) <= 2.5) { a.mana += 2; this.heal(a, a.max*.12, u); } this.hurt(f, d*1.5, 'magic', u, 1); }
    if (u.k === 'cuongthi') { fx({ t: 'ring', r: s.range, c: '#9dff9a' }); area(s.range, 2); this.heal(u, s.hp*.25); }
    if (u.k === 'ninja') for (const g of this.near(x, y, 3.2).slice(0, 6)) this.shots.push({ k: 'ninja', x, y, f: g, u, dmg: d*1.6, type: 'true', big: 1 });
    if (u.k === 'nguphu') { this.fx.push({ t: 'zap', c: 1, pts: [[x, y-.3], [f.x, f.y]] }); this.hurt(f, d*3.8, 'phys', u, 1); if (!f.dead && !this.mad) { f.d = Math.max(0, f.d - (f.e.boss ? .4 : 1.5)); f.tank = null; } }
    if (u.k === 'phuthuy') { fx({ t: 'ring', x: f.x, y: f.y, r: 1.4, c: '#c78cff' }); area(1.4, 2.2, g => { g.mark = Math.max(g.mark, 4); }, f.x, f.y); }
    if (u.k === 'kysi') { fx({ t: 'ring', r: 2.7, c: '#9dffb8' }); area(2.7, 3, g => this.fx.push({ t: 'slash', x: g.x, y: g.y, k: u.k })); }
    if (u.k === 'bocap') for (const g of [f, ...this.near(f.x, f.y, 1.6).filter(g => g !== f)].slice(0, 3)) { this.fx.push({ t: 'hit', x: g.x, y: g.y, k: 'thosan' }); g.dot = Math.max(d*7/3, g.dotT > 0 ? g.dot : 0); g.dotT = 3; g.dotU = u; g.mark = Math.max(g.mark, 3); }
    if (u.k === 'auco') { fx({ t: 'ring', r: 3, c: '#ffe9a8' }); for (const g of this.near(x, y, 4).slice(0, 5)) { this.fx.push({ t: 'sun', x: g.x, y: g.y }); this.hurt(g, d*2.2, 'magic', u, 1); } for (const a of this.field) { this.shield(a, a.max*.2, u); if (a !== u && Math.hypot(a.x-x, a.y-y) <= 3) a.mana++; } }
    if (u.k === 'thuytinh') { this.fx.push({ t: 'wave' }); for (const g of [...this.foes]) if (!g.dead) { this.hurt(g, d*2, 'magic', u, 1); g.slow = Math.max(g.slow, .4); g.slowT = Math.max(g.slowT, 2); if (!g.e.boss && !g.tank) g.d = Math.max(0, g.d - .5); } }
    if (u.k === 'tuthan') { fx({ t: 'ring', r: s.range, c: '#b48cff' }); area(s.range, 2.4, g => { if (!g.dead && !g.e.boss && !g.elite && g.hp < g.max*.15) this.hurt(g, g.hp + g.sh + 1, 'true', u); }); }
    if (u.k === 'ra') for (const t of this.near(x, y, 4.2).slice(0, 3)) { this.fx.push({ t: 'sun', x: t.x, y: t.y }); area(1.2, 2.6, null, t.x, t.y); }
    if (u.k === 'titan') { fx({ t: 'ring', r: s.range + .3, c: '#ff9fd2' }); area(s.range + .3, 3, stun(1.5)); }
    if (u.k === 'giong') { fx({ t: 'fire', r: s.range + .5 }); for (const g of this.near(x, y, s.range + .5)) this.hurt(g, d*2.6, 'magic', u, 1); }
    if (u.k === 'thomo') { fx({ t: 'fire', x: f.x, y: f.y, r: 1.2 }); area(1.2, 1.9, null, f.x, f.y); }
    if (u.k === 'thaylang') { const a = this.tanks().sort((a, b) => a.hp/a.max - b.hp/b.max)[0]; if (a) { fx({ t: 'heal', x: a.x, y: a.y }); this.heal(a, a.max*.16, u); } this.hurt(f, d*1.5, 'magic', u, 1); }
    if (u.k === 'ech') { const g = this.near(x, y, s.range).sort((a, b) => b.hp-a.hp)[0] || f; fx({ t: 'line', c: '#ff6f9c', to: [g.x, g.y] }); this.hurt(g, d*3.2, 'true', u, 1); }
    if (u.k === 'yta') { fx({ t: 'ring', r: 3, c: '#9dffb8' }); for (const a of this.tanks()) if (Math.hypot(a.x-x, a.y-y) <= 3) { fx({ t: 'heal', x: a.x, y: a.y }); this.heal(a, a.max*.14, u); this.shield(a, a.max*.08, u); } }
    if (u.k === 'cungxuong') for (const g of this.near(x, y, s.range + .4).slice(0, 3)) this.shots.push({ k: 'cungxuong', x, y, f: g, u, dmg: d*2.1, big: 1 });
    if (u.k === 'bastet') for (let i = 0; i < 3; i++) { this.fx.push({ t: 'slash', x: f.x + (i-1)*.2, y: f.y, k: u.k }); this.hurt(f, d*1.3, 'true', u, 1); }
    if (u.k === 'kimquy') { fx({ t: 'ring', r: 1.4, c: '#ffd86a' }); this.heal(u, s.hp*.18); for (const a of this.tanks()) { fx({ t: 'ring', x: a.x, y: a.y, r: .8, c: '#ffe9a8' }); this.shield(a, s.hp*.12, u); } }
    if (u.k === 'kiemsi') { fx({ t: 'ring', r: s.range, c: '#ff5a7a' }); area(s.range, 2.2, g => this.fx.push({ t: 'slash', x: g.x, y: g.y, k: u.k })); }
    if (u.k === 'thiensu') { fx({ t: 'sun', x: f.x, y: f.y }); area(1.4, 2.2, null, f.x, f.y); for (const a of this.tanks()) { fx({ t: 'heal', x: a.x, y: a.y }); this.heal(a, a.max*.2, u); } }
    if (u.k === 'camap') { this.fx.push({ t: 'slash', x: f.x, y: f.y, k: u.k }); this.hurt(f, d*4.8, 'phys', u, 1); if (f.dead) u.mana += s.mana*.5; }
    if (u.k === 'hientri') { const l = this.near(x, y, 4.5), n = g => l.filter(h => (h.x-g.x)**2 + (h.y-g.y)**2 <= 2.9).length, t = l.reduce((a, b) => n(b) > n(a) ? b : a, f), X = t.x, Y = t.y; fx({ t: 'sun', x: X, y: Y }); fx({ t: 'fire', x: X, y: Y, r: 1.7 }); area(1.7, 3.4, stun(1), X, Y); }
    if (u.k === 'laclong') {
      const a = Math.atan2(f.y-y, f.x-x), cx = Math.cos(a), cy = Math.sin(a); fx({ t: 'beam', a, c: '#4fc4ea' });
      for (const g of [...this.foes]) { const px = g.x-x, py = g.y-y; if (px*cx + py*cy > 0 && Math.abs(px*cy - py*cx) < .7) this.hurt(g, d*2.4, 'true', u, 1); }
    }
    if (u.k === 'x9') {
      const a = Math.atan2(f.y-y, f.x-x), cx = Math.cos(a), cy = Math.sin(a); fx({ t: 'beam', a });
      for (const g of this.foes) { const px = g.x-x, py = g.y-y; if (px*cx + py*cy > 0 && Math.abs(px*cy - py*cx) < .5) this.hurt(g, d*2.8, 'phys', u, 1); }
    }
  }
  cast2(u, f, d, s, fx) { // kỹ năng mới từ lõi tướng
    const { k, x, y } = u, sk = AUGS['h_' + k].sk, hit = (g, m) => this.hurt(g, d*m, sk, u, 1), ring = (r, c, X = x, Y = y) => fx({ t: 'ring', x: X, y: Y, r, c }), slash = g => fx({ t: 'slash', x: g.x, y: g.y });
    const all = (r, m, o, X = x, Y = y) => { for (const g of this.near(X, Y, r)) { hit(g, m); o?.(g); } };
    if (k === 'hiepsi') { ring(3, '#ffe9a8'); for (const a of this.tanks()) if (Math.hypot(a.x-x, a.y-y) <= 3) this.shield(a, s.hp*.35, u); all(s.range, 1.5); }
    if (k === 'nothan') for (let i = 0; i < 10; i++) this.shots.push({ k, x: x - i*.22, y: y + (i%3-1)*.12, f, u, dmg: d*1.3, type: sk, big: 1 });
    if (k === 'bongma') { ring(s.range, '#cfc4f8'); all(s.range, 1.6, g => { fx({ t: 'soul', x: g.x, y: g.y }); g.d = Math.max(0, g.d - (g.e.boss ? .25 : 1)); g.tank = null; }); }
    if (k === 'daotac') { slash(f); hit(f, 2.6); if (this.stolen < 4) { this.stolen++; this.gold++; fx({ t: 'gold', x: f.x, y: f.y }); } }
    if (k === 'cuagiap') { ring(s.range, '#ff8a5a'); this.heal(u, s.hp*.3); all(s.range, 2); }
    if (k === 'tesla') { ring(1.8, '#9dfcff', f.x, f.y); const l = this.near(f.x, f.y, 1.8); fx({ t: 'zap', pts: [[x, y-.3], ...l.slice(0, 8).map(g => [g.x, g.y])] }); for (const g of l) { hit(g, 2.6); g.stun = Math.max(g.stun, g.e.boss ? .3 : .8); } }
    if (k === 'nutuong') { slash(f); slash({ x: f.x+.2, y: f.y-.2 }); hit(f, 7.5); if (f.dead) { ring(3, '#ffcf4a'); for (const a of this.field) a.haste = 4; } }
    if (k === 'cuongthi') { ring(s.range, '#9dff9a'); all(s.range, 1.7); this.heal(u, s.hp*.4); }
    if (k === 'x9') { fx({ t: 'line', c: '#48f0ff', to: [f.x, f.y] }); fx({ t: 'fire', x: f.x, y: f.y, r: 1.6 }); all(1.6, 3.6, null, f.x, f.y); }
    if (k === 'thachsanh') { const a = Math.atan2(f.y-y, f.x-x), cx = Math.cos(a), cy = Math.sin(a); fx({ t: 'beam', a, c: '#f2c14e' }); for (const g of [...this.foes]) { const px = g.x-x, py = g.y-y; if (!g.dead && px*cx + py*cy > -.3 && Math.abs(px*cy - py*cx) < .6) hit(g, 3.8); } this.heal(u, s.hp*.15); }
    if (k === 'ninja') for (const g of this.foes.filter(g => !g.dead).sort((a, b) => b.hp-a.hp).slice(0, 3)) { fx({ t: 'line', c: '#48f0ff', to: [g.x, g.y] }); slash(g); hit(g, 3.3); }
    if (k === 'rongcon') { fx({ t: 'fire', r: 4 }); for (const g of [...this.foes]) if (!g.dead) { fx({ t: 'fire', x: g.x, y: g.y, r: .5 }); hit(g, 2.8); } }
    if (k === 'khien') { ring(2.5, '#7ff6ff'); for (const a of this.tanks()) this.shield(a, s.hp*.25, u); all(2.5, 4.2); }
    if (k === 'bocap') { ring(3, '#7de35a'); for (const g of this.near(x, y, 3)) { g.dot = Math.max(d*2, g.dotT > 0 ? g.dot : 0); g.dotT = 3; g.dotU = u; g.mark = Math.max(g.mark, 3); } }
    if (k === 'giong') { slash(f); fx({ t: 'fire', x: f.x, y: f.y, r: 1.2 }); all(1.2, 3, null, f.x, f.y); hit(f, 6); }
  }
  // Vô tận: trận quá 90 giây thì quái không còn bị khống chế và đánh càng lúc càng đau, để trận nào cũng có hồi kết
  get mad() { return this.endless && this.time > 90; }
  step(dt) {
    if (this.phase !== 'fight') return;
    this.time += dt; if (this.endless && this.time >= 90 && this.time - dt < 90) this.fx.push({ t: 'rage' }); this.T = this.traits().lv; for (const u of this.field) u.S = this.stats(u, this.T);
    const chill = this.fx1('slow'), mad = this.mad;
    if (this.T.thuy && Math.floor(this.time/5) !== Math.floor((this.time-dt)/5)) { const [sl, hp] = TV.thuy[this.T.thuy]; this.fx.push({ t: 'wave' }); for (const f of [...this.foes]) if (!f.dead) { f.slow = Math.max(f.slow, sl); f.slowT = Math.max(f.slowT, 1.5); this.hurt(f, f.max*hp*(f.e.boss ? .25 : 1), 'magic', null); } }
    if (Math.floor(this.time) !== Math.floor(this.time-dt)) for (const u of this.field) if (u.k === 'ra') for (const f of this.near(u.x, u.y, 3)) this.hurt(f, u.S.dmg*.25, 'magic', u);
    while (this.queue.length && this.queue[0].at <= this.time) { const q = this.queue.shift(), f = this.spawn(q.k, q.lane, 0, q.elite); f.loot = q.loot; if (f.e.boss) this.fx.push({ t: 'boss', k: f.k }); }
    for (const u of this.field) if (HEROES[u.k].hp) {
      const { hp: max, regen } = u.S; if (u.hp === null) u.hp = max; u.max = max; if (regen) this.heal(u, max*regen*dt);
      u.hard -= dt; u.hurt -= dt;
    }
    const drums = this.field.filter(u => u.it.includes('ab')); for (const u of this.field) u.aura = drums.some(a => Math.hypot(a.x-u.x, a.y-u.y) <= 2);
    const W = id => this.field.filter(u => u.it.includes(id)), grail = W('bm'), frost = W('dm'), spark = W('gm'), in2 = (l, a, r) => l.some(u => (u.x-a.x)**2 + (u.y-a.y)**2 <= r*r);
    for (const u of this.field) u.grail = in2(grail, u, 2);
    const tanks = this.tanks(), rage = 1 + Math.max(0, this.time - 70)/20; // đánh quá lâu thì quái nổi điên
    for (const t of tanks) t.held = this.foes.filter(f => f.tank === t && !f.dead && !f.e.boss).length;
    for (const f of [...this.foes]) {
      if (f.dead) continue;
      f.hit -= dt; f.shred -= dt; f.spark = spark.length && in2(spark, f, 2.5); f.frost = frost.length && in2(frost, f, 2); f.mark -= dt; f.slowT -= dt; if (f.slowT <= 0) f.slow = 0;
      if (f.dotT > 0) { f.dotT -= dt; this.hurt(f, f.dot*dt, 'true', f.dotU); if (f.dead) continue; }
      if (f.e.regen) f.hp = Math.min(f.max, f.hp + f.max*f.e.regen*dt);
      if (f.e.boss && (f.cast -= dt) <= 0) {
        f.cast = 5.5;
        if (f.k === 'hotinh') { f.dash = .9; this.fx.push({ t: 'ring', x: f.x, y: f.y, r: .9, c: '#ffd9e8' }); }
        else if (f.k === 'kraken') { this.fx.push({ t: 'ring', x: f.x, y: f.y, r: 2.6, c: '#3a2a5c' }); for (const u of this.field) if (Math.hypot(u.x-f.x, u.y-f.y) <= 2.6) { u.ink = 3.5; this.harm(u, f.atk, f); } }
        else if (f.k === 'anubis' || f.k === 'vuaxuong') { for (let i = 0; i < 3; i++) this.spawn(f.k === 'anubis' ? 'bohung' : 'xuong', f.lane, Math.max(0, f.d - .3 - i*.4)); this.fx.push({ t: 'ring', x: f.x, y: f.y, r: 1, c: '#ffce54' }); }
        else { const r = f.k === 'rong' ? 2.2 : 2.6; this.fx.push({ t: f.k === 'rong' ? 'fire' : 'ring', x: f.x, y: f.y, r, c: '#7ff6ff' }); for (const u of this.field) if (Math.hypot(u.x-f.x, u.y-f.y) <= r) { if (!u.it.includes('db')) u.stun = 1.6; this.harm(u, f.atk, f); } }
      }
      if (f.k === 'thay' && Math.floor(this.time*2) !== Math.floor((this.time-dt)*2)) for (const g of this.near(f.x, f.y, 1.6)) if (g !== f && !g.e.boss) g.hp = Math.min(g.max, g.hp + g.max*.02);
      f.dash -= dt; f.stun -= dt; if (mad) { f.stun = 0; f.slow = 0; }
      if (f.tank && !tanks.includes(f.tank)) f.tank = null;
      if (f.tank && f.tank.hp <= 0) f.tank = null;
      if (!f.tank && !f.e.fly) for (const t of tanks) {
        if (f.k === 'khach' && (!f.leapt || f.leapt === t)) { const q = this.paths[f.lane].cell[[t.x, t.y].join()]; if (q !== undefined && f.d >= q-.65 && f.d < q-.1) f.leapt = t; continue; }
        const td = this.paths[f.lane].cell[[t.x, t.y].join()];
        if (t.hp > 0 && td !== undefined && f.d >= td-.65 && f.d < td-.1 && (f.e.boss || t.held < t.S.block)) { f.tank = t; if (!f.e.boss) t.held++; break; }
      }
      f.lunge -= dt;
      if (f.tank) { if (f.stun <= 0 && (f.acd -= dt*(f.frost ? .7 : 1)) <= 0) { f.acd = 1; f.lunge = .15; this.harm(f.tank, f.atk*rage, f); } }
      else if (f.stun <= 0) f.d += f.e.spd * (1 - f.slow) * (1 - (mad ? 0 : chill)) * (f.dash > 0 ? 3.2 : 1) * dt;
      this.pos(f);
      if (f.d >= this.paths[f.lane].len - .35) { f.dead = 1; this.hp = Math.max(0, this.hp - f.e.leak*(f.elite ? 2 : 1)); this.fx.push({ t: 'leak', x: f.x, y: f.y, n: f.e.leak*(f.elite ? 2 : 1) }); }
    }
    for (const u of this.field) {
      if (HEROES[u.k].hp && !(u.hp > 0)) continue;
      u.haste -= dt; u.act -= dt; if (u.stun > 0) { u.stun -= dt; continue; }
      u.ink -= dt; u.cd -= dt*(u.ink > 0 ? .5 : 1); if (u.cd > 0) continue;
      const s = u.S, f = this.aimed(u, this.near(u.x, u.y, s.range)); if (!f) continue;
      u.cd = s.cd; u.face = f.x < u.x ? -1 : 1; u.act = .18; u.mana += u.it.includes('cb') ? 1.5 : 1; u.wind++;
      if (u.it.includes('cg') && ++u.beat % 3 === 0) { const l = [f, ...this.near(f.x, f.y, 1.8).filter(g => g !== f)].slice(0, 3); this.fx.push({ t: 'zap', pts: [[u.x, u.y-.3], ...l.map(g => [g.x, g.y])] }); for (const g of l) this.hurt(g, s.dmg*.8, 'magic', u); if (f.dead) continue; }
      if (u.mana >= s.mana) { u.mana = u.it.includes('gb') ? s.mana*.25 : 0; this.cast(u, f, s); continue; }
      for (let i = Math.random() < s.twice ? 2 : 1; i--;) {
        if (HEROES[u.k].range < 2) { this.fx.push({ t: 'slash', x: f.x, y: f.y, k: u.k }); this.hitBasic(u, f, s); }
        else this.shots.push({ k: u.k, x: u.x - i*.3, y: u.y, f, u, s });
      }
    }
    for (const p of this.shots) {
      const dx = p.f.x-p.x, dy = p.f.y-p.y, l = Math.hypot(dx, dy), v = (p.k === 'x9' ? 22 : 9)*dt; p.a = Math.atan2(dy, dx);
      if (l > v) { p.x += dx/l*v; p.y += dy/l*v; continue; }
      p.done = 1; if (p.f.dead) continue; this.fx.push({ t: 'hit', x: p.f.x, y: p.f.y, k: p.k });
      if (p.dot) { p.f.dot = Math.max(p.dot, p.f.dotT > 0 ? p.f.dot : 0); p.f.dotT = 3; p.f.dotU = p.u; p.f.mark = 3; }
      if (p.dmg) this.hurt(p.f, p.dmg, p.type || 'phys', p.u, 1); else this.hitBasic(p.u, p.f, p.s);
    }
    this.shots = this.shots.filter(p => !p.done); this.foes = this.foes.filter(f => !f.dead);
    if (this.hp <= 0) this.phase = 'lost';
    else if (!this.queue.length && !this.foes.length) this.endWave();
  }
  endWave() {
    this.shots = []; const old = this.st; if (this.def.t !== 'farm') this.streak = this.hp >= this.hp0 ? this.streak + 1 : 0; else if (this.hp < this.hp0) this.streak = 0; if (this.def.it > 1) this.gain('tool', 1); this.wave++;
    if (this.wave >= LAST && !this.endless) { this.phase = 'won'; return; }
    this.income = { base: RULES.income, interest: Math.min(this.maxInterest, this.gold/10|0), streak: this.streakGold };
    this.gold += this.income.base + this.income.interest + this.income.streak; this.addXp(2 + this.fx1('xp')); this.free += this.fx1('roll'); this.roll();
    if (this.st !== old) { this.stage(); this.setMap(); this.fx.push({ t: 'world' }); this.rehome(); }
    this.enter();
  }
  // Sang giới mới, đường đi đổi: tướng đứng trúng đường được dời sang ô trống gần nhất.
  rehome() {
    const taken = new Set(); for (const u of this.field) if (this.open(u.x, u.y, u.k)) taken.add([u.x, u.y].join());
    for (const u of this.field) if (!this.open(u.x, u.y, u.k)) {
      let best, bd = 99;
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const d = Math.hypot(x-u.x, y-u.y); if (d < bd && this.open(x, y, u.k) && !taken.has([x, y].join())) { bd = d; best = [x, y]; } }
      [u.x, u.y] = best; taken.add(best.join());
    }
  }
}
