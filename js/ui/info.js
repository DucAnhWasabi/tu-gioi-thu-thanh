// Khung thông tin: tướng, trang bị, hệ, lõi, hoặc vòng sắp đánh, tùy người chơi đang xem gì.

let lastInfo = '';
function info() {
  arrangeSide();
  const html = infoHtml();
  if (html === lastInfo) return;
  lastInfo = html;
  $('info').innerHTML = html;
}

function infoHtml() {
  if (hover?.p) return perkHtml(hover.p);
  if (hover?.t) return traitHtml(hover.t);
  if (hover?.k) return heroHtml(hover.k);
  if (selectedItem === 'tool') return toolHtml();
  if (dupSize(selectedItem)) return dupHtml(dupSize(selectedItem));
  if (selectedItem !== -1) return itemHtml(game.bag[selectedItem]);
  if (selected) return heroHtml(selected.k, selected);
  if (game.phase === 'market') return marketHtml();
  if (game.phase === 'fight') return fightHtml();
  return roundHtml();
}

function perkHtml(id) {
  if (id === 'enc') {
    const enc = ENCOUNTERS[game.enc];
    return `<h3 style="color:var(--gold)">${enc.name}</h3><p>Kỳ ngộ của ván này. ${enc.desc}.</p>`;
  }
  const aug = AUGS[id];
  const tier = TIER[aug.t];
  return `<h3 style="color:${tier.color}">${aug.name}</h3><p>Lõi nâng cấp bậc ${tier.name}. ${aug.desc}.</p>`;
}

function traitHtml(id) {
  const { name, buff, solo, steps } = TRAITS[id];
  const levels = buff.map((b, i) => `<p>${solo ? '' : `${steps[i]} tướng khác nhau: `}${b}.</p>`).join('');
  const members = Object.values(HEROES).filter(h => h.tr.includes(id));
  return `<h3>${name}</h3>${levels}<p>Gồm: ${members.map(h => h.name).join(', ')}.</p>`;
}

// ---- tướng
// u: tướng cụ thể trong đội; bỏ trống khi xem trước trong cửa hàng
function heroHtml(k, u) {
  const h = HEROES[k];
  const skill = game.skillOf(k);
  const s = game.stats(u || { k, star: 1 });
  const traits = h.tr.map(t => `<span style="color:${TRAITS[t].color}">${TRAITS[t].name}</span>`).join(' · ');
  const solo = h.tr.some(t => TRAITS[t].solo) ? ' (hệ riêng)' : '';
  const body = h.hp
    ? `${formatNumber(s.hp)} máu · ${s.ar} giáp · ${s.mr} kháng phép · chặn ${s.block} quái`
    : `tầm ${comma(s.range)} ô`;
  const power = skill.sk
    ? `Kỹ năng gây sát thương ${damageLabel(skill.sk)}, 100% là ${formatNumber(s.dmg * s.skill)}`
    : 'Kỹ năng không gây sát thương';
  const burn = k === 'rongcon' ? `. Đòn đánh đốt thêm sát thương ${damageLabel('true')}` : '';
  return [
    `<div class="top"><div><h3>${h.name} ${stars(u ? u.star : 1)}</h3><p>${traits}${solo}</p></div>${u ? heroButtons(u) : ''}</div>`,
    u ? '' : `<p>${poolText(k)}</p>`,
    u?.it.length ? `<p class="gear">${u.it.map(gearHtml).join('')}</p>` : '',
    recommendHtml(k, u),
    `<p>Đòn đánh ${damageLabel(h.type, formatNumber(s.dmg))} · ${comma((1 / s.cd).toFixed(1))} đòn/giây · ${body}</p>`,
    `<p>${power}${burn}.</p>`,
    `<p><span style="color:var(--gold)">${skill.up ? '★ Lõi tướng · ' : ''}${skill.skill}:</span> ${skill.desc}</p>`,
    u ? aimHtml(u) : '',
    u ? `<p>${poolText(k)}</p>` : '',
  ].join('');
}

function poolText(k) {
  if (game.maxed(k)) return 'Đã có 3 sao nên không ra thêm trong ván này.';
  return `Trong bể còn ${game.left(k)}/${game.poolSize(k)} bản.`;
}

const gearHtml = x => `<span>${img(ICOURL[x])}${ITEMS[x].name}</span>`;

function heroButtons(u) {
  const strip = u.it.length
    ? `<button class="btn" id="strip">Tháo đồ<small>còn ${game.tools} kìm</small></button>`
    : '';
  return `<div class="pair">${strip}<button class="btn sell" id="sell">Bán +${game.price(u)}</button></div>`;
}

function aimHtml(u) {
  const buttons = Object.entries(AIMS).map(
    ([id, [name, desc]]) =>
      `<button class="tab" data-aim="${id}" aria-pressed="${(u.aim || 'first') === id}" title="Quái ${desc} trong tầm">${name}</button>`,
  );
  return `<div id="aims"><span>Đánh:</span>${buttons.join('')}</div>`;
}

// ---- trang bị đề xuất
// Món hoặc mảnh x có nằm trong ba món đề xuất của tướng k không
const fits = (k, x) => x && REC[k].some(y => y === x || (x.length === 1 && y.includes(x)));

// Tướng u có dùng được món đang chọn trong túi không, để hiện mũi tên xanh
function suits(u) {
  const size = dupSize(selectedItem);
  return size ? !game.whyNoCopy(u, size) : fits(u.k, game.bag[selectedItem]);
}

const REC_LABEL = { worn1: ', đang mang', have: ', có trong túi', can: ', ghép được ngay' };

function recommendState(item, u) {
  if (u?.it.includes(item)) return 'worn1';
  if (game.bag.includes(item)) return 'have';
  const pool = [...game.bag, ...(u?.it || [])];
  const canForge = [...item].every(part => {
    const i = pool.indexOf(part);
    if (i >= 0) pool.splice(i, 1);
    return i >= 0;
  });
  return canForge ? 'can' : '';
}

function recommendHtml(k, u) {
  const buttons = REC[k].map(y => {
    const state = recommendState(y, u);
    return `<button data-rec="${y}" class="${state}" aria-label="${ITEMS[y].name}${REC_LABEL[state] || ''}">${img(ICOURL[y])}<i>${img(ICOURL[y[0]])}${img(ICOURL[y[1]])}</i></button>`;
  });
  return `<div id="rec"><span>Đề xuất:</span>${buttons.join('')}</div>`;
}

// Tướng nào trong đội hợp với món này
function whoFits(x) {
  if (EMB[x] || SLOT.includes(x) || 're'.includes(x)) return '';
  const heroes = [...new Set(game.units.map(u => u.k))].filter(k => fits(k, x));
  if (!heroes.length) return '<p class="fitl">Chưa có tướng nào trong đội được đề xuất món này.</p>';
  const faces = heroes.map(k => `<img src="${URLS[k]}" alt="${HEROES[k].name}" title="${HEROES[k].name}">`);
  return `<p class="fitl">Hợp với: ${faces.join('')}</p>`;
}

// ---- trang bị trong túi
// Ô 'dup1', 'dup2' trong túi là máy sao chép nhỏ, lớn; ô khác trả về 0
const dupSize = item => (item === 'dup1' ? 1 : item === 'dup2' ? 2 : 0);

const dupHtml = size =>
  `<h3>${DUP_NAME[size]}, còn ${game.dups[size - 1]}</h3><p>Chạm hoặc kéo vào một tướng để nhận thêm một bản 1 sao của tướng đó. Chép được tướng từ 1 đến ${RULES.copyCost[size]} vàng. Đủ ba bản thì tự ghép sao.</p>`;

const toolHtml = () =>
  `<h3>Kìm tháo đồ, còn ${game.tools}</h3><p>Chạm hoặc kéo vào một tướng để tháo hết trang bị của tướng đó về túi. Vượt vòng thưởng 1-3, 2-7, 3-7 được thêm 1 cái.</p>`;

const itemHtml = x => (x.length > 1 ? fullItemHtml(x) : partHtml(x));

// Chỉ số cộng từ hai mảnh; hai mảnh giống nhau thì nhân đôi con số
function statText(x) {
  const list = [...new Set([...x].filter(c => BASIC.includes(c)).map(c => ITEMS[c].stat))];
  return list.map(v => (x[0] === x[1] ? v.replace(/\d+/g, n => n * 2) : v)).join(', ');
}

function fullItemHtml(x) {
  const stat = statText(x);
  const trait = TRAITS[EMB[x]];
  const levels = trait?.buff.map((b, i) => `(${trait.steps[i]}) ${b}`).join('. ');
  const use = SLOT.includes(x)
    ? `Đang có tác dụng. Bạn đặt được ${game.cap} tướng.`
    : 'Chạm vào tướng để trang bị.';
  return `<h3>${ITEMS[x].name}</h3>${stat && `<p>${capital(stat)}.</p>`}${trait ? `<p>${levels}.</p>` : ''}<p style="color:var(--gold)">${ITEMS[x].fx}.</p><p>${use}</p>${whoFits(x)}`;
}

function partHtml(x) {
  const recipes = [...PARTS].map(c => {
    const inBag = game.bag.some((y, i) => y === c && i !== selectedItem);
    const made = mix(x, c);
    return `<button ${inBag ? '' : 'class="no"'} data-mix="${c}" title="${ITEMS[made].fx}">${img(ICOURL[c])}=${img(ICOURL[made])}<span>${ITEMS[made].name}</span></button>`;
  });
  return `<h3>${ITEMS[x].name}</h3><p>${capital(ITEMS[x].stat)}. Chạm vào tướng để trang bị, hoặc ghép với mảnh khác trong túi:</p><div class="mix">${recipes.join('')}</div>${whoFits(x)}`;
}

// ---- vòng đang chơi
const foeHtml = (k, n, note = '') =>
  `<span class="foe">${img(URLS[k])}<span>${FOES[k].name}${n > 1 ? ` <b>x${n}</b>` : ''}${note}</span></span>`;

function marketHtml() {
  const pick = game.market[marketPick];
  if (!pick)
    return `<h3>${game.def.r} Vòng đi chợ</h3><p>Chọn một tướng miễn phí đang xoay trên bàn. Một tướng kèm máy sao chép, các tướng khác kèm một mảnh trang bị, trong đó 10% là ngọc. Tướng rẻ có thêm quà.${game.enc === 'chodem' ? ` Chợ đêm: còn được chọn ${game.market.length - 6} tướng.` : ''}</p>`;
  return `${heroHtml(pick.k)}<p style="color:var(--gold)">Tặng kèm ${pick.gift.map(giftText).join(', ')}.</p>`;
}

function fightHtml() {
  if (game.looting)
    return '<h3>Hết quái</h3><p>Rê chuột hoặc chạm vào quả cầu để nhặt. Quả vàng là tiền, quả xanh là tướng, quả tím là trang bị, quả lục là máy sao chép.</p>';
  const left = [...game.queue, ...game.foes];
  const count = {};
  for (const f of left) count[f.k] = (count[f.k] || 0) + 1;
  const list = Object.entries(count).map(([k, n]) => foeHtml(k, n));
  return `<h3>Còn ${left.length} quái</h3><div class="row">${list.join('')}</div>`;
}

function roundHtml() {
  if (game.doors)
    return `<h3>Giai đoạn ${game.st}</h3><p>Hãy chọn một trong ba cửa để biết bản đồ, biến dị và trùm sắp tới. Trên bàn vẫn là bản đồ cũ, qua cửa mới thì tướng tự dời sang ô hợp lệ gần nhất.</p>`;
  const { r, t, g, mut } = game.def;
  const list = g.map(([names, n]) => {
    const k = game.foe(names);
    return foeHtml(k, n, FOES[k].atk ? `<small>đòn ${damageLabel(FOES[k].at)}</small>` : '');
  });
  const mutants = mut?.map(q => `${MUTS[q].name} (${MUTS[q].desc})`).join(', ');
  return `<h3>${r} ${ROUND_NAME[t]}</h3><div class="row">${list.join(' ')}</div>${mut ? `<p class="mut">Biến dị: ${mutants}.</p>` : ''}${bossAhead() || `<p>${roundTip()}</p>`}`;
}

// Vô tận: nhắc trùm cuối giai đoạn và quà của cửa đang đi
function bossAhead() {
  const chosen = game.endless && !game.doors && game.path[game.st];
  if (!chosen) return '';
  const { name, note, tip } = FOES[chosen.boss];
  const prize = `Quà ${DOORS[chosen.door].name}: ${giftSum(chosen.gift)}.`;
  const hasHero = chosen.gift.some(([t]) => ['cost', 'crest', 'star3'].includes(t));
  if (game.def.t === 'boss')
    return `<p style="color:var(--gold)">Mẹo: ${tip}.</p><p>${name} ${note}.</p><p>${prize}${hasHero ? ' Nhớ chừa ô trống ở hàng chờ.' : ''}</p>`;
  if (game.def.t === 'farm') return '';
  return `<p style="color:var(--gold)">Trùm ${game.st}-6 là ${name}: ${note}. ${prize}</p>`;
}

function roundTip() {
  const { g, t, l } = game.def;
  const foes = g.map(([names]) => FOES[game.foe(names)]).filter(f => f.note);
  const notes = [...new Set(foes.map(f => `${f.name} ${f.note}`))];
  if (notes.length) return notes.join('. ') + '.';
  if (t === 'farm' && game.wave)
    return `${l} quái mang túi sáng, hạ được thì rơi quả cầu. Rê chuột tới để nhặt.`;
  if (game.units.length) return 'Kéo tướng lên bàn, hoặc chạm tướng rồi chạm ô trống.';
  return 'Bấm vào tướng trong cửa hàng để mua, rồi kéo lên bàn.';
}
