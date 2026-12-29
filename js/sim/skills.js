// Kỹ năng: mỗi tướng một hàm, tên hàm là id trong data/heroes.js.
// Battle.cast() (sim/battle.js) gọi hàm khi tướng đầy năng lượng và truyền vào:
//   game                 trận đang đánh
//   hero, x, y           tướng tung chiêu và ô đang đứng
//   target               quái đang nhắm
//   power, stats, type   sát thương gốc của chiêu, chỉ số hiện tại, loại sát thương
//   hit(foe, lần)        đánh một quái, sát thương = power × lần
//   area(r, lần, also)   đánh mọi quái trong bán kính r, rồi gọi also(foe) cho từng con
//   stun(giây)           trả về hàm làm choáng một quái (trùm chỉ choáng 35% thời gian)
//   fx, ring, slash      báo hiệu ứng cho giao diện vẽ

// Quái có nằm trên tia bắn từ tướng theo góc angle không (width: nửa bề rộng tia)
function inBeam(foe, hero, angle, width, from = 0) {
  const dx = foe.x - hero.x;
  const dy = foe.y - hero.y;
  const along = dx * Math.cos(angle) + dy * Math.sin(angle);
  const aside = Math.abs(dx * Math.sin(angle) - dy * Math.cos(angle));
  return along > from && aside < width;
}

const SKILLS = {
  // Nỏ Thần: Bắn cùng lúc 5 quái gần thành nhất, mỗi mũi 200% sát thương
  nothan({ game, hero, power, stats, x, y }) {
    for (const foe of game.near(x, y, stats.range + 0.6).slice(0, 5))
      game.shots.push({ k: 'nothan', x, y, f: foe, u: hero, dmg: power * 2, big: 1 });
  },

  // Hiệp Sĩ: Gây 180% và làm choáng 1,2 giây mọi quái trong tầm
  hiepsi({ game, stats, x, y, hit, ring }) {
    ring(stats.range, '#ffe9a8');
    for (const foe of game.near(x, y, stats.range)) {
      hit(foe, 1.8);
      foe.stun = Math.max(foe.stun, foe.e.boss ? 0.5 : 1.2);
    }
  },

  // Nữ Tư Tế: Gọi nắng xuống mục tiêu, gây 210% sát thương trong một vùng
  tute({ target, fx, area }) {
    fx({ t: 'sun', x: target.x, y: target.y });
    area(1.3, 2.1, null, target.x, target.y);
  },

  // Phù Thủy Băng: Đòn thường làm chậm. Kỹ năng gây 180% và làm chậm một nửa mọi quái trong tầm
  bang({ game, stats, x, y, fx, hit }) {
    fx({ t: 'ring', r: stats.range, c: '#bff2ff', snow: 1 });
    for (const foe of game.near(x, y, stats.range)) {
      hit(foe, 1.8);
      foe.slow = foe.e.boss ? 0.3 : 0.5;
      foe.slowT = 2.5;
    }
  },

  // Thợ Săn Cát: Độc gây 450% sát thương chuẩn trong 3 giây, mục tiêu chịu thêm 25% sát thương. Mạnh khi đánh trùm
  thosan({ game, hero, target, power, stats, x, y }) {
    game.shots.push({
      k: 'thosan',
      x,
      y,
      f: target,
      u: hero,
      dmg: stats.dmg,
      dot: (power * 4.5) / 3,
      big: 1,
    });
  },

  // Kỹ Sư Tesla: Tia sét nhảy qua tối đa 6 quái, mỗi con chịu 190% sát thương
  tesla({ game, target, x, y, fx, hit }) {
    const chain = [target];
    let c = target;
    while (chain.length < 6) {
      const n = game
        .near(c.x, c.y, 2)
        .filter(foe => !chain.includes(foe))
        .sort((a, b) => dist(a, c) - dist(b, c))[0];
      if (!n) break;
      chain.push(n);
      c = n;
    }
    fx({ t: 'zap', pts: [[x, y - 0.3], ...chain.map(foe => [foe.x, foe.y])] });
    for (const foe of chain) hit(foe, 1.9);
  },

  // Nhân Sư Đá: Giảm 75% sát thương phải chịu trong 3 giây
  tuongda({ hero, ring }) {
    hero.hard = 3;
    ring(0.9, '#d9c08a');
  },

  // Thạch Sanh: Chém mọi quái trong tầm 240% sát thương và hồi 20% máu
  thachsanh({ game, hero, stats, area, ring }) {
    ring(stats.range, '#fff');
    area(stats.range, 2.4);
    game.heal(hero, stats.hp * 0.2);
  },

  // Robot Khiên T-1: Tạo khiên bằng 25% máu tối đa của mình cho mọi tướng đỡ đòn trên bàn
  khien({ game, hero, stats, ring }) {
    for (const t of game.tanks()) {
      game.shield(t, stats.hp * 0.25, hero);
      ring(0.8, '#7ff6ff', t.x, t.y);
    }
  },

  // Nữ Tướng Mê Linh: Gây 200% lên quái trong tầm. Đồng đội trong 2,5 ô đánh nhanh hơn 35% trong 4 giây
  nutuong({ game, hero, stats, area, ring }) {
    ring(2.5, '#ffcf4a');
    area(stats.range, 2);
    for (const ally of game.field) if (dist(ally, hero) <= 2.5) ally.haste = 4;
  },

  // Rồng Con: Gây 260% sát thương phép trong một vùng rộng quanh mục tiêu
  rongcon({ target, fx, area }) {
    fx({ t: 'fire', x: target.x, y: target.y, r: 1.5 });
    area(1.5, 2.6, null, target.x, target.y);
  },

  // Cua Giáp Sắt: Kẹp mục tiêu, gây 260% sát thương và làm choáng 1,5 giây
  cuagiap({ target, hit, stun, slash }) {
    slash(target);
    hit(target, 2.6);
    stun(1.5)(target);
  },

  // Bóng Ma Nhỏ: Gây 190% sát thương lên 3 quái gần thành nhất trong tầm
  bongma({ game, stats, x, y, hit }) {
    const l = game.near(x, y, stats.range).slice(0, 3);
    for (const foe of l) {
      game.fx.push({ t: 'soul', x: foe.x, y: foe.y });
      hit(foe, 1.9);
    }
  },

  // Đạo Tặc: Đâm quái ít máu nhất trong tầm, gây 300% sát thương chuẩn. Hạ được thì cướp 1 vàng, tối đa 2 mỗi trận
  daotac({ game, stats, x, y, hit, slash }) {
    const g = game.near(x, y, stats.range).sort((a, b) => a.hp - b.hp)[0];
    if (g) {
      slash(g);
      hit(g, 3);
      if (g.dead && game.stolen < 2) {
        game.stolen++;
        game.gold++;
        game.fx.push({ t: 'gold', x: g.x, y: g.y });
      }
    }
  },

  // Nàng Tiên Cá: Đồng đội trong 2,5 ô được 2 lượt năng lượng, tướng đỡ đòn hồi 12% máu
  tienca({ game, hero, target, hit, ring }) {
    ring(2.5, '#7fe0ff');
    for (const ally of game.field)
      if (ally !== hero && dist(ally, hero) <= 2.5) {
        ally.mana += 2;
        game.heal(ally, ally.max * 0.12, hero);
      }
    hit(target, 1.5);
  },

  // Cương Thi: Gây 200% lên mọi quái trong tầm và hồi 25% máu
  cuongthi({ game, hero, stats, area, ring }) {
    ring(stats.range, '#9dff9a');
    area(stats.range, 2);
    game.heal(hero, stats.hp * 0.25);
  },

  // Ninja Neon: Phóng phi tiêu vào 6 quái trong 3,2 ô, mỗi con chịu 160% sát thương chuẩn
  ninja({ game, hero, power, x, y }) {
    for (const foe of game.near(x, y, 3.2).slice(0, 6))
      game.shots.push({ k: 'ninja', x, y, f: foe, u: hero, dmg: power * 1.6, type: 'true', big: 1 });
  },

  // Ngư Phủ Săn Mập: Gây 380% sát thương và kéo mục tiêu lùi lại 1,5 ô (trùm lùi ít hơn)
  nguphu({ game, target, x, y, hit }) {
    game.fx.push({
      t: 'zap',
      c: 1,
      pts: [
        [x, y - 0.3],
        [target.x, target.y],
      ],
    });
    hit(target, 3.8);
    if (!target.dead && !game.mad) {
      target.d = Math.max(0, target.d - (target.e.boss ? 0.4 : 1.5));
      target.tank = null;
    }
  },

  // Phù Thủy Bóng Tối: Gây 220% quanh mục tiêu, quái dính nguyền chịu thêm 25% sát thương trong 4 giây
  phuthuy({ target, area, ring }) {
    ring(1.4, '#c78cff', target.x, target.y);
    area(
      1.4,
      2.2,
      foe => {
        foe.mark = Math.max(foe.mark, 4);
      },
      target.x,
      target.y,
    );
  },

  // Kỵ Sĩ Không Đầu: Lướt chém mọi quái trong 2,7 ô, gây 300% sát thương
  kysi({ area, ring, slash }) {
    ring(2.7, '#9dffb8');
    area(2.7, 3, slash);
  },

  // Nữ Hoàng Bọ Cạp: Tiêm độc mục tiêu và 2 quái gần đó, gây 700% sát thương chuẩn trong 3 giây và khiến chúng chịu thêm 25% sát thương
  bocap({ game, hero, target, power }) {
    for (const foe of [target, ...game.near(target.x, target.y, 1.6).filter(foe => foe !== target)].slice(
      0,
      3,
    )) {
      game.fx.push({ t: 'hit', x: foe.x, y: foe.y, k: 'thosan' });
      game.addDot(foe, (power * 7) / 3, hero);
      foe.mark = Math.max(foe.mark, 3);
    }
  },

  // Âu Cơ: Gây 220% lên 5 quái, tướng đỡ đòn được khiên 20% máu, đồng đội trong 3 ô được 1 lượt năng lượng
  auco({ game, hero, x, y, hit, ring }) {
    ring(3, '#ffe9a8');
    for (const foe of game.near(x, y, 4).slice(0, 5)) {
      game.fx.push({ t: 'sun', x: foe.x, y: foe.y });
      hit(foe, 2.2);
    }
    for (const ally of game.field) {
      game.shield(ally, ally.max * 0.2, hero);
      if (ally !== hero && dist(ally, hero) <= 3) ally.mana++;
    }
  },

  // Thủy Tinh: Gây 200% lên mọi quái trên bản đồ, đẩy lùi nửa ô và làm chậm 40% trong 2 giây
  thuytinh({ game, hit }) {
    game.fx.push({ t: 'wave' });
    for (const foe of [...game.foes])
      if (!foe.dead) {
        hit(foe, 2);
        foe.slow = Math.max(foe.slow, 0.4);
        foe.slowT = Math.max(foe.slowT, 2);
        if (!foe.e.boss && !foe.tank) foe.d = Math.max(0, foe.d - 0.5);
      }
  },

  // Tử Thần: Gây 240% sát thương chuẩn lên mọi quái trong tầm. Quái thường còn dưới 15% máu bị gặt luôn
  tuthan({ game, hero, stats, area, ring }) {
    ring(stats.range, '#b48cff');
    area(stats.range, 2.4, foe => {
      if (!foe.dead && !foe.e.boss && !foe.elite && foe.hp < foe.max * 0.15)
        game.hurt(foe, foe.hp + foe.sh + 1, 'true', hero);
    });
  },

  // Thần Ra: Giáng ba cột nắng xuống ba quái gần thành nhất, mỗi cột gây 260% trong một vùng
  ra({ game, x, y, area }) {
    for (const t of game.near(x, y, 4.2).slice(0, 3)) {
      game.fx.push({ t: 'sun', x: t.x, y: t.y });
      area(1.2, 2.6, null, t.x, t.y);
    }
  },

  // Titan Omega: Gây 300% và làm choáng 1,5 giây mọi quái trong tầm
  titan({ stats, area, stun, ring }) {
    ring(stats.range + 0.3, '#ff9fd2');
    area(stats.range + 0.3, 3, stun(1.5));
  },

  // Thánh Gióng: Đòn thường lan nhẹ. Phun lửa gây 260% phép lên mọi quái quanh mình
  giong({ stats, fx, area }) {
    fx({ t: 'fire', r: stats.range + 0.5 });
    area(stats.range + 0.5, 2.6);
  },

  // Thợ Mỏ Lùn: Gây 190% sát thương vật lý trong 1,2 ô quanh mục tiêu
  thomo({ target, fx, area }) {
    fx({ t: 'fire', x: target.x, y: target.y, r: 1.2 });
    area(1.2, 1.9, null, target.x, target.y);
  },

  // Thầy Lang: Hồi 16% máu cho tướng đỡ đòn yếu nhất và gây 150% sát thương phép lên mục tiêu
  thaylang({ game, hero, target, fx, hit }) {
    const a = game.tanks().sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    if (a) {
      fx({ t: 'heal', x: a.x, y: a.y });
      game.heal(a, a.max * 0.16, hero);
    }
    hit(target, 1.5);
  },

  // Ếch Phi Tiêu: Gây 320% sát thương chuẩn lên quái nhiều máu nhất trong tầm
  ech({ game, target, stats, x, y, fx, hit }) {
    const g = game.near(x, y, stats.range).sort((a, b) => b.hp - a.hp)[0] || target;
    fx({ t: 'line', c: '#ff6f9c', to: [g.x, g.y] });
    hit(g, 3.2);
  },

  // Y Tá Nano: Tướng đỡ đòn trong 3 ô hồi 14% máu và được khiên 8% máu
  yta({ game, hero, fx, ring }) {
    ring(3, '#9dffb8');
    for (const ally of game.tanks())
      if (dist(ally, hero) <= 3) {
        fx({ t: 'heal', x: ally.x, y: ally.y });
        game.heal(ally, ally.max * 0.14, hero);
        game.shield(ally, ally.max * 0.08, hero);
      }
  },

  // Cung Thủ Xương: Bắn 3 quái gần thành nhất, mỗi mũi 210% sát thương vật lý
  cungxuong({ game, hero, power, stats, x, y }) {
    for (const foe of game.near(x, y, stats.range + 0.4).slice(0, 3))
      game.shots.push({ k: 'cungxuong', x, y, f: foe, u: hero, dmg: power * 2.1, big: 1 });
  },

  // Thần Mèo Bastet: Cào mục tiêu 3 nhát, mỗi nhát 130% sát thương chuẩn
  bastet({ game, hero, target, hit }) {
    for (let i = 0; i < 3; i++) {
      game.fx.push({ t: 'slash', x: target.x + (i - 1) * 0.2, y: target.y, k: hero.k });
      hit(target, 1.3);
    }
  },

  // Thần Kim Quy: Hồi 18% máu cho mình, tạo khiên bằng 12% máu tối đa của mình cho mọi tướng đỡ đòn
  kimquy({ game, hero, stats, ring }) {
    ring(1.4, '#ffd86a');
    game.heal(hero, stats.hp * 0.18);
    for (const ally of game.tanks()) {
      ring(0.8, '#ffe9a8', ally.x, ally.y);
      game.shield(ally, stats.hp * 0.12, hero);
    }
  },

  // Kiếm Sĩ Laser: Chém mọi quái trong tầm, gây 220% sát thương chuẩn
  kiemsi({ stats, area, ring, slash }) {
    ring(stats.range, '#ff5a7a');
    area(stats.range, 2.2, slash);
  },

  // Thiên Sứ Thánh Quang: Gây 220% sát thương phép trong 1,4 ô quanh mục tiêu, mọi tướng đỡ đòn hồi 20% máu
  thiensu({ game, hero, target, fx, area }) {
    fx({ t: 'sun', x: target.x, y: target.y });
    area(1.4, 2.2, null, target.x, target.y);
    for (const ally of game.tanks()) {
      fx({ t: 'heal', x: ally.x, y: ally.y });
      game.heal(ally, ally.max * 0.2, hero);
    }
  },

  // Võ Sĩ Cá Mập: Gây 480% sát thương vật lý lên mục tiêu. Hạ được thì hoàn nửa năng lượng
  camap({ hero, target, stats, hit, slash }) {
    slash(target);
    hit(target, 4.8);
    if (target.dead) hero.mana += stats.mana * 0.5;
  },

  // Đại Hiền Triết: Thả thiên thạch vào chỗ đông quái nhất, gây 340% sát thương phép trong 1,7 ô và làm choáng 1 giây
  hientri({ game, target, x, y, fx, area, stun }) {
    const l = game.near(x, y, 4.5);
    const n = foe => l.filter(h => (h.x - foe.x) ** 2 + (h.y - foe.y) ** 2 <= 2.9).length;
    const t = l.reduce((a, b) => (n(b) > n(a) ? b : a), target);
    const X = t.x;
    const Y = t.y;
    fx({ t: 'sun', x: X, y: Y });
    fx({ t: 'fire', x: X, y: Y, r: 1.7 });
    area(1.7, 3.4, stun(1), X, Y);
  },

  // Lạc Long Quân: Phóng rồng nước xuyên cả bản đồ, gây 240% sát thương chuẩn
  laclong({ game, hero, target, x, y, fx, hit }) {
    const angle = Math.atan2(target.y - y, target.x - x);
    fx({ t: 'beam', a: angle, c: '#4fc4ea' });
    for (const foe of [...game.foes]) if (inBeam(foe, hero, angle, 0.7)) hit(foe, 2.4);
  },

  // Xạ Thủ X-9: Bỏ qua nửa giáp. Kỹ năng bắn tia xuyên cả bản đồ, gây 280%
  x9({ game, hero, target, x, y, fx, hit }) {
    const angle = Math.atan2(target.y - y, target.x - x);
    fx({ t: 'beam', a: angle });
    for (const foe of game.foes) if (inBeam(foe, hero, angle, 0.5)) hit(foe, 2.8);
  },
};

// Kỹ năng thay thế khi người chơi chọn lõi của tướng đó (AUGS.h_<id>).
const CORE_SKILLS = {
  // Hiệp Sĩ: Mọi tướng đỡ đòn trong 3 ô được khiên bằng 35% máu tối đa của Hiệp Sĩ, quái trong tầm chịu 150% sát thương vật lý
  hiepsi({ game, hero, stats, area, ring }) {
    ring(3, '#ffe9a8');
    for (const ally of game.tanks()) if (dist(ally, hero) <= 3) game.shield(ally, stats.hp * 0.35, hero);
    area(stats.range, 1.5);
  },

  // Nỏ Thần: Trút 10 mũi tên vào một mục tiêu, mỗi mũi 130% sát thương vật lý
  nothan({ game, hero, target, power, x, y, type }) {
    for (let i = 0; i < 10; i++)
      game.shots.push({
        k: hero.k,
        x: x - i * 0.22,
        y: y + ((i % 3) - 1) * 0.12,
        f: target,
        u: hero,
        dmg: power * 1.3,
        type,
        big: 1,
      });
  },

  // Bóng Ma Nhỏ: Quái trong tầm chịu 160% sát thương phép và chạy lùi 1 ô, trùm lùi ít hơn
  bongma({ stats, fx, area, ring }) {
    ring(stats.range, '#cfc4f8');
    area(stats.range, 1.6, foe => {
      fx({ t: 'soul', x: foe.x, y: foe.y });
      foe.d = Math.max(0, foe.d - (foe.e.boss ? 0.25 : 1));
      foe.tank = null;
    });
  },

  // Đạo Tặc: Gây 260% sát thương chuẩn lên mục tiêu và luôn cướp 1 vàng, tối đa 4 mỗi trận
  daotac({ game, target, fx, hit, slash }) {
    slash(target);
    hit(target, 2.6);
    if (game.stolen < 4) {
      game.stolen++;
      game.gold++;
      fx({ t: 'gold', x: target.x, y: target.y });
    }
  },

  // Cua Giáp Sắt: Hồi 30% máu và gây 200% sát thương vật lý lên mọi quái trong tầm
  cuagiap({ game, hero, stats, area, ring }) {
    ring(stats.range, '#ff8a5a');
    game.heal(hero, stats.hp * 0.3);
    area(stats.range, 2);
  },

  // Kỹ Sư Tesla: Mọi quái trong 1,8 ô quanh mục tiêu chịu 260% sát thương phép và bị choáng 0,8 giây
  tesla({ game, target, x, y, fx, hit, ring }) {
    ring(1.8, '#9dfcff', target.x, target.y);
    const l = game.near(target.x, target.y, 1.8);
    fx({ t: 'zap', pts: [[x, y - 0.3], ...l.slice(0, 8).map(foe => [foe.x, foe.y])] });
    for (const foe of l) {
      hit(foe, 2.6);
      foe.stun = Math.max(foe.stun, foe.e.boss ? 0.3 : 0.8);
    }
  },

  // Nữ Tướng Mê Linh: Chém một mục tiêu 750% sát thương vật lý. Hạ được thì cả đội đánh nhanh hơn 35% trong 4 giây
  nutuong({ game, target, hit, ring, slash }) {
    slash(target);
    slash({ x: target.x + 0.2, y: target.y - 0.2 });
    hit(target, 7.5);
    if (target.dead) {
      ring(3, '#ffcf4a');
      for (const ally of game.field) ally.haste = 4;
    }
  },

  // Cương Thi: Mọi quái trong tầm chịu 170% sát thương chuẩn, Cương Thi hồi 40% máu
  cuongthi({ game, hero, stats, area, ring }) {
    ring(stats.range, '#9dff9a');
    area(stats.range, 1.7);
    game.heal(hero, stats.hp * 0.4);
  },

  // Xạ Thủ X-9: Bắn đạn nổ vào mục tiêu, gây 360% sát thương vật lý trong 1,6 ô
  x9({ target, fx, area }) {
    fx({ t: 'line', c: '#48f0ff', to: [target.x, target.y] });
    fx({ t: 'fire', x: target.x, y: target.y, r: 1.6 });
    area(1.6, 3.6, null, target.x, target.y);
  },

  // Thạch Sanh: Bắn tên vàng xuyên cả bản đồ, gây 380% sát thương vật lý và hồi 15% máu
  thachsanh({ game, hero, target, stats, x, y, fx, hit }) {
    const angle = Math.atan2(target.y - y, target.x - x);
    fx({ t: 'beam', a: angle, c: '#f2c14e' });
    for (const foe of [...game.foes]) if (!foe.dead && inBeam(foe, hero, angle, 0.6, -0.3)) hit(foe, 3.8);
    game.heal(hero, stats.hp * 0.15);
  },

  // Ninja Neon: Lướt tới chém 3 quái nhiều máu nhất bản đồ, mỗi con 330% sát thương chuẩn
  ninja({ game, fx, hit, slash }) {
    for (const foe of game.foes
      .filter(foe => !foe.dead)
      .sort((a, b) => b.hp - a.hp)
      .slice(0, 3)) {
      fx({ t: 'line', c: '#48f0ff', to: [foe.x, foe.y] });
      slash(foe);
      hit(foe, 3.3);
    }
  },

  // Rồng Con: Phun lửa khắp bản đồ, mọi quái chịu 280% sát thương phép
  rongcon({ game, fx, hit }) {
    fx({ t: 'fire', r: 4 });
    for (const foe of [...game.foes])
      if (!foe.dead) {
        fx({ t: 'fire', x: foe.x, y: foe.y, r: 0.5 });
        hit(foe, 2.8);
      }
  },

  // Robot Khiên T-1: Mọi tướng đỡ đòn được khiên 25% máu của T-1, quái trong 2,5 ô chịu 420% sát thương phép
  khien({ game, hero, stats, area, ring }) {
    ring(2.5, '#7ff6ff');
    for (const ally of game.tanks()) game.shield(ally, stats.hp * 0.25, hero);
    area(2.5, 4.2);
  },

  // Nữ Hoàng Bọ Cạp: Mọi quái trong 3 ô trúng độc 600% sát thương chuẩn trong 3 giây và chịu thêm 25% sát thương
  bocap({ game, hero, power, x, y, ring }) {
    ring(3, '#7de35a');
    for (const foe of game.near(x, y, 3)) {
      game.addDot(foe, power * 2, hero);
      foe.mark = Math.max(foe.mark, 3);
    }
  },

  // Thánh Gióng: Quật một mục tiêu 900% sát thương chuẩn, quái trong 1,2 ô quanh đó chịu 300%
  giong({ target, fx, hit, area, slash }) {
    slash(target);
    fx({ t: 'fire', x: target.x, y: target.y, r: 1.2 });
    area(1.2, 3, null, target.x, target.y);
    hit(target, 6);
  },
};

// Kỹ năng của trùm, 5,5 giây một lần
const BOSS_SKILLS = {
  hotinh({ game, boss }) {
    boss.dash = 0.9;
    game.fx.push({ t: 'ring', x: boss.x, y: boss.y, r: 0.9, c: '#ffd9e8' });
  },
  kraken({ game, boss }) {
    game.fx.push({ t: 'ring', x: boss.x, y: boss.y, r: 2.6, c: '#3a2a5c' });
    for (const u of game.field)
      if (dist(u, boss) <= 2.6) {
        u.ink = 3.5;
        game.harm(u, boss.atk, boss);
      }
  },
  anubis: ({ game, boss }) => summon(game, boss, 'bohung'),
  vuaxuong: ({ game, boss }) => summon(game, boss, 'xuong'),
  rong: ({ game, boss }) => blast(game, boss, 'fire', 2.2),
  mecha: ({ game, boss }) => blast(game, boss, 'ring', 2.6),
  // ---- trùm vô tận
  // trói 2 tướng bắn xa gần nhất
  nhenchua({ game, boss }) {
    const prey = game.field
      .filter(u => !HEROES[u.k].hp && dist(u, boss) <= 3.5)
      .sort((a, b) => dist(a, boss) - dist(b, boss));
    for (const u of prey.slice(0, 2)) {
      if (!u.it.includes('db')) u.stun = 2.5;
      game.fx.push({ t: 'line', x: boss.x, y: boss.y, to: [u.x, u.y], c: '#f0ecff' });
    }
  },
  ocphale({ game, boss }) {
    boss.shell = boss.shell === 'phys' ? 'magic' : 'phys';
    game.fx.push({ t: 'ring', x: boss.x, y: boss.y, r: 1.2, c: DMG[boss.shell].color });
  },
  moctinh({ game, boss }) {
    const { len } = game.paths[boss.lane];
    for (const gap of [-1, 1]) {
      const sprout = game.spawn('mam', boss.lane, Math.max(0.3, Math.min(len - 1, boss.d + gap)));
      sprout.life = 9;
    }
    game.fx.push({ t: 'ring', x: boss.x, y: boss.y, r: 1, c: '#7ed060' });
  },
  // lửa đốt tướng đỡ đòn bên dưới, không gây choáng
  phuong({ game, boss }) {
    game.fx.push({ t: 'fire', x: boss.x, y: boss.y, r: 1.8 });
    for (const u of game.field) if (dist(u, boss) <= 1.8) game.harm(u, boss.atk, boss);
  },
  // hút năng lượng tướng quanh mình thành khiên, khiên không quá 30% máu
  matquy({ game, boss }) {
    let drained = 0;
    for (const u of game.field) {
      if (dist(u, boss) > 2.5 || !(u.mana > 0)) continue;
      drained += Math.min(1, u.mana / u.S.mana);
      u.mana = 0;
      game.fx.push({ t: 'line', x: u.x, y: u.y, to: [boss.x, boss.y], c: '#ff4a7a' });
    }
    if (drained) boss.sh = Math.max(boss.sh, Math.min(boss.max * 0.3, boss.sh + boss.max * 0.05 * drained));
  },
};

function summon(game, boss, k) {
  for (let i = 0; i < 3; i++) game.spawn(k, boss.lane, Math.max(0, boss.d - 0.3 - i * 0.4));
  game.fx.push({ t: 'ring', x: boss.x, y: boss.y, r: 1, c: '#ffce54' });
}

// Làm choáng và đánh mọi tướng quanh trùm
function blast(game, boss, t, r) {
  game.fx.push({ t, x: boss.x, y: boss.y, r, c: '#7ff6ff' });
  for (const u of game.field)
    if (dist(u, boss) <= r) {
      if (!u.it.includes('db')) u.stun = 1.6;
      game.harm(u, boss.atk, boss);
    }
}
