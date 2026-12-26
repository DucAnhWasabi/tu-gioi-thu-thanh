// Một ván chơi: trạng thái, bản lưu, thưởng, kỳ ngộ, lõi nâng cấp, phiên chợ và chuyển vòng.
// Chuỗi lớp: World (bản đồ) → Team (đội hình) → Battle (trận đánh) → Game.
// Không đụng tới giao diện nên có thể chạy thử tự động, xem test/bot.js.

// Những gì được ghi vào bản lưu, ngoài danh sách tướng
const SAVED = [
  ...['mode', 'wave', 'hp', 'gold', 'lvl', 'xp', 'free', 'streak', 'uid', 'kills'],
  ...['enc', 'tiers', 'augs', 'offer', 'shop', 'market', 'bag', 'tools', 'maps', 'endless', 'eseed'],
];

const newGame = mode => ({
  mode,
  phase: 'prep', // prep | market | fight | won | lost
  wave: 0,
  hp: RULES.hp,
  gold: RULES.gold,
  lvl: RULES.lvl,
  xp: 0,
  streak: 0, // chuỗi vòng giữ thành không mất máu
  free: 0, // lượt đổi tướng miễn phí
  tools: RULES.tools, // số lần tháo trang bị
  bag: [], // trang bị chưa đeo
  units: [], // tướng, cả trên sân (b < 0) lẫn hàng chờ (b >= 0)
  shop: [],
  maps: World.pickMaps(),
  enc: null, // kỳ ngộ đầu ván
  tiers: null, // bậc của ba lần chọn lõi
  augs: [], // lõi đã chọn
  offer: null, // lõi đang mời chọn
  endless: false,
  eseed: 0, // hạt giống các vòng vô tận
  uid: 1,
  kills: 0,
  log: {}, // thống kê từng tướng trong vòng vừa đánh
  logOf: '',
  dealt: {},
});

class Game extends Battle {
  constructor(save, mode = 'thuong') {
    super();
    Object.assign(this, newGame(mode), save);
    this.tiers ??= Game.rollTiers();
    this.foes = [];
    this.shots = [];
    this.queue = [];
    this.fx = [];
    this.orbs = []; // quả cầu chưa nhặt ở vòng thưởng
    this.looting = 0; // số giây còn chờ nhặt quả cầu, 0 là không chờ
    this.time = 0;
    if (!save) this.roll();
    for (const u of this.units) {
      u.it ??= [];
      this.bag.push(...u.it.filter(x => SLOT.includes(x)));
      u.it = u.it.filter(x => !SLOT.includes(x));
    }
    this.got = [];
    // bản lưu cũ có thể đang mời lõi tướng dù đã có một lõi tướng
    if (this.hasCore && this.offer?.ids.some(a => AUGS[a].hero)) this.offer = null;
    if (!save) this.meet();
    this.setMap();
    if (save) this.rehome();
    this.enter();
  }

  static rollTiers() {
    let r = Math.random() * TIER_SEQ.reduce((sum, [, weight]) => sum + weight, 0);
    return TIER_SEQ.find(([, weight]) => (r -= weight) < 0)[0];
  }

  // ---- bản lưu
  // Đổi dạng bản lưu thì tăng v và thêm một bước vào upgrade().
  save() {
    const units = this.units.map(({ id, k, star, b, x, y, aim, it }) => ({ id, k, star, b, x, y, aim, it }));
    const state = Object.fromEntries(SAVED.map(key => [key, this[key]]));
    return structuredClone({ v: 4, ...state, units });
  }

  // Đưa bản lưu cũ lên dạng mới nhất, từng phiên bản một. Trả về null nếu không đọc được.
  static upgrade(s) {
    if (s?.v === 1)
      // 10 đợt: giữ nguyên đội hình và vàng, chuyển sang vòng tương ứng
      s = {
        ...s,
        v: 2,
        free: 0,
        wave: [0, 1, 2, 3, 4, 8, 11, 15, 17, 21][s.wave],
        units: s.units.map(u => ({ ...u, b: u.b < 0 ? 100 : u.b })),
      };
    if (s?.v === 2)
      // chưa có trang bị: tặng số mảnh tương đương những gì đáng lẽ đã nhặt
      s = {
        ...s,
        v: 3,
        mode: 'thuong',
        market: null,
        tools: RULES.tools,
        maps: World.pickMaps(),
        bag: Array.from({ length: (s.wave * 0.75) | 0 }, () => Team.part()),
      };
    if (s?.v === 3) s = { ...s, v: 4, enc: null, tiers: null, augs: [], offer: null, market: null };
    return s?.v === 4 ? s : null;
  }

  // Bản lưu để đi tiếp vào vô tận: thành hồi đầy máu, nhận thu nhập như mọi vòng
  endlessSave() {
    return {
      ...this.save(),
      endless: true,
      wave: LAST,
      hp: RULES.hp,
      hpWin: this.hp,
      market: null,
      offer: null,
      gold: this.gold + RULES.income + this.interest + this.streakGold,
    };
  }

  // ---- chuyển vòng
  // Vào vòng mới: hoặc chuẩn bị đánh, hoặc đi chợ.
  enter() {
    this.phase = this.def.t === 'market' ? 'market' : 'prep';
    this.ask();
    // b >= 100: tướng chưa có chỗ trong hàng chờ
    for (const u of this.units)
      if (u.b >= 100) {
        const b = this.freeBench();
        if (b < 0) this.sell(u);
        else u.b = b;
      }
    if (this.phase === 'market') this.market ||= this.openMarket();
  }

  endWave() {
    this.shots = [];
    const old = this.st;
    if (this.def.t !== 'farm') this.streak = this.hp >= this.hp0 ? this.streak + 1 : 0;
    else if (this.hp < this.hp0) this.streak = 0;
    if (this.def.it > 1) this.gain('tool', 1);
    this.wave++;
    if (this.wave >= LAST && !this.endless) {
      this.phase = 'won';
      return;
    }
    this.income = {
      base: RULES.income,
      interest: this.interest,
      streak: this.streakGold,
    };
    this.gold += this.income.base + this.income.interest + this.income.streak;
    this.addXp(2 + this.augBonus('xp'));
    this.free += this.augBonus('roll');
    this.roll();
    if (this.st !== old) {
      this.stage();
      this.setMap();
      this.fx.push({ t: 'world' });
      this.rehome();
    }
    this.enter();
  }

  get streakGold() {
    return STREAK[Math.min(this.streak, STREAK.length - 1)];
  }

  get maxInterest() {
    return RULES.interestMax + this.augBonus('interest');
  }

  get interest() {
    return Math.min(this.maxInterest, (this.gold / 10) | 0);
  }

  // ---- quà và phiên chợ
  // Chỉ lấy tướng còn trong bể; bể hết sạch loại đang tìm thì đành lấy ngoài bể
  randomHero(test) {
    const all = Object.keys(HEROES).filter(test);
    const inPool = all.filter(k => this.canAppear(k));
    return randomOf(inPool.length ? inPool : all);
  }

  // list: các cặp [loại, giá trị] khai trong ENCOUNTERS và AUGS
  reward(list = []) {
    for (const [t, v] of list) {
      const costsV = k => HEROES[k].cost === v;
      if (t === 'part') this.gain('item', Team.part(0));
      else if (t === 'full') this.gain('item', Team.full());
      else if (t === 'gem') this.gain('item', randomOf('re'));
      else if (t === 'emblem') this.gain('item', randomOf(EMBS));
      else if (t === 'crest') this.gainCrest();
      else if (t === 'heal') this.hp = Math.min(RULES.hp, this.hp + v);
      else if (t === 'cost') this.gain('hero', this.randomHero(costsV));
      else if (t === 'up') {
        const k = this.randomHero(h => costsV(h) && this.left(h) > 2);
        for (let i = 0; i < 3; i++) this.gain('hero', k);
      } else this.gain(t, v);
    }
  }

  // Ấn của hệ đang có nhiều tướng nhất, kèm một tướng hệ đó
  gainCrest() {
    const { n } = this.traits();
    const count = id => n[EMB[id]] || 0;
    const [crest] = EMBS.filter(id => !TRAITS[EMB[id]].solo).sort(
      (a, b) => count(b) - count(a) || Math.random() - 0.5,
    );
    this.gain('item', crest);
    this.gain(
      'hero',
      this.randomHero(k => HEROES[k].tr.includes(EMB[crest]) && HEROES[k].cost <= this.st + 1),
    );
  }

  // Nhận một món: hero, gold, xp, free (lượt đổi), item, tool. Hết chỗ thì tướng đổi thành vàng.
  gain(t, v) {
    if (t === 'hero') {
      const b = this.freeBench();
      if (b < 0 && this.copies(v) < 2) {
        t = 'gold';
        v = HEROES[v].cost;
      } else {
        this.units.push(this.fresh({ id: this.uid++, k: v, star: 1, b: b < 0 ? 99 : b, x: -1, y: -1 }));
        this.merge();
      }
    }
    if (t === 'gold') this.gold += v;
    if (t === 'xp') this.addXp(v);
    if (t === 'free') this.free += v;
    if (t === 'item') this.bag.push(v);
    if (t === 'tool') this.tools += v;
    this.got.push([t, v]);
    return [t, v];
  }

  // Quà rơi từ quái: loot 2 luôn ra trang bị, loot 1 ra ngẫu nhiên.
  // Vòng thưởng thì quà nằm trong quả cầu, người chơi phải nhặt; trùm thì vào túi luôn.
  drop(f) {
    const [t, v] = this.rollLoot(f);
    if (this.def.t !== 'farm') return this.take(t, v, f);
    const near = (at, max) => Math.max(0.3, Math.min(max - 1.3, at + Math.random() * 1.6 - 0.8));
    const [x, y] = [near(f.x, COLS), near(f.y, ROWS)];
    this.orbs.push({ t, v, hero: t === 'hero' ? v : null, x, y, fromX: f.x, fromY: f.y, age: 0 });
  }

  take(t, v, { x, y }) {
    const [g, got] = this.gain(t, v);
    this.fx.push({ t: 'loot', x, y, g, v: got });
  }

  // Nhặt một quả cầu. Trả về false nếu là tướng mà hàng chờ đã đầy; force thì đổi tướng đó ra vàng.
  collect(orb, force) {
    if (!force && orb.hero && this.freeBench() < 0 && this.copies(orb.hero) < 2) return false;
    this.orbs = this.orbs.filter(o => o !== orb);
    this.take(orb.t, orb.v, orb);
    return true;
  }

  collectAll() {
    for (const orb of this.orbs) this.collect(orb, true);
  }

  rollLoot(f) {
    const st = Math.min(4, this.st);
    const q = Math.random();
    if (f.loot > 1) return ['item', Team.part(f.e.boss ? 0.25 : 0.1)];
    if (q < 0.1) return ['item', Team.part()];
    if (q < 0.58) return ['gold', 1 + st + ((Math.random() * 2) | 0)];
    const max = st < 2 ? 1 + (Math.random() < 0.4) : st + 1;
    return ['hero', this.randomHero(k => HEROES[k].cost <= max && HEROES[k].cost >= st - 1)];
  }

  // Phiên chợ: 8 tướng giá khác nhau, mỗi tướng kèm quà; tướng rẻ thì quà nhiều hơn. Chỉ được chọn một.
  openMarket() {
    const st = Math.min(4, this.st);
    const costs = { 2: [1, 1, 2, 2, 2, 3, 3, 3], 3: [1, 2, 2, 3, 3, 3, 4, 4], 4: [2, 3, 3, 4, 4, 4, 5, 5] }[
      st
    ];
    const deck = Object.keys(HEROES)
      .filter(k => this.canAppear(k))
      .sort(() => Math.random() - 0.5);
    const draw = cost => {
      const i = Math.max(
        0,
        deck.findIndex(k => HEROES[k].cost === cost),
      );
      return deck.splice(i, 1)[0];
    };
    const extra = cost => {
      if (cost > st) return [];
      if (cost === st) return [['gold', 1]];
      const gifts = [
        ['gold', 2 + st],
        ['free', 2],
        ['xp', 3 + st],
      ];
      return [randomOf(gifts)];
    };
    return costs
      .map(draw)
      .sort(() => Math.random() - 0.5)
      .map((k, i) => ({
        k,
        gift: [['item', i < 1 ? randomOf('re') : Team.part()], ...extra(HEROES[k].cost)],
      }));
  }

  // Chọn tướng thứ i trong phiên chợ
  pick(i) {
    const m = this.market?.[i];
    if (!m) return false;
    if (this.freeBench() < 0 && this.copies(m.k) < 2) return false;
    this.gain('hero', m.k);
    for (const x of m.gift) this.gain(...x);
    this.market = null;
    this.wave++;
    this.enter();
    return true;
  }

  // ---- kỳ ngộ
  meet() {
    this.enc = randomOf(Object.keys(ENCOUNTERS));
    const { tiers, now } = ENCOUNTERS[this.enc];
    if (tiers) this.tiers = this.tiers.map((t, i) => tiers[i] || t);
    this.reward(now);
    this.stage();
  }

  // Quà đầu mỗi giai đoạn
  stage() {
    if (this.enc === 'phucap') this.gain('gold', 5 + ((Math.random() * 6) | 0));
    if (this.enc === 'vedoi') this.gain('free', 5);
  }

  // ---- lõi nâng cấp
  // Tới 2-2, 3-2, 4-2 (và x-2 ở vô tận) thì mời chọn một trong ba lõi.
  ask() {
    const due =
      AUG_ROUNDS.filter(r => ROUNDS.findIndex(x => x.r === r) <= this.wave).length +
      (this.endless ? Math.max(0, Math.floor((this.wave - LAST - 1) / 7) + 1) : 0);
    if (this.offer || this.augs.length >= due) return;
    const t = this.tiers[this.augs.length] || 2 + ((Math.random() * 2) | 0);
    let ids = [];
    for (let i = 0; i < 3; i++) ids.push(this.deal(t, ids));
    if (Math.random() < 0.75) {
      const i = (Math.random() * 3) | 0;
      ids[i] = this.dealHero(t) || ids[i];
    }
    ids = ids
      .map(a => a || Object.keys(AUGS).find(b => !AUGS[b].hero && !this.augs.includes(b) && !ids.includes(b)))
      .filter((a, i, l) => a && l.indexOf(a) === i);
    if (!ids.length) return;
    const n = this.enc === 'trinhsat' ? 2 : 1;
    this.offer = { t, ids, seen: [...ids], left: [n, n, n] };
  }

  // Một lõi ngẫu nhiên bậc t, tránh những lõi trong `not`
  deal(t, not = []) {
    const ok = Object.keys(AUGS).filter(
      a =>
        AUGS[a].t === t &&
        !AUGS[a].hero &&
        !this.augs.includes(a) &&
        !not.includes(a) &&
        !(AUGS[a].now?.[0][0] === 'heal' && this.hp > RULES.hp - 4) &&
        !(AUGS[a].eco && not.filter(b => AUGS[b]?.eco).length > 1),
    );
    return randomOf(ok);
  }

  // Đã chọn một lõi tướng nào chưa
  get hasCore() {
    return this.augs.some(a => AUGS[a].hero);
  }

  // Lõi đổi kỹ năng tướng, ưu tiên tướng đang có. Mỗi ván chỉ chọn được một, chọn rồi thì không ra nữa.
  dealHero(t, not = []) {
    if (this.hasCore) return undefined;
    const ok = Object.keys(AUGS).filter(
      a => AUGS[a].t === t && AUGS[a].hero && !this.augs.includes(a) && !not.includes(a),
    );
    const mine = ok.filter(a => this.units.some(u => u.k === AUGS[a].hero));
    return randomOf(mine.length ? mine : ok);
  }

  // Đổi lõi thứ i, mỗi ô có số lần đổi giới hạn
  redeal(i) {
    const o = this.offer;
    if (!o?.left[i]) return false;
    o.left[i]--;
    const seen = [...o.seen];
    o.ids[i] = (AUGS[o.ids[i]].hero && this.dealHero(o.t, seen)) || this.deal(o.t, seen) || o.ids[i];
    o.seen.push(o.ids[i]);
    return true;
  }

  choose(i) {
    const id = this.offer?.ids[i];
    if (!id) return false;
    this.offer = null;
    this.augs.push(id);
    this.reward(AUGS[id].now);
    if (AUGS[id].fx?.roll) this.free += AUGS[id].fx.roll;
    this.ask();
    return true;
  }
}
