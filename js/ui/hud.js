// Bảng điều khiển quanh bàn cờ: thanh trên, hàng chờ, túi đồ, lõi, hệ, cửa hàng và các nút.

// Vẽ lại tất cả theo trạng thái ván. Gọi sau mỗi thao tác của người chơi.
function draw() {
  if (selectedItem >= game.bag.length) selectedItem = -1;
  skin(game.map.th);
  drawCount();
  drawTrack();
  hudNums();
  drawBench();
  drawBag();
  drawGear();
  drawPerks();
  drawTraits();
  drawShop();
  drawActions();
  info();
  stats();
  if (peek || !$('modal').hidden) return;
  if (game.doors) chooseDoor();
  else if (game.offer) offer();
}

// Số tướng trên sân
function drawCount() {
  const n = game.field.length;
  const { cap } = game;
  $('count').innerHTML = `${img(ICOURL.dausi)}${n}/${cap}`;
  $('count').className = n > cap ? 'over' : n < cap ? 'room' : '';
  $('count').title = `Trên sân ${n}, đặt được tối đa ${cap} tướng`;
  $('count').hidden = game.phase === 'market';
}

// Các vòng của giai đoạn
function drawTrack() {
  const rounds = game.rounds(game.st);
  const here = rounds.findIndex(r => r.r === game.def.r);
  $('wave').innerHTML = `${game.def.r}<small>${game.doors ? 'Chọn cửa' : game.theme.land}</small>`;
  $('track').innerHTML = rounds
    .map((r, i) => {
      const state = i < here ? 'past' : i === here ? 'now' : '';
      // vô tận: hiện mặt trùm của cửa đã chọn
      const boss = r.t === 'boss' && !game.doors && game.path[r.st]?.boss;
      const name = `${r.r} ${ROUND_NAME[r.t]}${boss ? ': ' + FOES[boss].name : ''}`;
      return `<span class="${state}" title="${name}">${img(boss ? URLS[boss] : ROUND_ICON[r.t], name)}</span>`;
    })
    .join('');
}

// Máu, vàng, chuỗi thắng: gọi mỗi khung hình nên chỉ vẽ lại khi số đổi
let lastNums = '';
function hudNums() {
  const { hp, gold, maxInterest, streak } = game;
  const nums = [hp, gold, maxInterest, streak].join('|');
  if (nums === lastNums) return;
  lastNums = nums;
  const life = Math.min(100, (hp / game.maxHp) * 100);
  $('hp').innerHTML = `${img(HEART)}${hp}<span id="life"><i style="width:${life}%"></i></span>`;
  $('fire').hidden = !streak;
  $('fire').innerHTML = `${img(ICOURL.phudong)}${streak}`;
  $('fire').title = `Chuỗi ${streak} vòng không mất máu, đang được thêm ${game.streakGold} vàng mỗi vòng`;
  const coins = Array.from(
    { length: maxInterest },
    (_, i) => `<i class="${i < game.interest ? 'on1' : ''}"></i>`,
  );
  $('gold').innerHTML =
    `${img(COIN)}${gold}<span id="lai" title="Lợi tức: mỗi 10 vàng được 1, tối đa ${maxInterest}">${coins.join('')}</span>`;
  for (const b of document.querySelectorAll('#shop [data-s]'))
    b.classList.toggle('poor', gold < HEROES[game.shop[b.dataset.s]]?.cost);
}

function drawBench() {
  $('bench').innerHTML = Array.from({ length: RULES.bench }, (_, i) => {
    const u = game.units.find(v => v.b === i);
    if (!u) return `<button data-b="${i}" class=" " aria-label="Ô chờ trống"></button>`;
    const mark = `${u === selected ? 'sel' : ''} ${suits(u) ? 'fit' : ''}`;
    const worn = u.it.map(x => img(ICOURL[x])).join('');
    return `<button data-b="${i}" class="${mark}" aria-label="${HEROES[u.k].name} ${u.star} sao">${pic(URLS[u.k])}<span class="stars">${stars(u.star)}</span><span class="worn">${worn}</span></button>`;
  }).join('');
}

function drawBag() {
  const mark = i => (selectedItem === i ? 'sel' : '');
  const tool = `<button data-i="tool" class="${mark('tool')}" aria-label="Kìm tháo đồ, còn ${game.tools}">${pic(ICOURL.tool)}<em>${game.tools}</em></button>`;
  const dups = game.dups.map((n, i) => {
    const id = 'dup' + (i + 1);
    return n
      ? `<button data-i="${id}" class="full ${mark(id)}" aria-label="${DUP_NAME[i + 1]}, còn ${n}">${pic(ICOURL[id])}<em>${n}</em></button>`
      : '';
  });
  const kinds = dups.filter(Boolean).length;
  const slots = Array.from({ length: Math.max(8 - kinds, game.bag.length) }, (_, i) => {
    const x = game.bag[i];
    if (!x) return '<span></span>';
    if (SLOT.includes(x) && game.bag.indexOf(x) < i) return ''; // vương miện giống nhau xếp chung một ô
    const n = SLOT.includes(x) ? game.bag.filter(y => y === x).length : 1;
    return `<button data-i="${i}" class="${x.length > 1 ? 'full' : ''} ${mark(i)}" aria-label="${ITEMS[x].name}${n > 1 ? `, có ${n} cái` : ''}">${pic(ICOURL[x])}${n > 1 ? `<em>${n}</em>` : ''}</button>`;
  });
  $('bag').innerHTML = tool + dups.join('') + slots.join('');
}

// Kỳ ngộ và các lõi đã chọn; ô lõi chưa tới lượt thì ghi tên vòng
function drawPerks() {
  const mark = p => (hover?.p === p ? 'sel' : '');
  const perk = id => {
    const aug = AUGS[id];
    return `<button data-p="${id}" style="--c:${TIER[aug.t].color}" class="${mark(id)}" aria-label="Lõi ${aug.name}">${img(augIcon(aug))}</button>`;
  };
  const enc = ENCOUNTERS[game.enc];
  $('perks').innerHTML = [
    enc &&
      `<button data-p="enc" class="${mark('enc')}" aria-label="Kỳ ngộ ${enc.name}">${img(ICOURL[enc.ic])}</button>`,
    ...game.augRounds.map((r, i) =>
      game.augs[i] ? perk(game.augs[i]) : `<span title="Lõi nâng cấp ở ${r}">${r}</span>`,
    ),
    ...game.augs.slice(game.augRounds.length).map(perk),
  ]
    .filter(Boolean)
    .join('');
}

function drawTraits() {
  const { n, lv } = game.traits();
  const badges = Object.entries(TRAITS)
    .filter(([k]) => n[k])
    .sort(([a], [b]) => lv[b] - lv[a])
    .map(([k, { name, color, steps }]) => {
      const next = steps.find(s => s > n[k]) || steps.at(-1);
      return `<button data-t="${k}" class="${lv[k] ? 'act' : ''}" style="--c:${color}" aria-label="${name} ${n[k]}" title="${name}">${img(ICOURL[k])}${lv[k] ? `<span>${name}</span>` : ''}<span class="n">${n[k]}<i>/${next}</i></span></button>`;
    });
  $('traits').className = statsOpen || Object.values(lv).filter(Boolean).length > 8 ? 'many' : '';
  $('traits').innerHTML =
    badges.join('') ||
    '<span style="color:var(--dim)">Đặt 2 tướng khác nhau cùng hệ để kích hoạt cộng hưởng.</span>';
}

// Tỉ lệ ra tướng 1 đến 5 vàng ở một cấp, tính theo phần trăm
function oddsAt(level) {
  const sum = ODDS[level].reduce((a, b) => a + b);
  return ODDS[level].map(v => Math.round((v / sum) * 100));
}

function drawShop() {
  $('odds').innerHTML = oddsAt(game.shopLvl)
    .map((v, i) => `<span style="--c:${COST_COLOR[i + 1]}" title="Tướng ${i + 1} vàng"><i></i>${v}%</span>`)
    .join('');
  $('shop').innerHTML = game.shop
    .map((k, i) => {
      if (!k) return '<button class="gone" disabled aria-label="Đã mua"></button>';
      const h = HEROES[k];
      const mark = `${game.gold < h.cost ? 'poor' : ''} ${game.copies(k) >= 2 ? 'up' : ''}`;
      const traits = h.tr.map(t => `<span>${img(ICOURL[t])}${TRAITS[t].name}</span>`).join('');
      return `<button data-s="${i}" class="${mark}" style="--c:${COST_COLOR[h.cost]};--s:${WORLDS[h.world].color};--land:var(--land-${h.world})"><span class="cost">${img(COIN)}${h.cost}</span><span class="pic">${pic(URLS[k])}</span><b>${h.name}</b><small>${traits}</small></button>`;
    })
    .join('');
}

// Ba nút lên cấp, đổi tướng, đánh
function drawActions() {
  const isMax = game.lvl >= RULES.maxLvl;
  const need = game.need();
  $('xp').innerHTML = isMax
    ? `Cấp ${game.lvl}<small>Tối đa</small>`
    : `Cấp ${game.lvl}<small>${game.xp}/${need} · 4 vàng</small><span class="xpb"><u style="width:${(game.xp / need) * 100}%"></u></span>`;
  $('xp').disabled = isMax;
  $('reroll').innerHTML = `Đổi tướng<small>${game.free ? `Miễn phí x${game.free}` : '2 vàng'}</small>`;
  const [label, note, enabled] = nextAction();
  $('go').innerHTML = note ? `${label}<small>${note}</small>` : label;
  $('go').disabled = !enabled;
}

// Nút chính làm gì lúc này: [chữ, dòng nhỏ, có bấm được không]
function nextAction() {
  const fighting = game.phase === 'fight';
  if (game.doors) return ['Chọn cửa', `Giai đoạn ${game.st}`, true];
  if (game.offer) return ['Chọn lõi', TIER[game.offer.t].name, !fighting];
  if (game.phase === 'market') {
    if (marketPick < 0) return ['Đi chợ', 'Chọn 1 tướng', false];
    return ['Nhận tướng', HEROES[game.market[marketPick].k].name, true];
  }
  if (game.looting && game.orbs.length) return ['Nhặt hết', `Còn ${game.orbs.length} quả cầu`, true];
  if (fighting) return ['Đang đánh', '', false];
  return [`Đánh ${game.def.r}`, `Trên bàn ${game.field.length}/${game.cap} tướng`, true];
}
