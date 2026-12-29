// Trận đánh: quái ra sân, tướng bắn, đạn bay, tính sát thương. step(dt) chạy một nhịp.
// Mọi thứ cần vẽ được đẩy vào this.fx, giao diện đọc ra và tự vẽ (xem ui/effects.js).

const RAGE_AT = 90; // vô tận: sau ngần này giây quái nổi điên
const LOG_KEY = { phys: 'p', magic: 'm', true: 't' };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const anyWithin = (list, a, r) => list.some(b => (b.x - a.x) ** 2 + (b.y - a.y) ** 2 <= r * r);

class Battle extends Team {
  // ---- bắt đầu trận
  start() {
    if (this.phase !== 'prep' || this.offer || this.doors || this.field.length > this.cap) return;
    this.stolen = 0;
    this.phase = 'fight';
    this.hp0 = this.hp;
    this.time = 0;
    this.dealt = {};
    this.log = {};
    this.logOf = this.def.r;
    this.orbs = [];
    this.looting = 0;
    this.got = [];
    this.queue = this.buildQueue();
    const levels = this.traits().lv;
    for (const u of this.units) {
      this.fresh(u);
      if (u.it.includes('gb')) u.mana = this.stats(u, levels).mana;
    }
  }

  // Xếp hàng quái của vòng: ra lúc nào, đường nào, con nào mang quà, con nào tinh nhuệ.
  buildQueue() {
    const queue = [];
    let at = 0.5;
    for (const [names, count, gap] of this.def.g) {
      const k = this.foe(names);
      for (let i = 0; i < count; i++) {
        queue.push({ k, at, lane: queue.length % this.paths.length });
        at += gap;
      }
      at += 0.8;
    }
    const more = this.augBonus('orbs') + (this.enc === 'lehoi' ? 2 : 0);
    const gifts = this.def.l ? this.def.l + more : 0;
    for (; queue.length < gifts; at += 0.9)
      queue.push({ k: 'ruong', at, lane: queue.length % this.paths.length });
    for (let i = 0; i < gifts; i++)
      queue[queue.length - 1 - Math.floor((i * queue.length) / gifts)].loot = i < (this.def.it || 0) ? 2 : 1;
    if (this.st > 1) {
      const often = this.def.mut?.includes('tinh') ? 1.5 : 1;
      const base = MODES[this.mode].elite - ((Math.max(0, this.st - 4) / 2) | 0);
      const every = Math.max(2, Math.round(base / often));
      queue.forEach((q, i) => {
        const boss = FOES[q.k].boss;
        if (i % every === every - 1 && !boss && !q.loot) q.elite = 1;
      });
    }
    return queue;
  }

  // 'a|b': mỗi bối cảnh chọn một trong hai loại quái
  foe(names) {
    const list = names.split('|');
    return list[(this.map.bs | 0) % list.length];
  }

  spawn(k, lane = 0, d = 0, elite = 0) {
    let e = FOES[k];
    const farm = this.def.t === 'farm' ? RULES.farm : null;
    if (farm) e = { ...e, spd: e.spd * farm.spd };
    for (const q of this.def.mut || []) e = { ...e, ...MUTS[q].f(e) };
    const mode = MODES[this.mode];
    const might = this.def.m || 1;
    const road = LAYOUTS[this.map.ly].hp || 1;
    const hp = e.hp * might * mode.hp * road * (elite ? ELITE.hp : 1) * (farm ? farm.hp : 1);
    const f = {
      k,
      e,
      hp,
      max: hp,
      elite,
      atk: e.atk * might * mode.atk * FOEATK * (elite ? ELITE.atk : 1),
      sh: (e.shield || 0) * hp,
      tank: null,
      acd: 0.5,
      lunge: 0,
      d,
      lane,
      face: 1,
      slow: 0,
      slowT: 0,
      stun: 0,
      dot: 0,
      dotT: 0,
      mark: 0,
      dash: 0,
      cast: 4,
      id: this.uid++,
      hit: 0,
    };
    if (k === 'ocphale') f.shell = 'phys';
    this.pos(f);
    this.foes.push(f);
    return f;
  }

  // ---- tìm người trên sân
  // Quái trong bán kính r, con gần thành nhất đứng đầu.
  near(x, y, r) {
    return this.foes
      .filter(f => !f.dead && (f.x - x) ** 2 + (f.y - y) ** 2 <= r * r)
      .sort((a, b) => b.d / this.paths[b.lane].len - a.d / this.paths[a.lane].len);
  }

  tanks() {
    return this.field.filter(u => u.hp > 0);
  }

  // Chọn mục tiêu theo cài đặt của tướng, trong danh sách đã xếp theo gần thành nhất.
  aimed(u, list) {
    if (list.length < 2 || !u.aim || u.aim === 'first') return list[0];
    if (u.aim === 'last') return list[list.length - 1];
    return list.reduce((a, b) =>
      (u.aim === 'strong' ? b.hp + b.sh > a.hp + a.sh : b.hp + b.sh < a.hp + a.sh) ? b : a,
    );
  }

  // Vô tận: trận quá 90 giây thì quái không còn bị khống chế và đánh càng lúc càng đau, để trận nào cũng có hồi kết.
  get mad() {
    return this.endless && this.time > RAGE_AT;
  }

  // Nhịp này có vừa bước qua một mốc `period` giây không?
  ticked(period, dt) {
    return Math.floor(this.time / period) !== Math.floor((this.time - dt) / period);
  }

  // ---- thống kê, hồi máu, lá chắn
  // p/m/t: sát thương vật lý, phép, chuẩn; lp/lm: máu mất; block: chặn được; heal, shield: hồi phục
  note(u, key, n) {
    if (!(n > 0)) return;
    const row = (this.log[u ? u.id : 0] ??= {
      k: u?.k,
      p: 0,
      m: 0,
      t: 0,
      lp: 0,
      lm: 0,
      block: 0,
      heal: 0,
      shield: 0,
    });
    if (u) row.star = u.star;
    row[key] += n;
  }

  heal(u, n, src = u) {
    if (!(u.hp > 0)) return;
    const v = Math.min(n, u.max - u.hp);
    if (v > 0) {
      u.hp += v;
      this.note(src, 'heal', v);
    }
  }

  shield(u, n, src) {
    if (u.hp > 0 && n > u.sh) {
      this.note(src, 'shield', n - u.sh);
      u.sh = n;
    }
  }

  // ---- đánh vào quái
  // Đốt hoặc độc: sát thương chuẩn mỗi giây trong 3 giây, chỉ giữ mức mạnh nhất.
  addDot(f, perSecond, src) {
    f.dot = Math.max(perSecond, f.dotT > 0 ? f.dot : 0);
    f.dotT = 3;
    f.dotU = src;
  }

  // type: phys | magic | true. src: tướng gây ra (null nếu do hệ). big: đòn từ kỹ năng.
  hurt(f, base, type, src, big) {
    if (f.dead) return;
    const items = src?.it || [];
    let n = this.rollDamage(f, base, type, src, big);
    if (big && items.includes('ga')) f.mark = Math.max(f.mark, 3);
    if (big && items.includes('gd')) this.addDot(f, (n * 0.4) / 3, src);

    const real = Math.min(n, f.hp + f.sh);
    this.note(src, LOG_KEY[type], real);
    if (src) this.dealt[src.id] = (this.dealt[src.id] || 0) + real;
    this.lifesteal(src, items, real);
    if (big) this.fx.push({ t: 'num', x: f.x, y: f.y, n: Math.round(n), type });

    if (f.sh > 0) {
      const absorbed = Math.min(f.sh, n);
      f.sh -= absorbed;
      n -= absorbed;
    }
    f.hp -= n;
    f.hit = 0.1;
    if (f.k === 'nhonchua') this.splatter(f);
    if (f.hp > 0) return;
    if (f.k === 'phuong' && !f.rev) return this.layEgg(f);
    if (f.k === 'xuong' && !f.rev) {
      // bộ xương sống lại một lần
      f.rev = 1;
      f.hp = f.max * 0.5;
      f.stun = Math.max(f.stun, 1);
      this.fx.push({ t: 'hit', x: f.x, y: f.y, k: 'bongma' });
      return;
    }
    this.onKill(f, src, items);
  }

  // Nhờn Chúa: qua mỗi mốc 3/4, 1/2, 1/4 máu thì văng ra 3 Chất Nhờn
  splatter(f) {
    f.lost ??= 0;
    while (f.lost < 3 && f.hp < f.max * (0.75 - f.lost * 0.25)) {
      f.lost++;
      for (let i = 0; i < 3; i++) this.spawn('slime', f.lane, Math.max(0, f.d - 0.4 + i * 0.4));
      this.fx.push({ t: 'ring', x: f.x, y: f.y, r: 1.2, c: '#5fcf5a' });
    }
  }

  // Phượng Hoàng gục lần đầu thì hóa trứng, xem hatch()
  layEgg(f) {
    f.dead = 1;
    const egg = this.spawn('trunglua', f.lane, f.d);
    egg.life = 6;
    this.fx.push({ t: 'egg', x: f.x, y: f.y });
  }

  // Trứng không vỡ kịp thì Phượng Hoàng sống lại với nửa máu
  hatch(egg) {
    const f = this.spawn('phuong', egg.lane, egg.d);
    f.rev = 1;
    f.hp = f.max / 2;
    this.fx.push({ t: 'fire', x: f.x, y: f.y, r: 1.6 });
  }

  // Trừ giáp hoặc kháng phép, rồi nhân chí mạng và trang bị.
  rollDamage(f, base, type, src, big) {
    const items = src?.it || [];
    let armor = 0;
    if (type === 'phys') armor = f.e.armor * (src?.k === 'x9' ? 0.5 : 1);
    if (type === 'magic') armor = f.e.mr * (f.spark ? 0.5 : 1);
    const pierce = (items.includes('ka') ? 0.4 : 1) * (f.shred > 0 ? 0.6 : 1);
    let n = ((base * 100) / (100 + armor * pierce)) * (f.mark > 0 ? 1.25 : 1);
    if (f.shell === type) n *= 0.25;
    this.crit = false;
    if (type !== 'true') {
      if (src?.S?.crit && Math.random() < src.S.crit) {
        n *= items.includes('kn') ? 3 : 2;
        this.crit = true;
      }
      if (items.includes('kd') && (f.e.boss || f.elite)) n *= 1.4;
      if (items.includes('kb') && Math.random() < 0.25 * items.filter(x => x === 'kb').length) n *= 2;
    }
    if (big && items.includes('gn') && Math.random() < 0.35) n *= 2;
    return n;
  }

  // Hút máu; tướng bắn xa không có máu thì hồi cho tướng đỡ đòn yếu nhất.
  lifesteal(src, items, real) {
    const vamp = src ? this.augBonus('vamp') : 0;
    if (!items.length && !vamp) return;
    const rate =
      vamp + 0.12 * items.filter(x => x === 'km').length + 0.08 * items.filter(x => x === 'nm').length;
    if (!rate) return;
    const to = src.hp > 0 ? src : this.tanks().sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    if (to) this.heal(to, real * rate, src);
  }

  onKill(f, src, items) {
    if (f.k === 'slime')
      for (let i = 0; i < 2; i++) this.spawn('nhon', f.lane, Math.max(0, f.d - 0.15 - i * 0.3), f.elite);
    f.dead = 1;
    this.kills++;
    if (items.includes('bn') && src.S) src.mana += src.S.mana * 0.2;
    if (src?.S) src.mana += src.S.mana * this.augBonus('killMana');

    const boom = TV.ulinh[this.T.ulinh];
    if (boom) {
      this.fx.push({ t: 'soul', x: f.x, y: f.y });
      for (const g of this.near(f.x, f.y, 1))
        this.hurt(g, f.max * boom * (f.e.boss ? 0.3 : 1), 'magic', null);
    }
    this.fx.push({ t: 'die', x: f.x, y: f.y, k: f.k });

    if (f.e.boss || f.k === 'trunglua') this.bounty(f, RULES.bossGold);
    if (f.loot) this.drop(f);
    if (this.augBonus('loot')) {
      if (f.elite) this.bounty(f);
      if (f.e.boss) this.bounty(f, 6);
    }
    if (this.T.samac && this.kills % TV.samac[this.T.samac] === 0) this.bounty(f);
  }

  // Vàng rơi tại chỗ quái chết
  bounty(f, n) {
    this.gold += n || 1;
    this.fx.push({ t: 'gold', x: f.x, y: f.y, ...(n && { n }) });
  }

  // ---- quái đánh tướng đỡ đòn
  harm(u, n, f) {
    if (!(u.hp > 0)) return;
    if (u.it.includes('an') && Math.random() < 0.25) {
      this.note(u, 'block', n);
      return;
    }
    if (this.mad) n *= 1.05 ** (this.time - RAGE_AT);
    const raw = n;
    const stats = u.S || this.stats(u, this.T);
    const magic = f?.e.at === 'magic';
    n *= 100 / (100 + (magic ? stats.mr : stats.ar));
    if (u.hard > 0) n *= 0.25;
    if (f && u.it.includes('aa')) this.hurt(f, n * 0.6, 'true', u);
    u.hurt = 0.12;
    u.mana += 0.25;
    if (u.sh > 0) {
      const absorbed = Math.min(u.sh, n);
      u.sh -= absorbed;
      n -= absorbed;
    }
    this.note(u, 'block', raw - n);
    this.note(u, magic ? 'lm' : 'lp', Math.min(n, u.hp));
    u.hp -= n;
    if (u.hp <= 0 && u.it.includes('db') && !u.rev) {
      u.rev = 1;
      u.hp = u.max * 0.5;
      this.note(u, 'heal', u.hp);
      this.fx.push({ t: 'ring', x: u.x, y: u.y, r: 1, c: '#ffe27a' });
    }
    if (u.hp <= 0) {
      u.hp = 0;
      this.fx.push({ t: 'down', x: u.x, y: u.y, k: u.k });
    }
  }

  // ---- tướng ra đòn
  // Đòn đánh thường trúng quái, kèm hiệu ứng của trang bị, tướng và hệ.
  hitBasic(u, f, s) {
    if (f.dead) return;
    const has = id => u.it.includes(id);
    const { type } = HEROES[u.k];
    const others = r => this.near(f.x, f.y, r).filter(g => g !== f);
    if (has('cm')) f.shred = 3;
    if (has('dn')) this.hurt(f, f.hp * (f.e.boss ? 0.006 : 0.03), 'true', u);
    if (u.k === 'rongcon' || has('ne')) this.addDot(f, (s.dmg * 0.8) / 3, u);
    this.hurt(f, s.dmg, type, u);
    if (this.crit && has('cn'))
      for (const g of others(1.8).slice(0, 2)) {
        this.fx.push({ t: 'hit', x: g.x, y: g.y, k: u.k });
        this.hurt(g, s.dmg * 0.6, type, u);
      }
    if (has('kg')) this.hurt(f, s.dmg * 0.3, 'magic', u);
    if (has('cd')) for (const g of others(0.9)) this.hurt(g, s.dmg * 0.35, type, u);
    if (u.k === 'bang') {
      f.slow = Math.max(f.slow, 0.25);
      f.slowT = Math.max(f.slowT, 1.2);
    }
    if (u.k === 'giong') for (const g of others(0.8)) this.hurt(g, s.dmg * 0.4, 'phys', u);
    if (this.T.trung && !f.e.boss && Math.random() < TV.trung[this.T.trung]) f.stun = Math.max(f.stun, 0.6);
  }

  // Tung kỹ năng: chuẩn bị các hàm dùng chung rồi gọi SKILLS[id] hoặc CORE_SKILLS[id] (sim/skills.js).
  cast(hero, target, stats, isEcho) {
    if (!isEcho && Math.random() < this.augBonus('echo')) {
      this.cast(hero, target, stats, true);
      if (target.dead) target = this.aimed(hero, this.near(hero.x, hero.y, stats.range));
      if (!target) return;
    }
    const { x, y } = hero;
    const power = stats.dmg * stats.skill;
    const upgraded = this.up(hero.k);
    const skill = upgraded ? AUGS['h_' + hero.k] : HEROES[hero.k];
    const type = skill.sk || skill.type;
    const fx = o => this.fx.push({ x, y, k: hero.k, ...o });
    const hit = (foe, times) => this.hurt(foe, power * times, type, hero, 1);
    const area = (r, times, also, cx = x, cy = y) => {
      for (const foe of this.near(cx, cy, r)) {
        hit(foe, times);
        also?.(foe);
      }
    };
    const stun = seconds => foe => {
      foe.stun = Math.max(foe.stun, foe.e.boss ? seconds * 0.35 : seconds);
    };
    const ring = (r, c, cx = x, cy = y) => fx({ t: 'ring', x: cx, y: cy, r, c });
    const slash = foe => fx({ t: 'slash', x: foe.x, y: foe.y });

    hero.act = 0.35;
    fx({ t: 'cast' });
    if (hero.it.includes('bb'))
      for (const ally of this.field) if (ally !== hero && dist(ally, hero) <= 2.5) ally.mana += 2;
    const run = (upgraded ? CORE_SKILLS : SKILLS)[hero.k];
    run({ game: this, hero, target, power, stats, x, y, type, fx, hit, area, stun, ring, slash });
  }

  // ---- một nhịp của trận
  step(dt) {
    if (this.phase !== 'fight') return;
    for (const orb of this.orbs) orb.age += dt;
    if (this.looting) return this.waitLoot(dt);
    this.time += dt;
    if (this.endless && this.time >= RAGE_AT && this.time - dt < RAGE_AT) this.fx.push({ t: 'rage' });
    this.T = this.traits().lv;
    for (const u of this.field) u.S = this.stats(u, this.T);

    this.pulseTraits(dt);
    this.spawnDue();
    this.tickTanks(dt);
    this.stepFoes(dt);
    for (const u of this.field) this.stepHero(u, dt);
    for (const p of this.shots) this.stepShot(p, dt);

    this.shots = this.shots.filter(p => !p.done);
    this.foes = this.foes.filter(f => !f.dead);
    if (this.hp <= 0) this.phase = 'lost';
    else if (!this.queue.length && !this.foes.length) {
      if (!this.orbs.length) return this.endWave();
      // còn quả cầu trên đất: chờ người chơi nhặt xong mới hết vòng
      this.looting = RULES.lootTime;
      this.shots = [];
      this.fx.push({ t: 'looting' });
    }
  }

  waitLoot(dt) {
    this.looting -= dt;
    if (this.orbs.length && this.looting > 0) return;
    if (this.orbs.length) this.collectAll();
    this.looting = Math.min(this.looting, 0.7); // nghỉ một nhịp để thấy món vừa nhặt
    if (this.looting <= 0) {
      this.looting = 0;
      this.endWave();
    }
  }

  // Hệ Thủy dâng sóng mỗi 5 giây; Thần Ra thiêu quái quanh mình mỗi giây.
  pulseTraits(dt) {
    if (this.T.thuy && this.ticked(5, dt)) {
      const [slow, share] = TV.thuy[this.T.thuy];
      this.fx.push({ t: 'wave' });
      for (const f of [...this.foes]) {
        if (f.dead) continue;
        f.slow = Math.max(f.slow, slow);
        f.slowT = Math.max(f.slowT, 1.5);
        this.hurt(f, f.max * share * (f.e.boss ? 0.25 : 1), 'magic', null);
      }
    }
    if (this.ticked(1, dt))
      for (const u of this.field)
        if (u.k === 'ra') for (const f of this.near(u.x, u.y, 3)) this.hurt(f, u.S.dmg * 0.25, 'magic', u);
  }

  spawnDue() {
    while (this.queue.length && this.queue[0].at <= this.time) {
      const q = this.queue.shift();
      const f = this.spawn(q.k, q.lane, 0, q.elite);
      f.loot = q.loot;
      if (f.e.boss) this.fx.push({ t: 'boss', k: f.k });
    }
  }

  // Máu và hồi máu của tướng đỡ đòn, rồi hào quang trang bị lên đồng đội.
  tickTanks(dt) {
    for (const u of this.field) {
      if (!HEROES[u.k].hp) continue;
      const { hp: max, regen } = u.S;
      if (u.hp === null) u.hp = max;
      u.max = max;
      if (regen) this.heal(u, max * regen * dt);
      u.hard -= dt;
      u.hurt -= dt;
    }
    const drums = this.holders('ab');
    const grails = this.holders('bm');
    for (const u of this.field) {
      u.aura = anyWithin(drums, u, 2);
      u.grail = anyWithin(grails, u, 2);
    }
  }

  // Các tướng trên sân đang đeo món `id`
  holders(id) {
    return this.field.filter(u => u.it.includes(id));
  }

  // ---- quái
  stepFoes(dt) {
    const around = {
      frosts: this.holders('dm'),
      sparks: this.holders('gm'),
      tanks: this.tanks(),
      rage: 1 + Math.max(0, this.time - 70) / 20, // đánh quá lâu thì quái đánh đau dần
    };
    for (const t of around.tanks) t.held = this.foes.filter(f => f.tank === t && !f.dead && !f.e.boss).length;
    for (const f of [...this.foes]) if (!f.dead) this.stepFoe(f, dt, around);
  }

  stepFoe(f, dt, { frosts, sparks, tanks, rage }) {
    f.hit -= dt;
    f.shred -= dt;
    f.spark = anyWithin(sparks, f, 2.5);
    f.frost = anyWithin(frosts, f, 2);
    f.mark -= dt;
    f.slowT -= dt;
    if (f.slowT <= 0) f.slow = 0;
    if (f.dotT > 0) {
      f.dotT -= dt;
      this.hurt(f, f.dot * dt, 'true', f.dotU);
      if (f.dead) return;
    }
    if (f.e.regen) f.hp = Math.min(f.max, f.hp + f.max * f.e.regen * dt);
    if (f.e.boss && (f.cast -= dt) <= 0) {
      f.cast = f.k === 'ocphale' ? 5 : 5.5;
      BOSS_SKILLS[f.k]?.({ game: this, boss: f });
    }
    if (f.life > 0 && (f.life -= dt) <= 0) {
      f.dead = 1;
      if (f.k === 'trunglua') this.hatch(f);
      return;
    }
    if (f.k === 'mam' && this.ticked(1, dt)) this.nurse(f);
    if (f.k === 'thay' && this.ticked(0.5, dt))
      for (const g of this.near(f.x, f.y, 1.6))
        if (g !== f && !g.e.boss) g.hp = Math.min(g.max, g.hp + g.max * 0.02);
    f.dash -= dt;
    f.stun -= dt;
    if (f.e.firm) {
      f.stun -= dt;
      f.slowT -= dt;
    }
    if (this.mad) {
      f.stun = 0;
      f.slow = 0;
    }

    if (f.tank && !(tanks.includes(f.tank) && f.tank.hp > 0)) f.tank = null;
    if (!f.tank && !f.e.fly && f.e.spd) this.findTank(f, tanks);
    f.lunge -= dt;
    if (f.tank) {
      if (f.stun <= 0 && (f.acd -= dt * (f.frost ? 0.7 : 1)) <= 0) {
        f.acd = 1;
        f.lunge = 0.15;
        this.harm(f.tank, f.atk * rage, f);
      }
    } else if (f.stun <= 0) {
      const chill = this.mad ? 0 : this.augBonus('slow');
      f.d += f.e.spd * (1 - f.slow) * (1 - chill) * (f.dash > 0 ? 3.2 : 1) * dt;
    }
    this.pos(f);
    if (f.d >= this.paths[f.lane].len - 0.35) this.leak(f);
  }

  // Mầm Cổ Thụ hồi máu cho Mộc Tinh
  nurse(f) {
    for (const g of this.foes)
      if (g.k === 'moctinh' && !g.dead) {
        g.hp = Math.min(g.max, g.hp + g.max * 0.008);
        this.fx.push({ t: 'line', x: f.x, y: f.y, to: [g.x, g.y], c: '#7ed060' });
      }
  }

  // Quái đi tới trước mặt tướng đỡ đòn còn chỗ chặn thì dừng lại đánh.
  findTank(f, tanks) {
    const { cell } = this.paths[f.lane];
    for (const t of tanks) {
      const reached = cell[[t.x, t.y].join()]?.some(at => f.d >= at - 0.65 && f.d < at - 0.1);
      if (f.k === 'khach' && (!f.leapt || f.leapt === t)) {
        if (reached) f.leapt = t; // thích khách nhảy qua người chặn đầu tiên
        continue;
      }
      if (t.hp > 0 && reached && (f.e.boss || t.held < t.S.block)) {
        f.tank = t;
        if (!f.e.boss) t.held++;
        return;
      }
    }
  }

  // Quái lọt vào thành
  leak(f) {
    const n = f.e.leak * (f.elite ? 2 : 1) * (1 + this.augBonus('leak'));
    f.dead = 1;
    this.hp = Math.max(0, this.hp - n);
    this.fx.push({ t: 'leak', x: f.x, y: f.y, n });
  }

  // ---- tướng và đạn
  stepHero(u, dt) {
    if (HEROES[u.k].hp && !(u.hp > 0)) return;
    u.haste -= dt;
    u.act -= dt;
    if (u.stun > 0) {
      u.stun -= dt;
      return;
    }
    u.ink -= dt;
    u.cd -= dt * (u.ink > 0 ? 0.5 : 1);
    if (u.cd > 0) return;
    const s = u.S;
    const f = this.aimed(u, this.near(u.x, u.y, s.range));
    if (!f) return;
    u.cd = s.cd;
    u.face = f.x < u.x ? -1 : 1;
    u.act = 0.18;
    u.mana += u.it.includes('cb') ? 1.5 : 1;
    u.wind++;
    if (u.it.includes('cg') && ++u.beat % 3 === 0) {
      this.chainLightning(u, f, s);
      if (f.dead) return;
    }
    if (u.mana >= s.mana) {
      u.mana = u.it.includes('gb') ? s.mana * 0.25 : 0;
      this.cast(u, f, s);
      return;
    }
    for (let i = Math.random() < s.twice ? 2 : 1; i--;) {
      if (HEROES[u.k].range < 2) {
        this.fx.push({ t: 'slash', x: f.x, y: f.y, k: u.k });
        this.hitBasic(u, f, s);
      } else this.shots.push({ k: u.k, x: u.x - i * 0.3, y: u.y, f, u, s });
    }
  }

  chainLightning(u, f, s) {
    const chain = [f, ...this.near(f.x, f.y, 1.8).filter(g => g !== f)].slice(0, 3);
    this.fx.push({ t: 'zap', pts: [[u.x, u.y - 0.3], ...chain.map(g => [g.x, g.y])] });
    for (const g of chain) this.hurt(g, s.dmg * 0.8, 'magic', u);
  }

  stepShot(p, dt) {
    const { f } = p;
    const dx = f.x - p.x;
    const dy = f.y - p.y;
    const left = Math.hypot(dx, dy);
    const move = (p.k === 'x9' ? 22 : 9) * dt;
    p.a = Math.atan2(dy, dx);
    if (left > move) {
      p.x += (dx / left) * move;
      p.y += (dy / left) * move;
      return;
    }
    p.done = 1;
    if (f.dead) return;
    this.fx.push({ t: 'hit', x: f.x, y: f.y, k: p.k });
    if (p.dot) {
      this.addDot(f, p.dot, p.u);
      f.mark = 3;
    }
    if (p.dmg) this.hurt(f, p.dmg, p.type || 'phys', p.u, 1);
    else this.hitBasic(p.u, f, p.s);
  }
}
