// Đội hình: mua bán, ghép sao, trang bị, hệ và chỉ số của tướng.

class Team extends World {
  // Tướng đang đứng trên sân
  get field() {
    return this.units.filter(u => u.b < 0);
  }

  at(x, y) {
    return this.units.find(u => u.b < 0 && u.x === x && u.y === y);
  }

  // Số tướng được đặt trên sân
  get cap() {
    return this.lvl + this.augBonus('slot') + this.bag.filter(x => SLOT.includes(x)).length;
  }

  // Tổng mức cộng của mọi lõi đã chọn cho chỉ số k
  augBonus(k) {
    return this.augs.reduce((sum, id) => sum + (AUGS[id].fx?.[k] || 0), 0);
  }

  // Đã chọn lõi đổi kỹ năng của tướng k chưa
  up(k) {
    return this.augs.includes('h_' + k);
  }

  skillOf(k) {
    const h = HEROES[k];
    const a = this.up(k) && AUGS['h_' + k];
    return a ? { skill: a.skill, desc: a.d + '.', sk: a.sk, up: 1 } : h;
  }

  // ---- cửa hàng
  // Cấp dùng để tính tỉ lệ ra tướng
  get shopLvl() {
    return Math.min(RULES.maxLvl, this.lvl + this.augBonus('shop'));
  }

  // Bày 5 tướng mới, giá theo tỉ lệ của cấp hiện tại. Năm tướng cũ quay về bể trước khi bốc.
  roll() {
    const odds = ODDS[this.shopLvl];
    const sum = odds.reduce((a, b) => a + b);
    this.shop = [];
    for (let i = 0; i < 5; i++) {
      let r = Math.random() * sum;
      let cost = 1;
      for (; cost < 5 && r >= odds[cost - 1]; cost++) r -= odds[cost - 1];
      this.shop.push(this.fromPool(cost));
    }
  }

  // ---- bể tướng: mỗi tướng chỉ có một số bản, xem RULES.pool
  poolSize(k) {
    return RULES.pool[HEROES[k].cost];
  }

  // Số bản còn trong bể: trừ những bản trong đội, đang bày bán, ở phiên chợ và trong quả cầu chưa nhặt
  left(k) {
    const owned = this.units.reduce((sum, u) => sum + (u.k === k ? 3 ** (u.star - 1) : 0), 0);
    const shown = [...this.shop, ...(this.market || []).map(m => m.k), ...this.orbs.map(o => o.hero)];
    return Math.max(0, this.poolSize(k) - owned - shown.filter(x => x === k).length);
  }

  maxed(k) {
    return this.units.some(u => u.k === k && u.star > 2);
  }

  // Còn ra được không: hết bản trong bể hoặc đã có tướng này 3 sao thì không
  canAppear(k) {
    return !this.maxed(k) && this.left(k) > 0;
  }

  // Bốc một tướng theo giá, tướng còn nhiều bản thì dễ ra hơn
  fromPool(cost) {
    const all = Object.keys(HEROES).filter(k => this.canAppear(k));
    const same = all.filter(k => HEROES[k].cost === cost);
    return randomOf((same.length ? same : all).flatMap(k => Array(this.left(k)).fill(k)));
  }

  // Lượt miễn phí dùng trước, rồi tới vận may của lõi, cuối cùng mới trả vàng
  reroll() {
    if (this.free > 0) this.free--;
    else if (this.gold >= RULES.reroll && Math.random() < this.augBonus('luck')) this.lucky = true;
    else {
      if (this.gold < RULES.reroll) return false;
      this.gold -= RULES.reroll;
    }
    this.roll();
    if (this.augBonus('rollXp')) this.addXp(this.augBonus('rollXp'));
    return true;
  }

  // Trả về: ok, star (vừa ghép sao), none, gold (thiếu vàng), full (hết chỗ)
  buy(i) {
    const k = this.shop[i];
    if (!k) return 'none';
    if (this.gold < HEROES[k].cost) return 'gold';
    let b = this.freeBench();
    if (b < 0) {
      if (this.copies(k) < 2) return 'full';
      b = 99; // sẽ ghép sao ngay bên dưới
    }
    this.gold -= HEROES[k].cost;
    this.shop[i] = null;
    this.units.push(this.fresh({ id: this.uid++, k, star: 1, b, x: -1, y: -1 }));
    return this.merge() ? 'star' : 'ok';
  }

  copies(k, star = 1) {
    return this.units.filter(u => u.k === k && u.star === star).length;
  }

  price(u) {
    return HEROES[u.k].cost * 3 ** (u.star - 1);
  }

  sell(u) {
    this.bag.push(...u.it);
    this.gold += this.price(u);
    this.units = this.units.filter(v => v !== u);
  }

  freeBench() {
    for (let i = 0; i < RULES.bench; i++) if (!this.units.some(u => u.b === i)) return i;
    return -1;
  }

  // Đưa tướng về trạng thái đầu trận
  fresh(u) {
    u.it ??= [];
    return Object.assign(u, {
      S: null, // chỉ số đã tính của nhịp này
      hp: null,
      sh: 0, // lá chắn
      mana: 0,
      cd: 0.2, // chờ đòn kế tiếp
      act: 0, // đang vung đòn (để vẽ)
      wind: 0, // số đòn đã đánh, cho món đánh nhanh dần
      beat: 0,
      aura: 0,
      haste: 0,
      hard: 0,
      stun: 0,
      ink: 0,
      rev: 0, // đã hồi sinh chưa
    });
  }

  // Ba tướng cùng loại cùng sao ghép thành một, lặp tới khi hết bộ ba. Trả về true nếu có ghép.
  merge() {
    let merged = false;
    for (let trio; (trio = this.findTrio());) {
      const [keep, ...spent] = trio;
      this.units = this.units.filter(u => !spent.includes(u));
      const items = trio.flatMap(u => u.it).sort((a, b) => b.length - a.length);
      keep.it = [];
      for (const id of items) if (!this.wear(keep, id)) this.bag.push(id);
      keep.star++;
      this.fx.push({ t: 'star', u: keep });
      merged = true;
    }
    return merged;
  }

  // Bộ ba đầu tiên ghép được, con đang trên sân đứng đầu
  findTrio() {
    for (const u of this.units) {
      if (u.star > 2) continue;
      const same = this.units.filter(v => v.k === u.k && v.star === u.star);
      if (same.length > 2) return same.sort((a, b) => (a.b >= 0) - (b.b >= 0) || a.b - b.b).slice(0, 3);
    }
    return null;
  }

  // ---- cấp độ và chỗ đứng
  // Kinh nghiệm cần để lên cấp
  need(l = this.lvl) {
    return Math.max(1, RULES.xpNeed[l] - (this.enc === 'recap' ? 2 : 0));
  }

  buyXp() {
    if (this.gold < RULES.xpCost || this.lvl >= RULES.maxLvl) return false;
    this.gold -= RULES.xpCost;
    this.addXp(RULES.xpGain);
    return true;
  }

  addXp(n) {
    this.xp += n;
    while (this.lvl < RULES.maxLvl && this.xp >= this.need()) {
      this.xp -= this.need();
      this.lvl++;
      this.fx.push({ t: 'lvl' });
      if (this.augBonus('birthday')) this.reward([['up', this.lvl < 6 ? 1 : this.lvl < 8 ? 2 : 3]]);
    }
  }

  // Dời tướng tới hàng chờ {b} hoặc ô {x, y}. Trả về '' nếu được, hoặc lý do không được.
  move(u, to) {
    if (this.phase === 'fight' && u.b < 0) return 'Đang đánh, không dời được tướng trên bàn';
    const toBench = to.b !== undefined;
    if (!toBench && !this.open(to.x, to.y, u.k)) return this.whyClosed(u, to);
    const other = toBench ? this.units.find(v => v.b === to.b) : this.at(to.x, to.y);
    if (other === u) return '';
    if (other && this.phase === 'fight') return 'Ô này có tướng rồi';
    if (!toBench) {
      if (this.phase === 'market') return 'Đi chợ xong mới xếp tướng được';
      if (!other && u.b >= 0 && this.field.length >= this.cap)
        return `Chỉ đặt được ${this.cap} tướng. Mua kinh nghiệm để thêm chỗ`;
    }
    if (other) Object.assign(other, { b: u.b, x: u.x, y: u.y });
    Object.assign(u, toBench ? { b: to.b, x: -1, y: -1 } : { b: -1, x: to.x, y: to.y });
    return '';
  }

  whyClosed(u, { x, y }) {
    if (this.webs.some(c => c.join() === [x, y].join()))
      return 'Ô này bị tơ của Nhện Chúa khóa trong vòng này';
    if (HEROES[u.k].hp) return 'Tướng đỡ đòn phải đứng trên đường quái đi';
    if (this.road.has([x, y].join())) return 'Chỉ tướng đỡ đòn mới đứng trên đường được';
    return 'Không đặt tướng ở ô này được';
  }

  // Sang giới mới, đường đi đổi: tướng đứng trúng đường được dời sang ô trống gần nhất.
  rehome() {
    const taken = new Set();
    const ok = u => this.open(u.x, u.y, u.k);
    for (const u of this.field) if (ok(u)) taken.add([u.x, u.y].join());
    for (const u of this.field) {
      if (ok(u)) continue;
      const [x, y] = this.nearestOpen(u, taken);
      Object.assign(u, { x, y });
      taken.add([x, y].join());
    }
  }

  nearestOpen(u, taken) {
    let best;
    let bestDist = 99;
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        const d = Math.hypot(x - u.x, y - u.y);
        if (d < bestDist && this.open(x, y, u.k) && !taken.has([x, y].join())) {
          bestDist = d;
          best = [x, y];
        }
      }
    return best;
  }

  // ---- trang bị
  // Một mảnh ngẫu nhiên. gem: tỉ lệ ra ngọc, chỉ vòng thưởng và phiên chợ mới có
  static part(gem = 0) {
    return Math.random() < gem ? randomOf('re') : randomOf(BASIC);
  }

  static full() {
    return mix(Team.part(), Team.part());
  }

  // Đeo món `id` cho tướng; mảnh gặp mảnh thì ghép luôn. Trả về false nếu không đeo được.
  wear(u, id) {
    const sameTrait = x => EMB[x] && (HEROES[u.k].tr.includes(EMB[x]) || u.it.includes(x));
    if (SLOT.includes(id)) return false; // vương miện nằm trong túi mới có tác dụng
    if (sameTrait(id)) return false;
    const j = id.length === 1 ? u.it.findIndex(x => x.length === 1) : -1;
    if (j < 0) {
      if (u.it.length >= RULES.items) return false;
      u.it.push(id);
      return true;
    }
    const made = mix(u.it[j], id);
    if (SLOT.includes(made)) {
      u.it.splice(j, 1);
      this.bag.push(made);
      return true;
    }
    if (sameTrait(made)) return false;
    u.it[j] = made;
    this.free += this.augBonus('craft');
    return true;
  }

  // Lấy món thứ i trong túi đeo cho tướng
  equip(i, u) {
    if (!this.wear(u, this.bag[i])) return false;
    this.bag.splice(i, 1);
    return true;
  }

  // Ghép hai mảnh trong túi
  forge(i, j) {
    const [a, b] = [this.bag[i], this.bag[j]];
    if (i === j || a?.length !== 1 || b?.length !== 1) return false;
    this.bag[i] = mix(a, b);
    this.bag.splice(j, 1);
    this.free += this.augBonus('craft');
    return true;
  }

  // Máy sao chép: size 1 là nhỏ, 2 là lớn. Trả về '' nếu chép được, hoặc lý do không được.
  whyNoCopy(u, size) {
    const max = RULES.copyCost[size];
    if (!this.dups[size - 1]) return 'Hết máy sao chép loại này';
    if (HEROES[u.k].cost > max) return `Máy sao chép nhỏ chỉ chép được tướng từ 1 đến ${max} vàng`;
    if (this.maxed(u.k)) return `${HEROES[u.k].name} đã có 3 sao, không cần chép thêm`;
    if (this.freeBench() < 0 && this.copies(u.k) < 2) return 'Hàng chờ đã đầy, hãy bán bớt một tướng';
    return '';
  }

  // Thêm một bản 1 sao của tướng u vào hàng chờ, đủ ba thì ghép sao luôn
  copyHero(u, size) {
    const reason = this.whyNoCopy(u, size);
    if (reason) return reason;
    this.dups[size - 1]--;
    const b = this.freeBench();
    this.units.push(this.fresh({ id: this.uid++, k: u.k, star: 1, b: b < 0 ? 99 : b, x: -1, y: -1 }));
    this.merge();
    return '';
  }

  // Tháo hết đồ của tướng, tốn một lần tháo
  strip(u) {
    if (!this.tools || !u.it.length) return false;
    this.tools--;
    this.bag.push(...u.it);
    u.it = [];
    return true;
  }

  // ---- hệ và chỉ số
  // n: số tướng khác nhau mỗi hệ; lv: mốc đang đạt của mỗi hệ
  traits() {
    const byHero = {};
    for (const u of this.field) {
      const set = (byHero[u.k] ??= new Set(HEROES[u.k].tr));
      for (const x of u.it) if (EMB[x]) set.add(EMB[x]);
    }
    const n = {};
    for (const set of Object.values(byHero)) for (const t of set) n[t] = (n[t] || 0) + 1;
    const lv = {};
    for (const k in TRAITS) lv[k] = TRAITS[k].steps.filter(s => n[k] >= s).length;
    return { n, lv };
  }

  // Chỉ số cuối cùng = gốc × sao × hệ × lõi × trang bị. T: mốc các hệ
  stats(u, T = this.traits().lv) {
    const h = HEROES[u.k];
    const it = u.it || [];
    // is: có hệ này; aug: mức cộng từ lõi; piece: số mảnh cùng loại kể cả đã ghép; has: số món
    const is = t => h.tr.includes(t) || it.some(x => EMB[x] === t);
    const aug = k => this.augBonus(k);
    const pieces = it.join('');
    const piece = c => pieces.split(c).length - 1;
    const has = c => it.filter(x => x === c).length;
    const stars = aug('star') && Math.min(0.42, aug('star') * this.field.filter(v => v.star > 2).length);
    const guard = h.hp ? aug('guard') : 0;
    return {
      dmg:
        h.dmg *
        STAR[u.star] *
        TV.viet[T.viet] *
        (is('dausi') ? TV.dausi[T.dausi] : 1) *
        (1 +
          aug('dmg') +
          stars +
          (h.hp ? 0 : aug('back')) +
          (this.phase === 'fight' && this.time > 15 ? aug('late') : 0)) *
        (is('phudong') && this.phase === 'fight' ? 1 + Math.min(0.6, ((this.time / 4) | 0) * 0.06) : 1) *
        (1 + 0.15 * piece('k') + 0.35 * has('kk') + 0.2 * has('nm')),
      cd:
        h.cd /
        (is('xathu') ? TV.xathu[T.xathu] : 1) /
        (1 + TV.troluc[T.troluc] + aug('as')) /
        (u.haste > 0 ? 1.35 : 1) /
        (1 +
          0.15 * piece('c') +
          (has('cc') ? 0.03 * Math.min(15, u.wind || 0) * has('cc') : 0) +
          (u.aura ? 0.15 : 0)),
      range: h.range + 0.8 * has('ca'),
      hp: h.hp
        ? Math.round(h.hp * STARHP[u.star] * TV.dodon[T.dodon] * (1 + 0.2 * piece('d') + aug('hp')))
        : 0,
      ar: (h.ar || 0) + guard + 30 * piece('a') + 12 * has('am') * (u.held || 0),
      mr: (h.mr || 0) + guard + 30 * piece('m') + 12 * has('am') * (u.held || 0),
      regen: 0.04 * has('dd') + 0.025 * has('mm') + TV.thansu[T.thansu] + aug('regen'),
      crit: (is('satthu') ? TV.satthu[T.satthu] : 0) + 0.12 * piece('n') + 0.3 * has('nn'),
      block: h.hp ? h.block + RULES.block[u.star] + 2 * has('ad') : 0,
      twice: is('cogioi') ? TV.cogioi[T.cogioi] + 0.25 * has('kc') : 0.25 * has('kc'),
      skill:
        (is('phapsu') ? TV.phapsu[T.phapsu] : 1) *
        (1 + 0.2 * piece('g') + 0.5 * has('gg') + (u.grail ? 0.2 : 0) + aug('ap')),
      mana: h.mana / TV.tuonglai[T.tuonglai] / (1 + 0.15 * piece('b') + aug('mana')),
    };
  }
}
