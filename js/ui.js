loadSprites().then(() => {
const $ = id => document.getElementById(id), KEY = 'tugioi.save';
const URLS = Object.fromEntries(SPRITE_IDS.map(k => [k, spritePath(k)])); // ảnh trong HTML
const icon = (w, h, f) => sprite(w, h, f).toDataURL();
const COIN = icon(12, 12, t => { t.e(5.5, 5.5, 4, 4, '#f2c14e'); t.r(5, 3, 2, 5, '#fff0a8'); });
// Khung và nền đổi màu theo bối cảnh đang chơi
let skinOf = '';
function skin(c) {
  if (c === skinOf) return; skinOf = c; const N = '#10121e', m = (k, b = N) => blend(c, b, k), bg = m(.8), deep = m(.89), line = m(.52);
  const V = { bg, deep, mid: m(.73), panelc: m(.6), line, w: c, dim: blend(blend(c, '#ffffff', .72), '#e8dcc8', .35) }, U = { frame: frame(m(.85), c), panel: panel(m(.76), m(.5), m(.86)), slot: well(deep, line, m(.35)), pick: well(m(.6), '#ffcf5a', '#fff0a8'), rare: well(m(.68), '#e0a040', '#ffd97a'), btn: button(m(.2), m(.52), m(.74)), gold2: button('#fff6c4', '#ffcf5a', '#c07a28'), red: button('#ffa090', '#d8453f', '#84222e'), motif: motif(bg, m(.76), m(.72)), stand: icon(24, 8, t => { t.e(11.5, 3.5, 10, 2, m(.55)); }) };
  const S = document.documentElement.style; for (const k in V) S.setProperty('--' + k, V[k]); for (const k in U) S.setProperty('--' + k, `url(${U[k]})`);
}
skin('#4fb0a0');
const GIFT = { tool: ['kìm tháo đồ', ICOURL.tool], item: ['mảnh', ''], gold: ['vàng', COIN], xp: ['kinh nghiệm', icon(12, 12, t => { t.r(3, 5, 6, 2, '#7ff6ff'); t.r(5, 2, 2, 8, '#7ff6ff'); t.r(4, 3, 4, 6, '#48c8e8'); })], free: ['lượt đổi miễn phí', icon(12, 12, t => { t.r(2, 2, 8, 2, '#8fe07a'); t.r(8, 4, 2, 2, '#8fe07a'); t.r(2, 6, 2, 2, '#8fe07a'); t.r(2, 8, 8, 2, '#8fe07a'); })] };
const PAUSE = [0, 1].map(p => icon(14, 14, t => { if (p) for (let i = 0; i < 6; i++) t.r(4+i, 1+i, 1, 12-2*i, '#ffcf5a'); else { t.r(3, 2, 3, 10, '#fff6e2'); t.r(8, 2, 3, 10, '#fff6e2'); } }));
const BOOK = icon(14, 14, t => { t.r(1, 2, 12, 9, '#fff6e2'); t.r(6, 2, 2, 10, '#c9a37a'); t.r(1, 11, 12, 1, '#d8453f'); for (const x of [3, 9]) { t.r(x, 4, 2, 1, '#8a6a5a'); t.r(x, 6, 2, 1, '#8a6a5a'); t.r(x, 8, 2, 1, '#8a6a5a'); } });
const CHART = icon(14, 14, t => { t.r(2, 3, 9, 2, '#ff9a3c'); t.r(2, 6, 6, 2, '#a56bff'); t.r(2, 9, 10, 2, '#ffffff'); });
const SND = [0, 1].map(m => icon(14, 14, t => { t.r(1, 5, 3, 4, '#fdeccb'); t.r(4, 3, 2, 8, '#fdeccb'); t.r(6, 1, 1, 12, '#fdeccb'); if (m) { t.l(9, 5, 12, 8, '#ff7a6a'); t.l(12, 5, 9, 8, '#ff7a6a'); } else { t.r(9, 5, 1, 4, '#f2c14e'); t.r(11, 3, 1, 8, '#f2c14e'); } }));
const RI = { farm: icon(13, 13, t => { t.r(2, 3, 9, 3, '#d08a4a'); t.r(2, 7, 9, 4, '#94502c'); t.r(5, 5, 3, 3, '#f2c14e'); }), fight: icon(13, 13, t => { t.l(3, 9, 9, 2, '#eef6ff', 2); t.l(3, 2, 9, 9, '#cfd8e6', 2); t.r(2, 9, 2, 2, '#f2c14e'); t.r(9, 9, 2, 2, '#f2c14e'); }),
  market: icon(13, 13, t => { t.r(2, 2, 9, 3, '#ee5a4e'); t.r(4, 2, 2, 3, '#fff'); t.r(8, 2, 2, 3, '#fff'); t.r(3, 5, 1, 6, '#c98a4a'); t.r(9, 5, 1, 6, '#c98a4a'); t.r(3, 8, 7, 3, '#c98a4a'); }), boss: icon(13, 13, t => { t.r(3, 2, 7, 6, '#ffd9d0'); t.r(4, 8, 5, 3, '#ffd9d0'); t.r(4, 4, 2, 2, '#c22030'); t.r(7, 4, 2, 2, '#c22030'); t.r(6, 9, 1, 2, '#c22030'); }) };
const odds = l => { const o = ODDS[l], s = o.reduce((a, b) => a + b); return o.map(v => Math.round(v/s*100)); };
const RNAME = { farm: 'Farm quái lấy tài nguyên', fight: 'Vòng đánh', market: 'Vòng đi chợ', boss: 'Vòng trùm' };
const giftText = g => g[0] === 'item' ? ITEMS[g[1]].name : g[0] === 'hero' ? HEROES[g[1]].name : `${g[1]} ${GIFT[g[0]][0]}`;
const HEART = icon(13, 12, t => { t.e(3.5, 4, 2.5, 2.5, '#ff5a5f'); t.e(8.5, 4, 2.5, 2.5, '#ff5a5f'); for (let i = 0; i < 6; i++) t.r(1+i, 5+i, 11-2*i, 1, '#ff5a5f'); });
let peek = false, reel = 0, selI = -1, mode = 'thuong', prevGold = 0, buyM = -1, mt = 0, G = null, saved = null, sel = null, drag = null, speed = 1, paused = false, muted = false, bg = null, bgOf = '', parts = [], beams = [], shake = 0, hover = null, clock = 0, banT, toaT, playing = false;
try { saved = Game.upgrade(JSON.parse(localStorage.getItem(KEY))); muted = localStorage.getItem('tugioi.mute') === '1'; } catch {}
const store = s => { saved = s; try { s ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch {} };
let best = {}; try { best = JSON.parse(localStorage.getItem('tugioi.best')) || {}; } catch {}
const record = () => { if (!G.endless || G.wave <= (best[G.mode] || 0)) return false; best[G.mode] = G.wave; try { localStorage.setItem('tugioi.best', JSON.stringify(best)); } catch {} return true; };
const keep = () => { if (G.phase === 'prep' || G.phase === 'market') { if (record()) G.newBest = true; store(G.save()); } };

// ---- âm thanh 8-bit
let ac; const last = {};
function beep(f, d = .08, type = 'square', v = .05, to = f) {
  if (muted) return; try { ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t+d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t+d); o.connect(g).connect(ac.destination); o.start(); o.stop(t+d); } catch {}
}
const SFX = { buy: () => beep(520, .08, 'square', .05, 780), no: () => beep(160, .14, 'square', .05, 110), put: () => beep(300, .06, 'triangle', .1, 200), sell: () => beep(700, .1, 'square', .04, 350),
  star: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(beep, i*70, f, .12, 'square', .05)), hit: () => beep(220, .04, 'triangle', .05, 120), die: () => beep(180, .1, 'sawtooth', .03, 50), cast: () => beep(420, .16, 'sawtooth', .025, 900),
  leak: () => beep(140, .35, 'square', .08, 40), boss: () => [110, 104, 98].forEach((f, i) => setTimeout(beep, i*180, f, .2, 'sawtooth', .07)), win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => setTimeout(beep, i*120, f, .16, 'square', .05)), go: () => beep(330, .2, 'square', .05, 660) };
const sfx = (n, gap = 0) => { const t = performance.now(); if (t - (last[n]||-1e4) < gap) return; last[n] = t; SFX[n](); };

const toast = s => { $('toast').innerHTML = `<span>${s}</span>`; $('toast').className = 'on'; clearTimeout(toaT); toaT = setTimeout(() => $('toast').className = '', 2200); };
const banner = (a, b) => { $('banner').innerHTML = `<b>${a}</b>${b}`; $('banner').className = 'on'; clearTimeout(banT); banT = setTimeout(() => $('banner').className = '', 1700); };
const stars = n => '★'.repeat(n);
const nf = n => Math.round(n).toLocaleString('vi-VN');

// ---- bảng điều khiển
function draw() {
  const w = G.theme, fight = G.phase === 'fight';
  skin(w.color); const nF = G.field.length, cap = G.cap; $('count').innerHTML = `<img src="${ICOURL.dausi}" alt="">${nF}/${cap}`; $('count').className = nF > cap ? 'over' : nF < cap ? 'room' : ''; $('count').title = `Trên sân ${nF}, đặt được tối đa ${cap} tướng`; $('count').hidden = market0(); if (selI >= G.bag.length) selI = -1;
  const st = G.st, list = G.rounds(st), here = list.findIndex(r => r.r === G.def.r), market = G.phase === 'market';
  $('wave').textContent = G.def.r; $('track').innerHTML = list.map((r, i) => `<span class="${i < here ? 'past' : i === here ? 'now' : ''}" title="${r.r} ${RNAME[r.t]}"><img src="${RI[r.t]}" alt="${r.r} ${RNAME[r.t]}"></span>`).join('');
  hudNums();
  $('bench').innerHTML = Array.from({ length: RULES.bench }, (_, i) => { const u = G.units.find(u => u.b === i);
    return `<button data-b="${i}" class="${u && u === sel ? 'sel' : ''} ${u && fits(u.k, G.bag[selI]) ? 'fit' : ''}" aria-label="${u ? HEROES[u.k].name + ' ' + u.star + ' sao' : 'Ô chờ trống'}">${u ? `<img src="${URLS[u.k]}" alt="" draggable="false"><span class="stars">${stars(u.star)}</span><span class="worn">${u.it.map(x => `<img src="${ICOURL[x]}" alt="">`).join('')}</span>` : ''}</button>`; }).join('');
  $('bag').innerHTML = `<button data-i="tool" class="${selI === 'tool' ? 'sel' : ''}" aria-label="Kìm tháo đồ, còn ${G.tools}"><img src="${ICOURL.tool}" alt="" draggable="false"><em>${G.tools}</em></button>` + Array.from({ length: Math.max(8, G.bag.length) }, (_, i) => { const x = G.bag[i]; return x ? `<button data-i="${i}" class="${x.length > 1 ? 'full' : ''} ${selI === i ? 'sel' : ''}" aria-label="${ITEMS[x].name}"><img src="${ICOURL[x]}" alt="" draggable="false"></button>` : '<span></span>'; }).join('');
  const T = G.traits();
  $('perks').innerHTML = (G.enc ? `<button data-p="enc" class="${hover?.p === 'enc' ? 'sel' : ''}" aria-label="Kỳ ngộ ${ENCOUNTERS[G.enc].name}"><img src="${ICOURL[ENCOUNTERS[G.enc].ic]}" alt=""></button>` : '') + AUG_ROUNDS.map((r, i) => { const a = G.augs[i]; return a ? `<button data-p="${a}" style="--c:${TIER[AUGS[a].t].color}" class="${hover?.p === a ? 'sel' : ''}" aria-label="Lõi ${AUGS[a].name}"><img src="${augIcon(AUGS[a])}" alt=""></button>` : `<span title="Lõi nâng cấp ở ${r}">${r}</span>`; }).join('') + G.augs.slice(3).map(a => `<button data-p="${a}" style="--c:${TIER[AUGS[a].t].color}" class="${hover?.p === a ? 'sel' : ''}" aria-label="Lõi ${AUGS[a].name}"><img src="${augIcon(AUGS[a])}" alt=""></button>`).join('');
  $('odds').innerHTML = odds(G.lvl).map((v, i) => `<span style="--c:${COST_COLOR[i+1]}" title="Tướng ${i+1} vàng"><i></i>${v}%</span>`).join('');
  $('traits').innerHTML = Object.entries(TRAITS).map(([k, v]) => [k, v, v.steps]).filter(([k]) => T.n[k])
    .sort((a, b) => T.lv[b[0]] - T.lv[a[0]]).map(([k, v, s]) => `<button data-t="${k}" class="${T.lv[k] ? 'act' : ''}" style="--c:${v.color}" aria-label="${v.name} ${T.n[k]}" title="${v.name}"><img src="${ICOURL[k]}" alt="">${T.lv[k] ? `<span>${v.name}</span>` : ''}<span class="n">${T.n[k]}<i>/${s.find(x => x > T.n[k]) || s.at(-1)}</i></span></button>`).join('') || '<span style="color:var(--dim)">Đặt 2 tướng khác nhau cùng hệ để kích hoạt cộng hưởng.</span>';
  $('shop').innerHTML = G.shop.map((k, i) => { if (!k) return `<button class="gone" disabled aria-label="Đã mua"></button>`; const h = HEROES[k];
    return `<button data-s="${i}" class="${G.gold < h.cost ? 'poor' : ''} ${G.copies(k) >= 2 ? 'up' : ''}" style="--c:${COST_COLOR[h.cost]};--s:${WORLDS[h.world].color}"><span class="cost">${h.cost}</span><span class="pic"><img src="${URLS[k]}" alt="" draggable="false"></span><b>${h.name}</b><small>${h.tr.map(t => `<span><img src="${ICOURL[t]}" alt="">${TRAITS[t].name}</span>`).join('')}</small></button>`; }).join('');
  const max = G.lvl >= RULES.maxLvl;
  $('xp').innerHTML = `Cấp ${G.lvl}<small>${max ? 'Tối đa' : `${G.xp}/${G.need()} · 4 vàng`}</small>${max ? '' : `<span class="xpb"><u style="width:${G.xp/G.need()*100}%"></u></span>`}`; $('xp').disabled = max;
  $('reroll').innerHTML = `Đổi tướng<small>${G.free ? `Miễn phí x${G.free}` : '2 vàng'}</small>`;
  $('go').innerHTML = G.offer ? `Chọn lõi<small>${TIER[G.offer.t].name}</small>` : market ? (buyM >= 0 ? `Nhận tướng<small>${HEROES[G.market[buyM].k].name}</small>` : 'Đi chợ<small>Chọn 1 tướng</small>') : fight ? 'Đang đánh' : `Đánh ${G.def.r}<small>Trên bàn ${G.field.length}/${G.cap} tướng</small>`; $('go').disabled = fight || !G.offer && market && buyM < 0;
  info(); stats(); if (G.offer && !peek && $('modal').hidden) offer();
}
let nums = '';
const market0 = () => G.phase === 'market';
// ---- bảng thống kê, tắt mở lúc nào cũng được
let statOn = false, statTab = 'dmg', lastStat = '';
try { statOn = localStorage.getItem('tugioi.stat') === '1'; } catch {}
const TABS = { dmg: { name: 'Sát thương', parts: [['p', 'vật lý', '#ff9a3c'], ['m', 'phép', '#a56bff'], ['t', 'chuẩn', '#ffffff']] }, tank: { name: 'Chống chịu', parts: [['lp', 'mất vì vật lý', '#ff9a3c'], ['lm', 'mất vì phép', '#a56bff'], ['block', 'chặn được', '#8fa3c4']] }, heal: { name: 'Hồi phục', parts: [['heal', 'hồi máu', '#6fe06a'], ['shield', 'tạo khiên', '#7fdcff']] } };
function stats() {
  $('statbtn').setAttribute('aria-pressed', statOn); $('stats').hidden = !statOn; if (!statOn) return;
  const T = TABS[statTab], rows = Object.values(G.log || {}).map(l => [l, T.parts.reduce((a, q) => a + l[q[0]], 0)]).filter(a => a[1] >= .5).sort((a, b) => b[1]-a[1]), max = rows[0]?.[1] || 1;
  const s = `<div id="stabs">${Object.entries(TABS).map(([k, t]) => `<button class="tab" data-tab="${k}" aria-pressed="${k === statTab}">${t.name}</button>`).join('')}<span>${G.logOf ? 'Vòng ' + G.logOf : ''}</span></div><p>${T.parts.map(q => `<span><i style="background:${q[2]}"></i>${q[1]}</span>`).join('')}</p><div id="srows">${rows.map(([l, n]) => `<div class="sr" title="${l.k ? HEROES[l.k].name : 'Hiệu ứng hệ'}: ${T.parts.map(q => `${q[1]} ${nf(l[q[0]])}`).join(', ')}"><img src="${l.k ? URLS[l.k] : ICOURL.ulinh}" alt="${l.k ? HEROES[l.k].name : 'Hiệu ứng hệ'}"><span class="sb">${T.parts.map(q => `<i style="width:${l[q[0]]/max*100}%;background:${q[2]}"></i>`).join('')}</span><b>${nf(n)}</b></div>`).join('') || '<small>Chưa có số liệu. Bấm Đánh để bắt đầu.</small>'}</div>`;
  if (s === lastStat) return; lastStat = s; const y = $('srows')?.scrollTop || 0; $('stats').innerHTML = s; $('srows').scrollTop = y;
}
function hudNums() { const it = Math.min(G.maxInterest, G.gold/10|0), s = `${G.hp}|${G.gold}|${G.maxInterest}|${G.streak}`; if (s === nums) return; nums = s; $('hp').innerHTML = `<img src="${HEART}" alt="">${G.hp}<span id="life"><i style="width:${Math.min(100, G.hp/RULES.hp*100)}%"></i></span>`; $('fire').hidden = !G.streak; $('fire').innerHTML = `<img src="${ICOURL.phudong}" alt="">${G.streak}`; $('fire').title = `Chuỗi ${G.streak} vòng không mất máu, đang được thêm ${G.streakGold} vàng mỗi vòng`; $('gold').innerHTML = `<img src="${COIN}" alt="">${G.gold}<span id="lai" title="Lợi tức: mỗi 10 vàng được 1, tối đa ${G.maxInterest}">${Array.from({ length: G.maxInterest }, (_, i) => `<i class="${i < it ? 'on1' : ''}"></i>`).join('')}</span>`; document.querySelectorAll('#shop [data-s]').forEach(b => b.classList.toggle('poor', G.gold < HEROES[G.shop[b.dataset.s]]?.cost)); }
// ---- trang bị đề xuất
const fits = (k, x) => x && REC[k].some(y => y === x || x.length === 1 && y.includes(x));
const recState = (y, u) => u?.it.includes(y) ? 'worn1' : G.bag.includes(y) ? 'have' : (() => { const b = [...G.bag, ...(u?.it || [])]; return [...y].every(c => { const j = b.indexOf(c); if (j < 0) return false; b.splice(j, 1); return true; }); })() ? 'can' : '';
const recText = (k, u) => `<div id="rec"><span>Đề xuất:</span>${REC[k].map(y => { const s = recState(y, u); return `<button data-rec="${y}" class="${s}" aria-label="${ITEMS[y].name}${s === 'worn1' ? ', đang mang' : s === 'have' ? ', có trong túi' : s === 'can' ? ', ghép được ngay' : ''}"><img src="${ICOURL[y]}" alt=""><i><img src="${ICOURL[y[0]]}" alt=""><img src="${ICOURL[y[1]]}" alt=""></i></button>`; }).join('')}</div>`;
const fitText = x => { const l = [...new Map(G.units.filter(u => fits(u.k, x)).map(u => [u.k, u])).values()]; return EMB[x] || SLOT.includes(x) || 're'.includes(x) ? '' : `<p class="fitl">${l.length ? 'Hợp với: ' + l.map(u => `<img src="${URLS[u.k]}" alt="${HEROES[u.k].name}" title="${HEROES[u.k].name}">`).join('') : 'Chưa có tướng nào trong đội được đề xuất món này.'}</p>`; };
const augIcon = a => a.hero ? URLS[a.hero] : ICOURL[a.ic];
const dm = (t, n = '') => `<span style="color:${DMG[t].color}">${n}${n && ' '}${DMG[t].name}</span>`;
function heroText(k, u) {
  const h = HEROES[k], K = G.skillOf(k), s = G.stats(u || { k, star: 1 });
  return `<div class="top"><div><h3>${h.name} ${stars(u ? u.star : 1)}</h3><p>${h.tr.map(t => `<span style="color:${TRAITS[t].color}">${TRAITS[t].name}</span>`).join(' · ')}${h.tr.some(t => TRAITS[t].solo) ? ' (hệ riêng)' : ''}</p></div>${u ? `<div class="pair">${u.it.length ? `<button class="btn" id="strip">Tháo đồ<small>còn ${G.tools} kìm</small></button>` : ''}<button class="btn sell" id="sell">Bán +${G.price(u)}</button></div>` : ''}</div>${u?.it.length ? `<p class="gear">${u.it.map(x => `<span><img src="${ICOURL[x]}" alt="">${ITEMS[x].name}</span>`).join('')}</p>` : ''}${recText(k, u)}<p>Đòn đánh ${dm(h.type, nf(s.dmg))} · ${(1/s.cd).toFixed(1).replace('.', ',')} đòn/giây · ${h.hp ? `${nf(s.hp)} máu · ${s.ar} giáp · ${s.mr} kháng phép · chặn ${s.block} quái` : `tầm ${String(s.range).replace('.', ',')} ô`}</p><p>${K.sk ? `Kỹ năng gây sát thương ${dm(K.sk)}, 100% là ${nf(s.dmg*s.skill)}` : 'Kỹ năng không gây sát thương'}${k === 'rongcon' ? `. Đòn đánh đốt thêm sát thương ${dm('true')}` : ''}.</p><p><span style="color:var(--gold)">${K.up ? '★ Lõi tướng · ' : ''}${K.skill}:</span> ${K.desc}</p>${u ? `<div id="aims"><span>Đánh:</span>${Object.entries(AIMS).map(([a, [n, d]]) => `<button class="tab" data-aim="${a}" aria-pressed="${(u.aim || 'first') === a}" title="Quái ${d} trong tầm">${n}</button>`).join('')}</div>` : ''}`;
}
const stat = x => [...x].filter(c => x.length < 2 || BASIC.includes(c)).map(c => ITEMS[c].stat).filter((v, i, a) => a.indexOf(v) === i).map(v => x.length > 1 && x[0] === x[1] ? v.replace(/\d+/g, n => n*2) : v).join(', ');
function itemText() {
  if (selI === 'tool') return `<h3>Kìm tháo đồ, còn ${G.tools}</h3><p>Chạm hoặc kéo vào một tướng để tháo hết trang bị của tướng đó về túi. Vượt vòng thưởng 1-3, 2-7, 3-7 được thêm 1 cái.</p>`;
  const x = G.bag[selI], I = ITEMS[x]; if (x.length > 1) return `<h3>${I.name}</h3>${stat(x) ? `<p>${stat(x)[0].toUpperCase() + stat(x).slice(1)}.</p>` : ''}${EMB[x] ? `<p>${TRAITS[EMB[x]].buff.map((b, i) => `(${TRAITS[EMB[x]].steps[i]}) ${b}`).join('. ')}.</p>` : ''}<p style="color:var(--gold)">${I.fx}.</p>${SLOT.includes(x) ? `<p>Đang có tác dụng. Bạn đặt được ${G.cap} tướng.</p>` : '<p>Chạm vào tướng để trang bị.</p>'}${fitText(x)}`;
  return `<h3>${I.name}</h3><p>${I.stat[0].toUpperCase() + I.stat.slice(1)}. Chạm vào tướng để trang bị, hoặc ghép với mảnh khác trong túi:</p><div class="mix">${[...PARTS].map(c => { const j = G.bag.findIndex((y, n) => y === c && n !== selI), m = mix(x, c); return `<button ${j < 0 ? 'class="no"' : ''} data-mix="${c}" title="${ITEMS[m].fx}"><img src="${ICOURL[c]}" alt="">=<img src="${ICOURL[m]}" alt=""><span>${ITEMS[m].name}</span></button>`; }).join('')}</div>${fitText(x)}`;
}
let lastInfo = '';
function info() {
  let s;
  if (hover?.p) { const e = hover.p === 'enc', a = e ? ENCOUNTERS[G.enc] : AUGS[hover.p]; s = `<h3 style="color:${e ? 'var(--gold)' : TIER[a.t].color}">${a.name}</h3><p>${e ? 'Kỳ ngộ của ván này' : `Lõi nâng cấp bậc ${TIER[a.t].name}`}. ${a.desc}.</p>`; }
  else if (hover?.t) { const k = hover.t; s = `<h3>${TRAITS[k].name}</h3>` + TRAITS[k].buff.map((b, i) => `<p>${TRAITS[k].solo ? '' : TRAITS[k].steps[i] + ' tướng khác nhau: '}${b}.</p>`).join('') + `<p>Gồm: ${Object.values(HEROES).filter(h => h.tr.includes(k)).map(h => h.name).join(', ')}.</p>`; }
  else if (hover?.k) s = heroText(hover.k);
  else if (selI !== -1) s = itemText();
  else if (sel) s = heroText(sel.k, sel);
  else if (G.phase === 'market') { const m = G.market[buyM];
    s = m ? heroText(m.k) + (`<p style="color:var(--gold)">Tặng kèm ${m.gift.map(giftText).join(', ')}.</p>`) : `<h3>${G.def.r} Vòng đi chợ</h3><p>Chọn một tướng miễn phí đang xoay trên bàn. Tướng nào cũng kèm một mảnh, trong đó có một viên ngọc. Tướng rẻ có thêm quà.</p>`; }
  else if (G.phase === 'fight') {
    const c = {}; for (const f of [...G.queue, ...G.foes]) c[f.k] = (c[f.k]||0) + 1;
    s = `<h3>Còn ${G.queue.length + G.foes.length} quái</h3><div class="row">${Object.entries(c).map(([k, n]) => `<span class="foe"><img src="${URLS[k]}" alt=""><span>${FOES[k].name}${n > 1 ? ` <b>x${n}</b>` : ''}</span></span>`).join('')}</div>`;
  } else {
    const notes = [...new Set(G.def.g.map(([k]) => FOES[G.foe(k)]).filter(f => f.note).map(f => `${f.name} ${f.note}`))].join('. ');
    s = `<h3>${G.def.r} ${RNAME[G.def.t]}</h3><div class="row">${G.def.g.map(([q, n]) => [G.foe(q), n]).map(([k, n]) => `<span class="foe"><img src="${URLS[k]}" alt=""><span>${FOES[k].name}${n > 1 ? ` <b>x${n}</b>` : ''}${FOES[k].atk ? `<small>đòn ${dm(FOES[k].at)}</small>` : ''}</span></span>`).join(' ')}</div>${G.def.mut ? `<p class="mut">Biến dị: ${G.def.mut.map(q => `${MUTS[q].name} (${MUTS[q].desc})`).join(', ')}.</p>` : ''}<p>${notes ? notes + '.' : G.def.t === 'farm' && G.wave ? `${G.def.l} quái mang túi sáng, hạ được thì nhặt tài nguyên.` : G.units.length ? 'Kéo tướng lên bàn, hoặc chạm tướng rồi chạm ô trống.' : 'Bấm vào tướng trong cửa hàng để mua, rồi kéo lên bàn.'}</p>`;
  }
  if (s !== lastInfo) { lastInfo = s; $('info').innerHTML = s; }
}
function buy(i) { const r = G.buy(i); if (r === 'none') return; hover = null;
  if (r === 'gold') { toast('Không đủ vàng'); return sfx('no'); } if (r === 'full') { toast('Hàng chờ đã đầy, hãy bán bớt hoặc đưa tướng lên bàn'); return sfx('no'); }
  if (r === 'ok') sfx('buy'); if (sel && !G.units.includes(sel)) sel = null; keep(); draw(); }
function sell(u) { if (!u) return; G.sell(u); if (sel === u) sel = null; sfx('sell'); keep(); draw(); }
function doXp() { if (G.buyXp()) { sfx('buy'); keep(); draw(); } else if (G.lvl < RULES.maxLvl) { toast('Không đủ vàng'); sfx('no'); } }
function doRoll() { hover = null; G.lucky = false; if (G.reroll()) { if (G.lucky) toast('Vé đa sắc: lần đổi này không tốn vàng'); sfx('put'); keep(); draw(); } else { toast('Không đủ vàng'); sfx('no'); } }
function take() { const m = G.market[buyM]; if (!m) return;
  if (!G.pick(buyM)) { toast('Hàng chờ đã đầy, hãy bán bớt một tướng'); return sfx('no'); }
  buyM = -1; sel = null; sfx('star'); toast(`Nhận ${HEROES[m.k].name}${m.gift.map(x => ', ' + giftText(x)).join('')}`); phase = G.phase; keep(); draw(); }
function go() { if (G.offer) { peek = false; return offer(); } if (G.phase === 'market') return take(); if (G.phase !== 'prep') return; if (!G.field.length) { toast('Hãy đặt ít nhất một tướng lên bàn'); return sfx('no'); } if (G.field.length > G.cap) { toast(`Trên bàn đang ${G.field.length} tướng, chỉ được ${G.cap}. Hãy rút bớt về hàng chờ`); return sfx('no'); } keep(); sel = null; paused = false; G.start(); sfx('go'); draw(); }
$('shop').onclick = e => { const b = e.target.closest('[data-s]'); if (b) buy(+b.dataset.s); };
$('shop').onpointerover = e => { const b = e.target.closest('[data-s]'); if (e.pointerType === 'mouse' && b) { hover = { k: G.shop[b.dataset.s] }; info(); } };
$('shop').onpointerleave = () => { hover = null; info(); };
$('traits').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { hover = hover?.t === b.dataset.t ? null : { t: b.dataset.t }; info(); } };
$('perks').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { hover = hover?.p === b.dataset.p ? null : { p: b.dataset.p }; draw(); } };
const strip = u => { if (!u) return; if (!u.it.length) { toast('Tướng này chưa có trang bị'); sfx('no'); } else if (G.strip(u)) { toast('Đã tháo trang bị về túi'); sfx('sell'); keep(); } else { toast('Hết kìm tháo đồ. Vượt vòng thưởng để nhận thêm'); sfx('no'); } };
const wear = (i, u) => { const x = G.bag[i], had = G.cap; if (SLOT.includes(x)) { toast('Vương miện nằm trong túi là đã có tác dụng, không cần đeo'); return sfx('put'); } const n = u.it.length, old = [...u.it]; if (!G.equip(i, u)) { const j = u.it.find(y => y.length === 1), m = x.length === 1 && j ? mix(j, x) : x; toast(EMB[m] && (HEROES[u.k].tr.includes(EMB[m]) || u.it.includes(m)) ? `${HEROES[u.k].name} đã có hệ ${TRAITS[EMB[m]].name} rồi` : 'Mỗi tướng chỉ mang tối đa 3 trang bị'); return sfx('no'); } if (G.cap > had) { toast(`Hai viên ngọc ghép thành vương miện trong túi: đặt được ${G.cap} tướng!`); sfx('star'); return keep(); } const made = n === u.it.length; made ? sfx('star') : sfx('put'); toast(made ? `Ghép thành ${ITEMS[u.it.find((y, j) => y !== old[j]) || x].name}!` : `${HEROES[u.k].name} mang ${ITEMS[x].name}`); keep(); };
const forge = (i, j) => { const m = mix(G.bag[i], G.bag[j]); if (!G.forge(i, j)) return; sfx('star'); toast(SLOT.includes(m) ? `${ITEMS[m].name}: giờ đặt được ${G.cap} tướng!` : `Ghép thành ${ITEMS[m].name}!`); selI = G.bag.indexOf(m); keep(); };
$('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'sell') return sell(sel); if (b.dataset.rec) { const y = b.dataset.rec, q = `${ITEMS[y].name} = ${ITEMS[y[0]].name} + ${ITEMS[y[1]].name}. ${ITEMS[y].fx}`; return toast(q); } if (b.dataset.aim) { sel.aim = b.dataset.aim; sfx('put'); if (G.phase !== 'fight') keep(); return draw(); } if (b.id === 'strip') { strip(sel); return draw(); }
  if (b.dataset.mix) { const j = G.bag.findIndex((y, n) => y === b.dataset.mix && n !== selI); if (j < 0) { const m = mix(G.bag[selI], b.dataset.mix); toast(`${ITEMS[m].name}: ${ITEMS[m].fx}`); } else forge(selI, j); draw(); } };
$('xp').onclick = doXp; $('reroll').onclick = doRoll; $('go').onclick = go;
const pauseBtn = () => { paused = !paused; pauseIcon(); if (paused) toast('Đang tạm dừng'); };
$('pause').onclick = pauseBtn;
$('statbtn').onclick = () => { statOn = !statOn; lastStat = ''; try { localStorage.setItem('tugioi.stat', statOn ? '1' : '0'); } catch {} stats(); fit(); };
$('stats').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { statTab = b.dataset.tab; stats(); } };
$('speed').onclick = () => { speed = speed % 3 + 1; $('speed').textContent = 'x' + speed; };
const mute = () => $('sound').innerHTML = `<img src="${SND[+muted]}" alt="${muted ? 'Đang tắt tiếng' : 'Đang bật tiếng'}">`; mute();
$('sound').onclick = () => { muted = !muted; mute(); try { localStorage.setItem('tugioi.mute', muted ? '1' : '0'); } catch {} };
addEventListener('keydown', e => {
  if (!$('modal').hidden) { if (e.key === 'Escape' && $('close')) $('close').click(); return; }
  if (!playing || e.repeat || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase();
  if (k === 't') $('statbtn').click(); if (k === 'd') doRoll(); if (k === 'f') doXp(); if (k === 'e') sell(sel); if (k === ' ') { e.preventDefault(); G.phase === 'fight' ? pauseBtn() : go(); }
  if (k === 'escape') { sel = null; selI = -1; draw(); }
});

// ---- kéo thả và chạm
const cv = $('board'), g = cv.getContext('2d');
const cell = e => { const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX-r.left)/r.width*COLS), y = Math.floor((e.clientY-r.top)/r.height*ROWS); return x >= 0 && y >= 0 && x < COLS && y < ROWS ? { x, y } : null; };
const inside = (e, el) => { const r = el.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
const spot = e => { const c = cell(e); if (c) return c; for (const b of $('bench').children) if (inside(e, b)) return { b: +b.dataset.b }; return null; };
const unitAt = t => t && (t.b !== undefined ? G.units.find(u => u.b === t.b) : G.at(t.x, t.y));
const mpos = i => { const a = mt*.3 + i/G.market.length*6.283; return [COLS*T/2 + Math.cos(a)*92, ROWS*T/2 + 8 + Math.sin(a)*50]; };
const down = e => { if (e.button) return;
  if (G.phase === 'market' && cell(e)) { const r = cv.getBoundingClientRect(), x = (e.clientX-r.left)/r.width*COLS*T, y = (e.clientY-r.top)/r.height*ROWS*T; hover = sel = null; let b = 20; buyM = -1; G.market.forEach((m, i) => { const [a, c] = mpos(i), d = Math.hypot(a-x, c-6-y); if (d < b) { b = d; buyM = i; } }); if (buyM >= 0) sfx('put'); return draw(); }
  const sl = e.target.closest?.('[data-i]'), it = sl ? (sl.dataset.i === 'tool' ? 'tool' : +sl.dataset.i) : undefined;
  const t = it === undefined ? spot(e) : null, u = unitAt(t); drag = { u, it, x: e.clientX, y: e.clientY, t, on: false, id: e.pointerId }; hover = null; };
cv.addEventListener('pointerdown', down); $('bench').addEventListener('pointerdown', down); $('bag').addEventListener('pointerdown', down);
addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return;
  if (drag.it !== undefined && !drag.on && Math.hypot(e.clientX-drag.x, e.clientY-drag.y) > 7) { drag.on = true; selI = drag.it; sel = null; $('ghost').src = ICOURL[selI === 'tool' ? 'tool' : G.bag[selI]]; $('ghost').hidden = false; draw(); }
  if (drag.u && !drag.on && Math.hypot(e.clientX-drag.x, e.clientY-drag.y) > 7) { drag.on = true; sel = drag.u; $('ghost').src = URLS[sel.k]; $('ghost').hidden = false; $('sellzone').hidden = false; $('sellzone').textContent = `Thả vào đây để bán +${G.price(sel)} vàng`; draw(); }
  if (drag.on) { $('ghost').style.left = e.clientX+'px'; $('ghost').style.top = e.clientY+'px'; drag.at = cell(e); } });
const endDrag = () => { drag = null; $('ghost').hidden = true; $('sellzone').hidden = true; };
addEventListener('pointercancel', endDrag);
const place = (u, t) => { const err = G.move(u, t); if (err) { toast(err); sfx('no'); } else { sfx('put'); keep(); } };
addEventListener('pointerup', e => { if (!drag || drag.id !== e.pointerId) return; const d = drag; endDrag();
  if (d.it !== undefined) {
    if (d.on) { const u = unitAt(spot(e)), o = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]'), i = d.it; selI = -1;
      if (u) i === 'tool' ? strip(u) : wear(i, u); else if (o && i !== 'tool' && o.dataset.i !== 'tool' && +o.dataset.i !== i) { if (G.bag[i].length === 1 && G.bag[+o.dataset.i]?.length === 1) forge(i, +o.dataset.i); } }
    else { selI = selI === d.it ? -1 : d.it; sel = null; }
    return draw();
  }
  if (!G.units.includes(d.u)) d.u = null;
  if (!d.on && d.u && selI !== -1) { selI === 'tool' ? strip(d.u) : wear(selI, d.u); selI = -1; sel = d.u; return draw(); }
  selI = -1;
  if (d.on && d.u) { if (inside(e, $('shopbox'))) return sell(d.u); const t = spot(e); if (t) { place(d.u, t); sel = null; } }
  else if (d.t) { if (d.u) sel = sel === d.u ? null : d.u; else if (sel) { place(sel, d.t); sel = null; } }
  draw(); });
$('bench').onkeydown = e => { const b = e.target.closest('[data-b]'); if (b && e.key === 'Enter') { const u = unitAt({ b: +b.dataset.b }); sel = u; draw(); } };

// ---- vẽ bàn cờ
const D3 = ['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001001001','111101111101111','111101111001111'];
function digits(s, x, y, c) { s = String(s); x = Math.round(x - s.length*2); y = Math.round(y); for (const p of [[0, 1, '#1c1020'], [1, 0, '#1c1020'], [-1, 0, '#1c1020'], [0, -1, '#1c1020'], [0, 0, c]]) { g.fillStyle = p[2]; [...s].forEach((ch, i) => { if (ch === '+' || ch === '-') { g.fillRect(x+i*4+p[0], y+2+p[1], 3, 1); if (ch === '+') g.fillRect(x+i*4+1+p[0], y+1+p[1], 1, 3); return; } const m = D3[ch]; for (let j = 0; j < 15; j++) if (m[j] === '1') g.fillRect(x+i*4+j%3+p[0], y+(j/3|0)+p[1], 1, 1); }); } }
const PCOL = { k: '#e8f2ff', c: '#94562f', g: '#b07cff', a: '#6d7592', d: '#e2453f', b: '#58b8ff', r: '#ff3a4a', e: '#5a4884', x: '#f2c14e', t: '#ffe9a8', n: '#e8704a', m: '#9a80f0' };
let amb = [];
const AMB = { leaf: ['#d9e87a', 9, 6], dust: ['#fff0c4', 26, 2], star: ['#7ff6ff', 0, -4], mist: ['#ffffff', 7, 0], snow: ['#ffffff', 6, 16], ember: ['#ff9a3a', 4, -16], spore: ['#9dffb8', 3, -6], petal: ['#ffb0cc', 10, 9] };
function ambient(dt) { const [c, vx, vy] = AMB[LAND[G.map.th].fx]; for (const p of amb) { p.x = (p.x + (vx + Math.sin(clock+p.p)*5)*dt + 264) % 264; p.y = (p.y + vy*dt + 168) % 168; const a = Math.sin(clock*1.3+p.p); if (a < -.5) continue; g.globalAlpha = .45+.4*a; g.fillStyle = c; g.fillRect(p.x|0, p.y|0, a > .6 ? 2 : 1, 1 + (vy > 12)); g.globalAlpha = 1; } }
const px = v => v*T + T/2;
const spark = (x, y, n, cols, sp = 40, life = .4, up = 0) => { for (let i = 0; i < n && parts.length < 500; i++) { const a = Math.random()*6.28, v = sp*(.3+Math.random()*.7); parts.push({ x, y, vx: Math.cos(a)*v, vy: Math.sin(a)*v-up, t: life*(.5+Math.random()*.5), c: cols[Math.random()*cols.length|0], s: Math.random() < .4 ? 2 : 1 }); } };
const COLS_OF = { nothan: ['#f7d873', '#fff'], thosan: ['#7de35a', '#fff'], bang: ['#8ff0ff', '#fff'], tute: ['#ffcf4a', '#ff7b39'], tesla: ['#9dfcff', '#fff'], x9: ['#48f0ff', '#fff'], hiepsi: ['#fff', '#ffe9a8'], giong: ['#ff9a2e', '#ff4d2e'], thachsanh: ['#fff', '#f7d873'], tuongda: ['#d9b878', '#fff'], khien: ['#7ff6ff', '#fff'], nutuong: ['#ffcf4a', '#ff5a5f'], rongcon: ['#5fe0c0', '#ffcf4a'], cuagiap: ['#ff8a5a', '#fff'], bongma: ['#cfc4f8', '#fff'], daotac: ['#eef6ff', '#57915e'], tienca: ['#7fe0ff', '#fff'], cuongthi: ['#9dff9a', '#ffe88a'], ninja: ['#48f0ff', '#ff3f9c'], nguphu: ['#f4e6c4', '#fff'], phuthuy: ['#b07cff', '#ff9a3a'], kysi: ['#7dffb0', '#ff9a2e'], bocap: ['#7de35a', '#c24a80'], auco: ['#ffe9a8', '#ff8fb0'], thuytinh: ['#4fc4ea', '#fff'], tuthan: ['#c78cff', '#fff'], ra: ['#ffe27a', '#ff8a2e'], titan: ['#ff9fd2', '#48f0ff'], thomo: ['#ff9a2e', '#ffe27a'], thaylang: ['#7de35a', '#e8ffe0'], ech: ['#ff6f9c', '#5fcf5a'], yta: ['#7dffb0', '#fff'], cungxuong: ['#b57bff', '#efe6d0'], bastet: ['#7dffb0', '#fff'], kimquy: ['#ffd86a', '#fff'], kiemsi: ['#ff5a7a', '#ffe0e8'], thiensu: ['#ffe07a', '#fff'], camap: ['#e8f4fb', '#e2453f'], laclong: ['#4fc4ea', '#fff'], hientri: ['#ff8a2e', '#ffe27a'] };
const IMG = {}; for (const k in GIFT) { IMG[k] = new Image(); IMG[k].src = GIFT[k][1]; }
function events() {
  let redraw = false;
  for (const f of G.fx.splice(0)) { const x = px(f.x), y = px(f.y);
    if (f.t === 'hit') { spark(x, y, 3, COLS_OF[f.k]); sfx('hit', 60); }
    if (f.t === 'slash') { beams.push({ t: .12, m: .12, slash: 1, x, y, c: COLS_OF[f.k][0] }); sfx('hit', 60); }
    if (f.t === 'cast') { spark(x, y, 6, COLS_OF[f.k], 30, .4, 20); sfx('cast', 120); }
    if (f.t === 'num') parts.push({ num: f.n, x: x+Math.random()*8-4, y: y-10, vx: 0, vy: -18, t: .7, c: DMG[f.type].color });
    if (f.t === 'die') { spark(x, y, FOES[f.k].boss ? 60 : 9, FOES[f.k].boss ? ['#fff', '#f2c14e', '#ff7d5a'] : ['#fff', '#cfc3e0'], FOES[f.k].boss ? 90 : 45); sfx('die', 50); if (FOES[f.k].boss) shake = .5; }
    if (f.t === 'gold') parts.push({ num: '+' + (f.n || 1), coin: 1, x, y: y-14, vx: 0, vy: -14, t: .9, c: '#f2c14e' });
    if (f.t === 'loot') { spark(x, y, 24, ['#ffd23e', '#fff'], 50, .7, 20); toast('Nhặt được ' + giftText([f.g, f.v])); sfx('buy'); redraw = true; }
    if (f.t === 'down') { spark(x, y, 20, ['#fff', '#ff5a5f'], 50); toast(`${HEROES[f.k].name} gục ngã!`); sfx('leak', 150); }
    if (f.t === 'leak') { parts.push({ num: '-' + f.n, x: x-6, y: y-16, vx: 0, vy: -14, t: 1, c: '#ff5a5f' }); spark(x, y, 14, ['#ff5a5f', '#fff']); shake = .25; sfx('leak', 150); }
    if (f.t === 'ring') { beams.push({ t: .4, m: .4, ring: f.r*T, x, y, c: f.c }); if (f.snow) for (let i = 0; i < 26; i++) { const a = Math.random()*6.28, d = Math.random()*f.r*T; parts.push({ x: x+Math.cos(a)*d, y: y+Math.sin(a)*d-14, vx: 6, vy: 30, t: .6, c: '#fff', s: 1+(i&1) }); } }
    if (f.t === 'soul') { beams.push({ t: .3, m: .3, ring: T, x, y, c: '#cfc4f8' }); spark(x, y, 7, COLS_OF.bongma, 35, .5, 20); }
    if (f.t === 'wave') beams.push({ t: .7, m: .7, wave: 1, x: 0, y: 0 });
    if (f.t === 'sun') { beams.push({ t: .35, m: .35, sun: 1, x, y }); spark(x, y, 22, COLS_OF.tute, 60); }
    if (f.t === 'fire') for (let i = 0; i < 50; i++) { const a = i/50*6.28, v = f.r*T*2.2*(.6+Math.random()*.4); parts.push({ x, y, vx: Math.cos(a)*v, vy: Math.sin(a)*v, t: .45, c: ['#ffe27a', '#ff9a2e', '#ff4d2e'][i%3], s: 3 }); }
    if (f.t === 'zap') beams.push({ t: .25, m: .25, pts: f.pts.map(p => p.map(px)) });
    if (f.t === 'beam') beams.push({ t: .3, m: .3, ray: f.a, x, y, c: f.c });
    if (f.t === 'heal') for (let i = 0; i < 6; i++) parts.push({ x: x+Math.random()*18-9, y: y+Math.random()*8-4, vx: 0, vy: -22, t: .4+Math.random()*.4, c: i%2 ? '#6fe06a' : '#d8ffd0', s: 2 });
    if (f.t === 'line') beams.push({ t: .2, m: .2, line: f.to.map(px), x, y, c: f.c });
    if (f.t === 'star') { sfx('star'); if (f.u.b < 0) spark(px(f.u.x), px(f.u.y), 30, ['#f2c14e', '#fff'], 60); toast(`${HEROES[f.u.k].name} lên ${f.u.star} sao!`); redraw = true; }
    if (f.t === 'lvl') { toast(`Lên cấp ${G.lvl}: đặt được ${G.cap} tướng`); redraw = true; }
    if (f.t === 'boss') { banner(FOES[f.k].name, 'Trùm xuất hiện!'); sfx('boss'); shake = .4; }
    if (f.t === 'rage') banner('Quái nổi điên', 'Hết bị làm chậm, choáng, đẩy lùi và đánh càng lúc càng đau!');
    if (f.t === 'world') { banner(G.theme.land, G.endless ? `Giai đoạn ${G.st}. Biến dị: ${G.def.mut.map(q => MUTS[q].name).join(', ')}` : 'Bản đồ mới, đường đi đã đổi. Xếp lại đội nhé!'); redraw = true; }
  }
  if (redraw) draw();
}
const RED = {}, redOf = k => RED[k] ??= WHITE[k].map(s => { const c = mk(s.width, s.height), q = c.getContext('2d'); q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ff3a3a'; q.fillRect(0, 0, s.width, s.height); return c; });
const calm = matchMedia('(prefers-reduced-motion:reduce)');
function render(dt) {
  if (bgOf !== G.st) { bg = makeBg(G); bgOf = G.st; amb = Array.from({ length: 16 }, () => ({ x: Math.random()*264, y: Math.random()*168, p: Math.random()*6 })); } clock += dt; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  if (shake > 0) { shake -= dt; if (!calm.matches) g.translate(Math.round(Math.random()*3-1.5), Math.round(Math.random()*3-1.5)); }
  g.drawImage(bg, 0, 0);
  for (const [x, y] of bg.water) for (let i = 0; i < 2; i++) { const p = clock*.5 + x*1.7 + y*2.3 + i*3.1, a = Math.sin(p); if (a > 0) { g.fillStyle = bg.wave; g.fillRect(x*T+6+Math.round(((x*31+y*17+i*41+Math.floor(p/6.283)*13)%10)), y*T+7+(i*8+x*5)%11, 1+Math.round(a*3), 1); } }
  if (G.phase === 'market') { if (buyM < 0) mt += dt; g.fillStyle = '#0b0d18b8'; g.fillRect(0, 0, 264, 168);
    g.fillStyle = '#f2c14e'; for (let i = 0; i < 160; i++) { const a = i/160*6.283; if (i%4) g.fillRect(Math.round(132+Math.cos(a)*92), Math.round(102+Math.sin(a)*50), 2, 1); }
    const X = 114, Y = 66; g.fillStyle = '#8a5a34'; g.fillRect(X+2, Y+10, 2, 30); g.fillRect(X+32, Y+10, 2, 30); g.fillStyle = '#b5683a'; g.fillRect(X, Y+26, 36, 13); g.fillStyle = '#94502c'; g.fillRect(X, Y+36, 36, 3); for (let i = 0; i < 6; i++) { g.fillStyle = i%2 ? '#fbe9c6' : '#e2453f'; g.fillRect(X-3+i*7, Y+2, 7, 11); g.fillRect(X-2+i*7, Y+13, 5, 2); } g.fillStyle = '#f2c14e'; for (let i = 0; i < 5; i++) g.fillRect(X+5+i*6, Y+22, 4, 4);
    G.market.map((m, i) => [m, i, ...mpos(i)]).sort((a, b) => a[3]-b[3]).forEach(([m, i, x, y]) => { x = Math.round(x); y = Math.round(y); g.fillStyle = i === buyM ? '#fff' : COST_COLOR[HEROES[m.k].cost]; g.fillRect(x-10, y+6, 20, 4); g.drawImage(SPR[m.k], x-12, y-15 - (i === buyM ? 3 : 0)); m.gift.forEach((q, j) => { const X = x+5, Y = y-24+j*13; if (q[0] === 'item') g.drawImage(ICO[q[1]], X, Y); else { g.drawImage(IMG[q[0]], X, Y); digits(q[1], X+15, Y+4, '#fff'); } }); });
    parts = []; return; }
  const act = drag?.on ? drag.u : sel;
  if (act && !(G.phase === 'fight' && act.b < 0)) for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (G.open(x, y, act.k)) { g.fillStyle = drag?.at?.x === x && drag?.at?.y === y ? '#ffffffa0' : '#ffffff38'; g.fillRect(x*T+2, y*T+2, T-4, T-4); }
  const rc = act && (drag?.on ? drag.at : act.b < 0 ? act : null);
  if (rc) { const R = G.stats(act).range*T, X = px(rc.x), Y = px(rc.y); g.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { const a = i/90*6.283 + clock*.3; g.fillRect(Math.round(X+Math.cos(a)*R), Math.round(Y+Math.sin(a)*R), i%3 ? 1 : 2, 1); } }
  const ents = [];
  const [cx, cy] = G.castle, cs = SPR['c_' + G.map.th];
  for (const p of bg.tall) ents.push({ y: p.y+.35, f: () => g.drawImage(p.img, p.x, (p.y+1)*T-p.img.height) });
  ents.push({ y: cy+.45, f: () => { const X = Math.max(0, Math.min(cx*T-6, COLS*T-36)); g.drawImage(cs, X, (cy+1)*T-40); if (Math.random() < .2) spark(X+18, (cy+1)*T-10, 1, [G.theme.color, '#fff'], 14, .8, 14); } });
  for (const u of G.field) ents.push({ y: u.y+.3, f: () => {
    const fl = u.face < 0, bob = Math.sin(clock*3+u.id) > .3 ? 1 : 0, X = u.x*T + (u.act > 0 ? (fl ? -2 : 2) : 0), Y = u.y*T - 3; g.fillStyle = '#0004'; g.fillRect(u.x*T+5, u.y*T+19, 14, 3); if (u === sel) { g.fillStyle = '#f2c14e'; g.fillRect(u.x*T+3, u.y*T+20, 18, 3); }
    if (drag?.on && drag.u === u) g.globalAlpha = .35; const out = G.phase === 'fight' && u.hp === 0; if (out) g.globalAlpha = .3;
    g.drawImage(u.hurt > .06 && !out ? WHITE[u.k][+fl] : (fl ? FLIP : SPR)[u.k], 0, 0, 24, 24, X, Y+bob, 24, 24-bob); g.globalAlpha = 1;
    if (u.star > 1) for (let i = 0; i < u.star; i++) { const a = u.x*T+13-u.star*3+i*6, Y = u.y*T+19; g.fillStyle = '#1c1020'; g.fillRect(a-1, Y-3, 5, 3); g.fillRect(a, Y-4, 3, 5); g.fillStyle = u.star > 2 ? '#ffd23e' : '#e8f2ff'; g.fillRect(a, Y-2, 3, 1); g.fillRect(a+1, Y-3, 1, 3); }
    if (G.phase === 'fight' && u.hp > 0) { const w = Math.round(18*u.hp/u.max); g.fillStyle = '#1c1020'; g.fillRect(u.x*T+2, u.y*T-7, 20, 4); g.fillStyle = '#6fe06a'; g.fillRect(u.x*T+3, u.y*T-6, w, 2); if (u.sh > 0) { g.fillStyle = '#d5fbff'; g.fillRect(u.x*T+3, u.y*T-6, Math.min(18, Math.round(18*u.sh/u.max)), 1); } }
    if (fits(u.k, G.bag[selI])) { const a = u.x*T+8, b = u.y*T-11+Math.round(Math.sin(clock*7)*1.5); g.fillStyle = '#1c1020'; g.fillRect(a-1, b-1, 10, 6); g.fillRect(a+2, b+4, 4, 4); g.fillStyle = '#7dff6a'; g.fillRect(a, b, 8, 2); g.fillRect(a+1, b+2, 6, 1); g.fillRect(a+2, b+3, 4, 1); g.fillRect(a+3, b+4, 2, 2); }
    if (G.up(u.k)) { const a = u.x*T+20, b = u.y*T-2+Math.round(Math.sin(clock*3)); g.fillStyle = '#1c1020'; g.fillRect(a-3, b-1, 7, 3); g.fillRect(a-1, b-3, 3, 7); g.fillStyle = '#ffd23e'; g.fillRect(a-2, b, 5, 1); g.fillRect(a, b-2, 1, 5); }
    if (u.hard > 0) { g.strokeStyle = '#f7d873'; g.strokeRect(u.x*T+1.5, u.y*T-2.5, 21, 24); }
    if (G.phase === 'fight' && !out) { const m = Math.min(1, u.mana/G.stats(u).mana); g.fillStyle = '#1c1020'; g.fillRect(u.x*T+4, u.y*T+21, 16, 3); g.fillStyle = '#58b8ff'; g.fillRect(u.x*T+5, u.y*T+22, Math.round(14*m), 1); }
    (u.it || []).forEach((x, i) => { g.fillStyle = '#1c1020'; g.fillRect(u.x*T-1, u.y*T+1+i*7, 7, 7); g.fillStyle = x.length > 1 ? '#f2c14e' : '#7a6a72'; g.fillRect(u.x*T, u.y*T+2+i*7, 5, 5); [...x].forEach((c, j) => { g.fillStyle = PCOL[c]; g.fillRect(u.x*T+1+(x.length > 1 ? j*2 : 0), u.y*T+3+i*7, x.length > 1 ? 1+j : 3, 3); }); });
    if (u.stun > 0) for (let i = 0; i < 3; i++) { const a = clock*6+i*2.1; g.fillStyle = '#7ff6ff'; g.fillRect(u.x*T+12+Math.cos(a)*8|0, Y+2+Math.sin(a)*3|0, 2, 2); }
  } });
  for (const f of G.foes) ents.push({ y: f.y+.2, f: () => {
    const s = SPR[f.k], fl = f.face < 0, fly = f.e.fly, hop = f.stun > 0 ? 0 : Math.abs(Math.sin(clock*(fly ? 4 : 7)*Math.sqrt(f.e.spd)+f.id))*2, held = f.tank && !f.e.boss, X = Math.round(px(f.x)-s.width/2 + (f.lunge > 0 ? 3*f.face : 0) + (held ? f.id%3*2-2 : 0)), Y = Math.round(px(f.y)+9-s.height-(f.tank ? 0 : hop)-(fly ? 3 : 0) + (held ? f.id*5%9-4 : 0));
    g.fillStyle = '#0004'; const sw = s.width*.6|0; g.fillRect(Math.round(px(f.x)-sw/2), Math.round(px(f.y))+8, sw, 3);
    if (f.elite) { const R = redOf(f.k)[+fl]; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(R, X+a, Y+b); g.fillStyle = '#ffd23e'; const q = Math.round(px(f.x)); g.fillRect(q-3, Y-9, 7, 2); g.fillRect(q-3, Y-11, 1, 2); g.fillRect(q, Y-12, 1, 3); g.fillRect(q+3, Y-11, 1, 2); }
    g.drawImage(f.hit > .05 ? WHITE[f.k][+fl] : (fl ? FLIP : SPR)[f.k], X, Y);
    if (f.loot) { const a = Math.round(px(f.x)), b = Y-10+Math.round(Math.sin(clock*5)); g.fillStyle = '#1c1020'; g.fillRect(a-4, b-1, 8, 7); g.fillStyle = '#ffd23e'; g.fillRect(a-3, b, 6, 5); g.fillStyle = '#fff'; g.fillRect(a-2, b+1, 2, 2); }
    if (f.slow > 0 || f.dotT > 0) { g.fillStyle = f.dotT > 0 ? '#7de35a' : '#8ff0ff'; for (let i = 0; i < 3; i++) g.fillRect(X+((i*7+f.id*3+clock*9)%s.width|0), Y+s.height-2-((clock*12+i*5)%10|0), 1, 2); }
    if (f.stun > 0) for (let i = 0; i < 3; i++) { const a = clock*6+i*2.1; g.fillStyle = '#ffe27a'; g.fillRect(px(f.x)+Math.cos(a)*7|0, Y+Math.sin(a)*2|0, 2, 2); }
    if (f.sh > 0) { g.strokeStyle = '#7ff6ffb0'; g.strokeRect(X-.5, Y-.5, s.width+1, s.height+1); }
    if (f.hp < f.max || f.e.boss) { const w = f.e.boss ? 34 : 14, a = Math.round(px(f.x)-w/2), b = Math.max(1, Y-4); g.fillStyle = '#1c1020'; g.fillRect(a-1, b-1, w+2, f.e.boss ? 5 : 4); g.fillStyle = f.e.boss ? '#ff4d5a' : '#6fe06a'; g.fillRect(a, b, Math.ceil(w*Math.max(0, f.hp)/f.max), f.e.boss ? 3 : 2); }
  } });
  ents.sort((a, b) => a.y-b.y).forEach(e => e.f());
  if (!calm.matches) ambient(dt);
  for (const p of G.shots) { const X = Math.round(px(p.x)), Y = Math.round(px(p.y)-3), c = COLS_OF[p.k], n = p.k === 'x9' ? 9 : ['nothan', 'thosan', 'nguphu', 'cungxuong'].includes(p.k) ? 6 : 0;
    if (n) for (let i = 0; i < n; i++) { g.fillStyle = i < 2 ? c[1] : c[0]; g.fillRect(Math.round(X-Math.cos(p.a||0)*i), Math.round(Y-Math.sin(p.a||0)*i), p.big ? 2 : 1, p.big ? 2 : 1); }
    else { g.fillStyle = c[0]; g.fillRect(X-2, Y-1, 5, 3); g.fillRect(X-1, Y-2, 3, 5); g.fillStyle = c[1]; g.fillRect(X-1, Y-1, 2, 2); } }
  for (const b of beams) { b.t -= dt; const k = Math.max(0, b.t/b.m);
    if (b.wave) { const X = Math.round(284*(1-k)) - 10; for (let y = 0; y < 168; y += 2) { const o = X + Math.round(Math.sin(y*.12+clock*6)*4); g.fillStyle = '#4fc4ea66'; g.fillRect(o-14, y, 14, 2); g.fillStyle = '#e0faff'; g.fillRect(o, y, 2, 2); } }
    if (b.ring) { const R = b.ring*(1-k*.7); g.fillStyle = b.c; for (let i = 0; i < 120; i++) { const a = i/120*6.283; g.fillRect(Math.round(b.x+Math.cos(a)*R), Math.round(b.y+Math.sin(a)*R), 2, 2); } }
    if (b.sun) { const w = Math.ceil(16*k); g.fillStyle = '#ffcf4aa0'; g.fillRect(b.x-w/2|0, 0, w, b.y); g.fillStyle = '#fff3b8'; g.fillRect(b.x-w/6|0, 0, Math.ceil(w/3), b.y); }
    if (b.slash) { g.fillStyle = b.c; for (let i = -5; i <= 5; i++) g.fillRect(Math.round(b.x+i), Math.round(b.y-i*.8+(i*i)/8-2), 2, 2); }
    if (b.pts) for (let i = 1; i < b.pts.length; i++) { let [x0, y0] = b.pts[i-1]; const [x1, y1] = b.pts[i]; const n = 5; for (let j = 1; j <= n; j++) { const q = j === n ? 0 : 7, x = b.pts[i-1][0]+(x1-b.pts[i-1][0])*j/n+(Math.random()-.5)*q, y = b.pts[i-1][1]+(y1-b.pts[i-1][1])*j/n+(Math.random()-.5)*q, l = Math.ceil(Math.hypot(x-x0, y-y0)); for (let z = 0; z <= l; z++) { g.fillStyle = z%3 ? '#9dfcff' : '#fff'; g.fillRect(Math.round(x0+(x-x0)*z/(l||1)), Math.round(y0+(y-y0)*z/(l||1)), 2, 2); } x0 = x; y0 = y; } }
    if (b.line) { const [X, Y] = b.line, n = Math.ceil(Math.hypot(X-b.x, Y-b.y)); g.fillStyle = b.c; for (let i = 0; i <= n; i++) g.fillRect(Math.round(b.x+(X-b.x)*i/(n||1))-1, Math.round(b.y+(Y-b.y)*i/(n||1))-1, 3, 3); }
    if (b.ray !== undefined) { const w = Math.ceil(6*k); for (let i = 8; i < 300; i += 2) { const X = Math.round(b.x+Math.cos(b.ray)*i), Y = Math.round(b.y-2+Math.sin(b.ray)*i); g.fillStyle = b.c || '#48f0ff'; g.fillRect(X-(w>>1), Y-(w>>1), w, w); if (w > 2) { g.fillStyle = '#fff'; g.fillRect(X-(w>>2), Y-(w>>2), w>>1, w>>1); } } } }
  beams = beams.filter(b => b.t > 0);
  for (const p of parts) { p.t -= dt; p.x += p.vx*dt; p.y += p.vy*dt; if (p.num !== undefined) digits(p.num, p.x, p.y, p.c); else { g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); } }
  parts = parts.filter(p => p.t > 0);
}

// ---- vòng lặp
let prev = 0, acc = 0, tick = 0, phase = 'prep';
function loop(t) {
  requestAnimationFrame(loop); const dt = Math.min(.05, (t-prev)/1000 || 0); prev = t; if (!playing) { if (paint && t - painted > 80 && $('modal').hidden) { painted = t; paint(t/1000); } return; }
  const run = !paused && $('modal').hidden;
  if (run && G.phase === 'fight') { acc += dt*speed; while (acc >= 1/60) { acc -= 1/60; G.step(1/60); } }
  events(); render(run ? dt*(G.phase === 'fight' ? speed : 1) : 0); hudNums();
  if (G.phase === 'fight' && (tick += dt) > .25) { tick = 0; info(); stats(); }
  if (G.phase !== phase) { phase = G.phase; peek = false;
    if (phase === 'market') { buyM = -1; $('banner').className = ''; banner('Vòng đi chợ', 'Chọn một tướng miễn phí'); }
    if (phase === 'prep' || phase === 'market') { const i = G.income; if (!$('banner').className) { const got = G.got.length ? '. Nhặt: ' + G.got.map(giftText).join(', ') : ''; toast(`+${i.base} vàng, lợi tức +${i.interest}${i.streak ? `, chuỗi ${G.streak} vòng +${i.streak}` : ''}${got}`); } keep(); draw(); }
    if (phase === 'won' || phase === 'lost') { if (phase === 'won') store(G.endlessSave()); else store(null); $('banner').className = ''; phase === 'won' ? sfx('win') : sfx('leak'); end(phase === 'won'); } }
}
// ---- Kỳ ngộ và Lõi nâng cấp
function meet() {
  const E = ENCOUNTERS[G.enc], ks = Object.keys(ENCOUNTERS), show = (k, on) => { const e = ENCOUNTERS[k]; $('reel').className = on ? 'hit' : ''; $('reel').innerHTML = `<img src="${ICOURL[e.ic]}" alt=""><b>${e.name}</b>`; };
  $('card').innerHTML = `<h2>Kỳ ngộ</h2><div id="reel"></div><p id="tell" role="status">&nbsp;</p><button class="btn go close" id="close" disabled>Vào ván</button>`; $('modal').hidden = false;
  const land = () => { show(G.enc, true); const got = G.got.map(giftText).join(', '); $('tell').textContent = E.desc + '.' + (got ? ` Bạn nhận: ${got}.` : ''); $('close').disabled = false; sfx('star'); };
  $('close').onclick = () => { $('modal').hidden = true; draw(); };
  let n = calm.matches ? 0 : 14; clearTimeout(reel); const spin = () => { if (!n--) return land(); show(ks[Math.random()*ks.length|0]); beep(300 + n*12, .03, 'square', .02); reel = setTimeout(spin, 50 + (14-n)*9); }; n ? spin() : land();
}
function offer() {
  const o = G.offer, t = TIER[o.t]; $('modal').hidden = false;
  $('card').innerHTML = `<h2>Lõi nâng cấp ${G.def.r}</h2><p>Chọn 1 trong 3 lõi bậc <span style="color:${t.color}">${t.name}</span>. Hiệu lực đến hết ván. Lõi có hình tướng sẽ đổi hẳn kỹ năng của tướng đó.</p><div id="augs">${o.ids.map((id, i) => { const a = AUGS[id]; return `<div style="--c:${t.color}"><button data-a="${i}"><img src="${augIcon(a)}" alt=""><b>${a.name}</b><span>${a.desc}</span></button><button class="btn" data-r="${i}" ${o.left[i] ? '' : 'disabled'}>Đổi lõi<small>${o.left[i] ? `còn ${o.left[i]} lần` : 'hết lượt'}</small></button></div>`; }).join('')}</div><button class="btn close" id="close">Xem đội hình trước</button>`;
  $('augs').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.r) { if (G.redeal(+b.dataset.r)) { sfx('put'); keep(); offer(); } return; }
    const a = AUGS[G.offer.ids[+b.dataset.a]]; G.got = []; if (!G.choose(+b.dataset.a)) return; const got = G.got.map(giftText).join(', '); $('modal').hidden = true; sfx('star'); toast(`Lõi ${a.name}${got ? '. Nhận ' + got : ''}`); keep(); draw(); };
  $('close').onclick = () => { peek = true; $('modal').hidden = true; draw(); };
}
function end(won) {
  stats(); const team = G.field.length ? G.field : G.units; const best = Object.entries(G.dealt).sort((a, b) => b[1]-a[1]).map(([id]) => G.units.find(u => u.id == id)).find(Boolean);
  $('card').innerHTML = `<h2>${won ? 'Thành vẫn đứng vững!' : G.endless ? 'Vô tận kết thúc' : 'Thành đã vỡ'}</h2>${team.length ? `<div class="squad ${won ? '' : 'lose'}">${team.map(u => `<span class="${u === best ? 'mvp' : ''}"><img src="${URLS[u.k]}" alt="${HEROES[u.k].name}"><span class="stars">${stars(u.star)}</span></span>`).join('')}</div>` : ''}<p>${won ? `Bạn thắng mức ${MODES[G.mode].name} với ${G.hp} máu thành còn lại` : `Bạn trụ được đến vòng ${G.def.r}`}, hạ ${nf(G.kills)} quái.${best ? ` ${HEROES[best.k].name} gây nhiều sát thương nhất trận cuối.` : ''}${G.endless ? ` ${G.newBest ? 'Kỷ lục mới' : `Kỷ lục là ${Game.label(best[G.mode] || LAST)}`} ở mức ${MODES[G.mode].name}.` : ''}</p>${won ? '<p>Chơi tiếp vô tận thì giữ nguyên đội hình, thành hồi đầy máu, quái mạnh dần và mỗi giai đoạn có một biến dị.</p><button class="btn go" id="more" style="width:100%">Chơi tiếp vô tận<small>Bắt đầu từ 5-1</small></button>' : ''}
    ${won || G.endless ? '' : '<p style="margin-top:10px">Thử giữ vàng để có lợi tức, đặt tướng đỡ đòn ở đoạn đường có nhiều tướng bắn tới, và dùng pháp sư khi gặp quái giáp dày.</p>'}<button class="btn ${won ? '' : 'go'} close" id="again">${won ? 'Về màn hình chính' : 'Chơi lại'}</button>`;
  $('modal').hidden = false; if (won) $('more').onclick = () => { $('modal').hidden = true; sfx('go'); begin(saved); }; $('again').onclick = () => { $('modal').hidden = true; home(); };
}
function book() {
  const li = (k, c, n, s) => `<div style="--c:${c}"><img src="${URLS[k]}" alt=""><span><b>${n}</b><small>${s}</small></span></div>`;
  const text = `<h3>Cơ bản</h3><p>Mua tướng trong cửa hàng, kéo lên ô trống cạnh đường rồi bấm Đánh. Tướng đỡ đòn (có máu) thì đặt ngay trên đường để chặn quái, gục thì vòng sau hồi lại. Quái bay đi qua đầu tướng đỡ đòn. Tướng tự đánh, đầy thanh xanh thì tung kỹ năng. Quái chạm thành thì thành mất máu.</p>
  <p>Ba tướng giống nhau cùng sao tự ghép thành một tướng mạnh hơn. Cuối mỗi vòng đánh, cứ 10 vàng đang giữ được 1 vàng lợi tức, tối đa 5. Lên cấp để đặt thêm tướng, cao nhất là cấp 10.</p>
  <h3>Ba loại sát thương</h3><p>Sát thương ${dm('phys')} bị giáp cản, sát thương ${dm('magic')} bị kháng phép cản, còn sát thương ${dm('true')} không gì cản được nhưng không gây gấp đôi. Mỗi tướng ghi rõ đòn đánh và kỹ năng thuộc loại nào. Quái cũng có con đánh vật lý, con đánh phép, nên chọn tướng đỡ đòn có giáp hoặc kháng phép hợp với vòng sắp tới.</p>
  <h3>Chọn mục tiêu</h3><p>Chạm một tướng rồi chọn đánh con đầu, con cuối, con trâu nhất hoặc con yếu nhất trong tầm. Đổi được cả khi đang đánh.</p>
  <h3>Chuỗi thắng</h3><p>Các vòng đánh và vòng trùm liền nhau mà thành không mất máu tạo thành chuỗi: 2 hoặc 3 vòng thêm 1 vàng mỗi vòng, 4 vòng thêm 2, từ 5 vòng thêm 3. Mất máu là chuỗi về 0. Vòng farm không cộng chuỗi nhưng mất máu ở đó vẫn đứt.</p>
  <p>Nút biểu đồ ở thanh trên (phím T) mở bảng thống kê sát thương, chống chịu và hồi phục của từng tướng. Số liệu tính lại từ đầu mỗi khi bấm Đánh.</p>
  <h3>Giá tướng</h3><p>Tướng giá từ 1 đến 5 vàng, càng đắt càng mạnh. Cấp càng cao càng dễ gặp tướng đắt.</p>
  <div class="scroll"><table><tr><th>Cấp</th>${[1, 2, 3, 4, 5].map(c => `<th style="color:${COST_COLOR[c]}">${c} vàng</th>`).join('')}</tr>${Object.keys(ODDS).map(l => `<tr><th>${l}</th>${odds(l).map(v => `<td>${v}%</td>`).join('')}</tr>`).join('')}</table></div>
  <h3>Lõi nâng cấp</h3><p>Trước vòng 2-2, 3-2 và 4-2 bạn được chọn 1 trong 3 lõi. Mỗi lõi đổi được một lần. Lõi tướng tặng thêm tướng và đổi hẳn kỹ năng của tướng đó. Bậc Bạc, Vàng hay Đa sắc do ván đấu quyết định.</p>
  <div class="list">${Object.values(AUGS).map(a => `<div style="--c:${TIER[a.t].color}"><img src="${augIcon(a)}" alt="" style="width:36px;height:36px"><span><b>${a.name}</b><small>${a.desc}.</small></span></div>`).join('')}</div>
  <h3>Kỳ ngộ</h3><p>Mỗi ván mới bốc ngẫu nhiên một kỳ ngộ trước khi bắt đầu.</p>
  <div class="list">${Object.values(ENCOUNTERS).map(a => `<div style="--c:#f2c14e"><img src="${ICOURL[a.ic]}" alt="" style="width:36px;height:36px"><span><b>${a.name}</b><small>${a.desc}.</small></span></div>`).join('')}</div>
  <h3>Trang bị</h3><p>Quái mang túi sáng, trùm và phiên chợ cho mảnh trang bị. Hai mảnh ghép thành một món hoàn chỉnh, ghép trong túi hoặc ngay trên người tướng. Mỗi tướng mang tối đa 3 món. Muốn tháo phải dùng kìm, còn bán tướng thì đồ tự về túi.</p><p>Chạm một tướng để xem ba món đề xuất. Viền vàng là món có sẵn trong túi, viền xanh là ghép được ngay. Chọn một món trong túi thì tướng hợp với món đó có mũi tên xanh.</p><p>Ngọc đỏ và ngọc đen hiếm hơn. Ghép ngọc với mảnh thường ra ấn, người mang ấn được tính thêm hệ đó. Ghép hai viên ngọc với nhau ra vương miện. Vương miện chỉ cần nằm trong túi là thêm 1 chỗ đặt tướng, không phải đeo. Phiên chợ luôn có một viên ngọc.</p>
  <div class="scroll"><table><tr><th></th>${[...PARTS].map(c => `<th><img src="${ICOURL[c]}" alt="${ITEMS[c].name}"></th>`).join('')}</tr>${[...PARTS].map(a => `<tr><th><img src="${ICOURL[a]}" alt="${ITEMS[a].name}"></th>${[...PARTS].map(b => `<td><img src="${ICOURL[mix(a, b)]}" alt="${ITEMS[mix(a, b)].name}"></td>`).join('')}</tr>`).join('')}</table></div>
  <div class="list">${Object.entries(ITEMS).map(([k, i]) => `<div style="--c:${k.length > 1 ? '#f2c14e' : '#a9b0bd'}"><img src="${ICOURL[k]}" alt="" style="width:36px;height:36px"><span><b>${i.name}</b><small>${i.rare ? `Chỉ có từ lõi và kỳ ngộ. ${i.fx}.` : k.length > 1 ? `${ITEMS[k[0]].name} + ${ITEMS[k[1]].name}. ${i.fx}.` : i.stat[0].toUpperCase() + i.stat.slice(1) + '.'}</small></span></div>`).join('')}</div>
  <h3>Các vòng</h3><p>1-1 đến 1-3 là quái farm. Giai đoạn 2, 3, 4 có bảy vòng: đánh ở vòng 1, 2, 3, 5, 6, đi chợ ở vòng 4, quái rơi tài nguyên ở vòng 7. Trùm ở vòng 6. Riêng 4-7 là trùm cuối. Mỗi giai đoạn bốc ngẫu nhiên một bản đồ. Quái viền đỏ đội vương miện là quái tinh nhuệ, trâu hơn và lọt vào mất gấp đôi máu.</p>
  <h3>Chế độ vô tận</h3><p>Thắng 4-7 thì được chơi tiếp với đội hình đang có, thành hồi đầy máu. Mỗi giai đoạn vẫn có bảy vòng, bản đồ mới và một biến dị (từ giai đoạn 8 là hai). Mỗi vòng thứ 2 của giai đoạn được chọn thêm một lõi. Trận nào quá 90 giây thì quái nổi điên: hết bị làm chậm, choáng, đẩy lùi và đánh càng lúc càng đau. Kỷ lục lưu riêng cho từng mức khó.</p>${Object.values(MUTS).map(m => `<p>${m.name}: ${m.desc}.</p>`).join('')}
  <h3>Hệ</h3><p>Chỉ tính tướng khác nhau đang ở trên bàn.</p>${Object.values(TRAITS).map(c => `<p><span style="color:${c.color}">${c.name}:</span> ${c.solo ? c.buff[0] : c.buff.map((b, i) => `(${c.steps[i]}) ${b}`).join('. ')}.</p>`).join('')}
  <h3>Tướng</h3><div class="list">${Object.entries(HEROES).map(([k, h]) => li(k, WORLDS[h.world].color, `${h.name}, ${h.cost} vàng`, `${h.tr.map(t => TRAITS[t].name).join(' · ')}. ${h.skill}: ${h.desc}`)).join('')}</div>
  <h3>Quái</h3><div class="list">${Object.keys(FOES).map(k => li(k, WORLDS[FOES[k].w].color, FOES[k].name, `${FOES[k].boss ? 'Trùm' : 'Quái'}, ${FOES[k].atk ? `đòn ${dm(FOES[k].at)}, ` : ''}giáp ${FOES[k].armor}, kháng phép ${FOES[k].mr}, lọt vào mất ${FOES[k].leak} máu${FOES[k].note ? '. ' + FOES[k].note[0].toUpperCase() + FOES[k].note.slice(1) : ''}.`)).join('')}</div>`;
  // mỗi mục h3 thuộc một thẻ, mục không khai ở đây thì nằm trong thẻ Cách chơi
  const at = { 'Tướng': 'Tướng', 'Hệ': 'Hệ', 'Trang bị': 'Trang bị', 'Lõi nâng cấp': 'Lõi', 'Kỳ ngộ': 'Lõi', 'Quái': 'Quái' }, pages = {};
  for (const s of text.split(/(?=<h3>)/)) if (s.trim()) (pages[at[s.match(/<h3>(.*?)<\/h3>/)?.[1]] || 'Cách chơi'] ??= []).push(s);
  $('card').innerHTML = `<h2>Sổ tay</h2><div class="tabs">${['Cách chơi', 'Tướng', 'Hệ', 'Trang bị', 'Lõi', 'Quái'].map(k => `<button class="tab" data-page="${k}">${k}</button>`).join('')}</div><div id="page"></div><button class="btn go close" id="close">Đóng</button>`;
  const open = k => { $('page').innerHTML = pages[k].join(''); $('card').scrollTop = 0; for (const b of $('card').querySelectorAll('[data-page]')) b.setAttribute('aria-pressed', b.dataset.page === k); };
  $('card').querySelector('.tabs').onclick = e => { const b = e.target.closest('[data-page]'); if (b) open(b.dataset.page); }; open('Cách chơi');
  $('modal').hidden = false; $('close').onclick = () => $('modal').hidden = true;
}
$('book').innerHTML = `<img src="${BOOK}" alt="">`; $('statbtn').innerHTML = `<img src="${CHART}" alt="">`;
$('book').onclick = $('book2').onclick = book;

let paint = null, painted = 0;
function fit() {
  if (innerWidth >= 1080) $('side').append($('stats')); else $('stage').after($('stats')); // bảng thống kê theo bố cục
  const d = devicePixelRatio || 1, wide = innerWidth >= 1080, W = wide ? Math.min(1280, innerWidth) - 24 - 420 - 20 : Math.min(784, innerWidth) - (innerWidth <= 480 ? 32 : 24) - 20;
  const H = wide ? Math.max(336, innerHeight - 290) : 1e4, z = Math.min(W/264, H/168), k = d >= 2 ? z : Math.max(1, Math.floor(z*d)) / d; // màn nét cao thì không cần làm tròn
  cv.style.width = 264*k + 'px'; cv.style.height = 168*k + 'px';
  if (!playing) { const s = innerWidth < 600 ? 2 : Math.max(2, Math.round(innerWidth/420)); paint = poster($('poster'), Math.ceil(innerWidth/s), Math.ceil(innerHeight/s)); paint(prev/1000); }
}
addEventListener('resize', fit);
const showBest = () => { $('best').textContent = best[mode] ? `Kỷ lục vô tận mức ${MODES[mode].name}: vòng ${Game.label(best[mode])}` : 'Thắng 4-7 để mở chế độ vô tận'; };
const showCont = () => { $('cont').hidden = !saved; $('new').classList.toggle('go', !saved); if (saved) $('cont').innerHTML = `Chơi tiếp<small>Vòng ${Game.label(saved.wave)}, mức ${MODES[saved.mode || 'thuong'].name}, ${saved.hp} máu</small>`; };
function home() { playing = false; showBest(); $('title').hidden = false; showCont(); fit(); }
function begin(save) {
  selI = -1; G = new Game(save || undefined, mode); if (save) for (const u of G.units) G.fresh(u);
  phase = G.phase; buyM = -1; sel = drag = hover = null; parts = []; beams = []; paused = false; nums = ''; pauseIcon(); playing = true; peek = !save; $('title').hidden = true; fit(); keep(); draw(); peek = false; if (!save) meet();
}
$('modes').innerHTML = Object.entries(MODES).map(([k, m]) => `<button data-m="${k}">${m.name}</button>`).join('');
const pauseIcon = () => { $('pause').innerHTML = `<img src="${PAUSE[+paused]}" alt="">`; };
const setMode = m => { mode = m; showBest(); for (const b of $('modes').children) { b.setAttribute('aria-pressed', b.dataset.m === m); } }; setMode(mode);
$('modes').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { setMode(b.dataset.m); sfx('put'); } };
$('new').onclick = () => { sfx('go'); begin(); }; $('cont').onclick = () => { sfx('go'); begin(saved); };
const boot = d => { for (const k in d?.best || {}) best[k] = Math.max(best[k] || 0, d.best[k]); showBest(); saved = Game.upgrade(d?.save) || saved; showCont(); fit(); if (d?.playing && saved) begin(saved); requestAnimationFrame(loop); };
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ save: saved, playing, best }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
window.__game = () => G;
}).catch(e => { console.error(e); document.body.textContent = e.message; });
