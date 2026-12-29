// Các hộp thoại giữa màn hình: kỳ ngộ, chọn lõi, kết thúc ván.

function openModal(html) {
  $('card').innerHTML = html;
  $('modal').hidden = false;
}

function closeModal() {
  $('modal').hidden = true;
}

const giftList = () => game.got.map(giftText).join(', ');

// ---- kỳ ngộ đầu ván: quay các tên rồi dừng ở kỳ ngộ của ván
const SPINS = 14;
let spinTimer = 0;

function meet() {
  openModal(
    '<h2>Kỳ ngộ</h2><div id="reel"></div><p id="tell" role="status">&nbsp;</p><button class="btn go close" id="close" disabled>Vào ván</button>',
  );
  $('close').onclick = () => {
    closeModal();
    draw();
  };
  clearTimeout(spinTimer);
  spin(calm.matches ? 0 : SPINS);
}

function spin(left) {
  if (!left) return land();
  showEncounter(randomOf(Object.keys(ENCOUNTERS)), false);
  beep(300 + (left - 1) * 12, 0.03, 'square', 0.02);
  spinTimer = setTimeout(spin, 50 + (SPINS - left + 1) * 9, left - 1);
}

function land() {
  const gifts = giftList();
  showEncounter(game.enc, true);
  $('tell').textContent = `${ENCOUNTERS[game.enc].desc}.${gifts && ` Bạn nhận: ${gifts}.`}`;
  $('close').disabled = false;
  sfx('star');
}

function showEncounter(id, chosen) {
  const { ic, name } = ENCOUNTERS[id];
  $('reel').className = chosen ? 'hit' : '';
  $('reel').innerHTML = `${img(ICOURL[ic])}<b>${name}</b>`;
}

// ---- lõi nâng cấp
function offer() {
  const { t, ids, left } = game.offer;
  const tier = TIER[t];
  const cards = ids.map((id, i) => {
    const aug = AUGS[id];
    const again = left[i] ? `còn ${left[i]} lần` : 'hết lượt';
    return `<div style="--c:${tier.color}"><button data-a="${i}">${img(augIcon(aug))}<b>${aug.name}</b><span>${aug.desc}</span></button><button class="btn" data-r="${i}" ${left[i] ? '' : 'disabled'}>Đổi lõi<small>${again}</small></button></div>`;
  });
  openModal(
    `<h2>Lõi nâng cấp ${game.def.r}</h2><p>Chọn 1 trong 3 lõi bậc <span style="color:${tier.color}">${tier.name}</span>. Hiệu lực đến hết ván. Lõi có hình tướng sẽ đổi hẳn kỹ năng của tướng đó.</p><div id="augs">${cards.join('')}</div><button class="btn close" id="close">Xem đội hình trước</button>`,
  );
  $('augs').onclick = e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.r) swapAug(+button.dataset.r);
    else chooseAug(+button.dataset.a);
  };
  $('close').onclick = () => {
    peek = true;
    closeModal();
    draw();
  };
}

function swapAug(i) {
  if (!game.redeal(i)) return;
  sfx('put');
  keep();
  offer();
}

function chooseAug(i) {
  const { name } = AUGS[game.offer.ids[i]];
  game.got = [];
  if (!game.choose(i)) return;
  const gifts = giftList();
  closeModal();
  sfx('star');
  toast(`Lõi ${name}${gifts && '. Nhận ' + gifts}`);
  commit();
}

// ---- vô tận: chọn một trong ba cửa
function chooseDoor() {
  const cards = game.doors.map(({ door, map, mut, boss, gift }, i) => {
    const { name, color, desc } = DOORS[door];
    const mutants = mut.map(q => `<li><b>${MUTS[q].name}</b> ${MUTS[q].desc}</li>`).join('');
    const foe = FOES[boss];
    return `<button data-d="${i}" style="--c:${color}">
      <h3>${name}<small>${desc}</small></h3>
      <span class="land"><canvas></canvas><small>${THEMES[map.th].land} · ${LAYOUTS[map.ly].name}</small></span>
      <ul>${mutants}</ul>
      <span class="boss">${img(URLS[boss])}<span><b>${foe.name}</b> ${foe.note}.</span></span>
      <span class="prize"><b>Quà</b> ${giftSum(gift)}</span></button>`;
  });
  openModal(
    `<h2>Giai đoạn ${game.st}: chọn cửa</h2><p>Mỗi cửa có bản đồ, biến dị và trùm riêng cho cả giai đoạn. Vượt trùm ở ${game.st}-6 thì nhận quà.</p><div id="doors">${cards.join('')}</div><button class="btn close" id="close">Xem đội hình trước</button>`,
  );
  $('doors')
    .querySelectorAll('canvas')
    .forEach((canvas, i) => {
      const { map } = game.doors[i];
      setTimeout(() => paintMap(canvas, map), 30 * (i + 1)); // mỗi bản đồ mất khoảng 0,2 giây, vẽ sau cho hộp thoại hiện ngay
    });
  onClick('doors', '[data-d]', el => {
    if (!game.enterDoor(+el.dataset.d)) return;
    selected = null;
    closeModal();
    sfx('go');
    commit();
  });
  $('close').onclick = () => {
    peek = true;
    closeModal();
    draw();
  };
}

// Bản đồ thu nhỏ: nền thật, thành, và đường quái đi kẻ đậm cho dễ thấy
function paintMap(canvas, map) {
  const world = Object.assign(Object.create(Game.prototype), { maps: [map], wave: 0 });
  world.setMap();
  const ground = makeBg(world);
  canvas.width = ground.width;
  canvas.height = ground.height;
  const g = canvas.getContext('2d');
  const cell = T * FINE;
  g.drawImage(ground, 0, 0);
  for (const p of [...ground.tall].sort((a, b) => a.y - b.y))
    g.drawImage(p.img, p.x * FINE, ((p.y + 1) * T - p.h) * FINE);
  g.lineJoin = g.lineCap = 'round';
  for (const [color, width] of [
    ['#1c1020', 13],
    ['#fff6d0', 7],
  ])
    for (const { seg } of world.paths) {
      const at = (x, y) => [(x + 0.5) * cell, (y + 0.5) * cell];
      const { ax, ay, dx, dy, l } = seg.at(-1);
      const [tx, ty] = at(ax + dx * (l - 0.8), ay + dy * (l - 0.8));
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      for (const s of seg) g.lineTo(...at(s.ax, s.ay));
      g.lineTo(tx, ty);
      g.moveTo(tx - dx * 16 + dy * 16, ty - dy * 16 + dx * 16);
      g.lineTo(tx, ty);
      g.lineTo(tx - dx * 16 - dy * 16, ty - dy * 16 - dx * 16);
      g.stroke();
    }
  const [cx, cy] = world.castle;
  const castle = SPR['c_' + map.th];
  const left = Math.max(0, Math.min((cx + 0.5) * cell - castle.width / 2, canvas.width - castle.width));
  g.drawImage(castle, left, (cy + 1) * cell - castle.height);
}

// ---- kết thúc ván
function endDialog(won) {
  stats();
  openModal(
    `<h2>${endTitle(won)}</h2>${squadHtml(won)}<p>${endSummary(won)}</p>${won ? ENDLESS_INVITE : ''}
    ${won || game.endless ? '' : DEFEAT_TIP}<button class="btn ${won ? '' : 'go'} close" id="again">${won ? 'Về màn hình chính' : 'Chơi lại'}</button>`,
  );
  if (won)
    $('more').onclick = () => {
      closeModal();
      sfx('go');
      begin(saved);
    };
  $('again').onclick = () => {
    closeModal();
    home();
  };
}

const ENDLESS_INVITE =
  '<p>Chơi tiếp vô tận thì giữ nguyên đội hình, thành hồi đầy máu, quái mạnh dần. Đầu mỗi giai đoạn bạn chọn một trong ba cửa, cuối giai đoạn gặp trùm mới.</p><button class="btn go" id="more" style="width:100%">Chơi tiếp vô tận<small>Bắt đầu từ 5-1</small></button>';
const DEFEAT_TIP =
  '<p style="margin-top:10px">Thử giữ vàng để có lợi tức, đặt tướng đỡ đòn ở đoạn đường có nhiều tướng bắn tới, và dùng pháp sư khi gặp quái giáp dày.</p>';

function endTitle(won) {
  if (won) return 'Thành vẫn đứng vững!';
  return game.endless ? 'Vô tận kết thúc' : 'Thành đã vỡ';
}

// Tướng gây nhiều sát thương nhất trận cuối và còn trong đội
function topHero() {
  return Object.entries(game.dealt)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => game.units.find(u => u.id === +id))
    .find(Boolean);
}

function squadHtml(won) {
  const team = game.field.length ? game.field : game.units;
  if (!team.length) return '';
  const mvp = topHero();
  const faces = team.map(
    u =>
      `<span class="${u === mvp ? 'mvp' : ''}">${img(URLS[u.k], HEROES[u.k].name)}<span class="stars">${stars(u.star)}</span></span>`,
  );
  return `<div class="squad ${won ? '' : 'lose'}">${faces.join('')}</div>`;
}

function endSummary(won) {
  const modeName = MODES[game.mode].name;
  const mvp = topHero();
  const parts = [
    won
      ? `Bạn thắng mức ${modeName} với ${game.hp} máu thành còn lại, hạ ${formatNumber(game.kills)} quái.`
      : `Bạn trụ được đến vòng ${game.def.r}, hạ ${formatNumber(game.kills)} quái.`,
  ];
  if (mvp) parts.push(`${HEROES[mvp.k].name} gây nhiều sát thương nhất trận cuối.`);
  if (game.endless) {
    const label = game.newBest ? 'Kỷ lục mới' : `Kỷ lục là ${Game.label(best[game.mode] || LAST)}`;
    parts.push(`${label} ở mức ${modeName}.`);
  }
  return parts.join(' ');
}
