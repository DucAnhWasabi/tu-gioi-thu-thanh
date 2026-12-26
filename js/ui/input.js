// Chuột, cảm ứng và bàn phím. Phần xử lý thật sự nằm ở actions.js.

const DRAG_DISTANCE = 7; // di quá ngần này điểm ảnh mới tính là kéo, chưa tới thì là chạm

// Gọi handler khi bấm vào phần tử con khớp selector
const onClick = (id, selector, handler) => {
  $(id).onclick = e => {
    const el = e.target.closest(selector);
    if (el) handler(el);
  };
};

// ---- các nút
onClick('shop', '[data-s]', el => buy(+el.dataset.s));
$('shop').onpointerover = e => {
  const el = e.target.closest('[data-s]');
  if (e.pointerType !== 'mouse' || !el) return;
  hover = { k: game.shop[el.dataset.s] };
  info();
};
$('shop').onpointerleave = () => {
  hover = null;
  info();
};
onClick('traits', '[data-t]', ({ dataset: { t } }) => {
  hover = hover?.t === t ? null : { t };
  info();
});
onClick('perks', '[data-p]', ({ dataset: { p } }) => {
  hover = hover?.p === p ? null : { p };
  draw();
});
onClick('stats', '[data-tab]', el => {
  statTab = el.dataset.tab;
  stats();
});
onClick('gear', '[data-u]', pickGear);
onClick('info', 'button', clickInfo);
$('xp').onclick = buyLevel;
$('reroll').onclick = reroll;
$('go').onclick = go;
$('pause').onclick = togglePause;
$('statbtn').onclick = toggleStats;
$('speed').onclick = nextSpeed;
$('sound').onclick = toggleSound;
$('book').onclick = $('book2').onclick = openHandbook;

// Các nút trong khung thông tin: bán, tháo đồ, món đề xuất, chọn mục tiêu, ghép mảnh
function clickInfo({ id, dataset: { rec, aim, mix: part } }) {
  if (id === 'sell') return sell(selected);
  if (rec) {
    const { name, fx } = ITEMS[rec];
    return toast(`${name} = ${ITEMS[rec[0]].name} + ${ITEMS[rec[1]].name}. ${fx}`);
  }
  if (aim) {
    selected.aim = aim;
    sfx('put');
    keep();
  } else if (id === 'strip') strip(selected);
  else if (part) {
    const other = game.bag.findIndex((x, i) => x === part && i !== selectedItem);
    if (other >= 0) forge(selectedItem, other);
    else {
      const { name, fx } = ITEMS[mix(game.bag[selectedItem], part)];
      toast(`${name}: ${fx}`);
    }
  } else return;
  draw();
}

// ---- phím tắt
const KEYS = {
  t: toggleStats,
  d: reroll,
  f: buyLevel,
  e: () => sell(selected),
  ' ': () => (game.phase === 'fight' && !game.looting ? togglePause() : go()),
  escape: () => {
    selected = null;
    selectedItem = -1;
    draw();
  },
};

addEventListener('keydown', e => {
  if (!$('modal').hidden) {
    if (e.key === 'Escape') $('close')?.click();
    return;
  }
  if (!playing || e.repeat || e.ctrlKey || e.metaKey) return;
  const key = e.key.toLowerCase();
  if (key === ' ') e.preventDefault();
  KEYS[key]?.();
});

$('bench').onkeydown = e => {
  const el = e.target.closest('[data-b]');
  if (!el || e.key !== 'Enter') return;
  selected = unitAt({ b: +el.dataset.b });
  draw();
};

// ---- con trỏ đang chỉ vào đâu
// Tọa độ con trỏ trên bàn cờ, tính theo ô (có phần lẻ)
function boardPoint(e) {
  const r = board.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * COLS, ((e.clientY - r.top) / r.height) * ROWS];
}

function cellAt(e) {
  const [x, y] = boardPoint(e).map(Math.floor);
  return x >= 0 && y >= 0 && x < COLS && y < ROWS ? { x, y } : null;
}

function inside(e, el) {
  const r = el.getBoundingClientRect();
  return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
}

// Ô trên bàn {x, y}, ô hàng chờ {b}, hoặc null
function spotAt(e) {
  const slot = [...$('bench').children].find(el => inside(e, el));
  return cellAt(e) || (slot ? { b: +slot.dataset.b } : null);
}

function unitAt(spot) {
  if (!spot) return null;
  return spot.b !== undefined ? game.units.find(u => u.b === spot.b) : game.at(spot.x, spot.y);
}

// Ô túi dưới con trỏ: số thứ tự, 'tool', 'dup1', 'dup2' hoặc undefined
function bagSlot(el) {
  const i = el?.closest?.('[data-i]')?.dataset.i;
  return i === undefined || isNaN(i) ? i : +i;
}

// ---- kéo thả và chạm
// drag = {unit | item: thứ đang cầm, from: ô bắt đầu, on: đã thành kéo chưa, over: ô đang rê qua}
for (const el of [board, $('bench'), $('bag')]) el.addEventListener('pointerdown', pressDown);
addEventListener('pointermove', pressMove);
addEventListener('pointerup', pressUp);
addEventListener('pointercancel', endDrag);
for (const type of ['pointerdown', 'pointermove']) addEventListener(type, trackPointer);
for (const type of ['pointerup', 'pointercancel'])
  addEventListener(type, e => {
    if (e.pointerType !== 'mouse') pointer = null; // nhấc ngón tay thì không còn chỉ vào đâu
  });

function pressDown(e) {
  if (e.button) return;
  const orbs = game.orbs.length;
  trackPointer(e);
  collectOrbs();
  if (game.orbs.length < orbs) return; // vừa nhặt quả cầu, không chọn tướng bên dưới
  if (game.phase === 'market' && cellAt(e)) return pressMarket(e);
  const item = bagSlot(e.target);
  const from = item === undefined ? spotAt(e) : null;
  drag = { item, from, unit: unitAt(from), x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
  hover = null;
}

// Chọn tướng gần con trỏ nhất trên vòng xoay phiên chợ
function pressMarket(e) {
  const [x, y] = boardPoint(e).map(v => v * T);
  hover = selected = null;
  marketPick = -1;
  let nearest = 20;
  game.market.forEach((_, i) => {
    const [mx, my] = marketSpot(i);
    const d = Math.hypot(mx - x, my - 6 - y);
    if (d < nearest) {
      nearest = d;
      marketPick = i;
    }
  });
  if (marketPick >= 0) sfx('put');
  draw();
}

function pressMove(e) {
  if (!drag || drag.id !== e.pointerId) return;
  const far = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > DRAG_DISTANCE;
  if (!drag.on && far && (drag.unit || drag.item !== undefined)) beginDrag();
  if (!drag.on) return;
  $('ghost').style.left = e.clientX + 'px';
  $('ghost').style.top = e.clientY + 'px';
  drag.over = cellAt(e);
}

function beginDrag() {
  drag.on = true;
  if (drag.unit) {
    selected = drag.unit;
    $('ghost').src = URLS[selected.k];
    $('sellzone').hidden = false;
    $('sellzone').textContent = `Thả vào đây để bán +${game.price(selected)} vàng`;
  } else {
    selectedItem = drag.item;
    selected = null;
    $('ghost').src = ICOURL[typeof drag.item === 'string' ? drag.item : game.bag[drag.item]];
  }
  $('ghost').hidden = false;
  draw();
}

function endDrag() {
  drag = null;
  $('ghost').hidden = true;
  $('sellzone').hidden = true;
}

function pressUp(e) {
  if (!drag || drag.id !== e.pointerId) return;
  const done = drag;
  endDrag();
  if (done.item !== undefined) dropItem(done, e);
  else dropUnit(done, e);
  draw();
}

function useItem(item, u) {
  if (item === 'tool') strip(u);
  else if (dupSize(item)) copyHero(u, dupSize(item));
  else wear(item, u);
}

function dropItem({ item, on }, e) {
  if (!on) {
    selectedItem = selectedItem === item ? -1 : item;
    selected = null;
    return;
  }
  selectedItem = -1;
  const under = document.elementFromPoint(e.clientX, e.clientY);
  const u = gearUnit(under) || unitAt(spotAt(e));
  if (u) return useItem(item, u);
  const other = bagSlot(under);
  const isPart = i => game.bag[i]?.length === 1;
  if (other !== item && isPart(item) && isPart(other)) forge(item, other);
}

function dropUnit({ unit, from, on }, e) {
  const u = game.units.includes(unit) ? unit : null; // có thể vừa bị ghép mất
  if (!on && u && selectedItem !== -1) {
    useItem(selectedItem, u);
    selectedItem = -1;
    selected = u;
    return;
  }
  selectedItem = -1;
  if (on && u) {
    if (inside(e, $('shopbox'))) return sell(u);
    const to = spotAt(e);
    if (!to) return;
    place(u, to);
    selected = null;
  } else if (from && u) selected = selected === u ? null : u;
  else if (from && selected) {
    place(selected, from);
    selected = null;
  }
}
