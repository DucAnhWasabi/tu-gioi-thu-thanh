// Thao tác của người chơi: gọi luật chơi, rồi báo kết quả bằng chữ, tiếng và vẽ lại.

function buy(i) {
  const result = game.buy(i);
  if (result === 'none') return;
  hover = null;
  if (result === 'gold') return refuse('Không đủ vàng');
  if (result === 'full') return refuse('Hàng chờ đã đầy, hãy bán bớt hoặc đưa tướng lên bàn');
  if (result === 'ok') sfx('buy');
  if (selected && !game.units.includes(selected)) selected = null; // vừa ghép vào tướng khác
  commit();
}

// Lưu ván rồi vẽ lại
function commit() {
  keep();
  draw();
}

function sell(u) {
  if (!u) return;
  game.sell(u);
  if (selected === u) selected = null;
  sfx('sell');
  commit();
}

function buyLevel() {
  if (game.buyXp()) {
    sfx('buy');
    commit();
  } else if (game.lvl < RULES.maxLvl) refuse('Không đủ vàng');
}

function reroll() {
  hover = null;
  game.lucky = false;
  if (!game.reroll()) return refuse('Không đủ vàng');
  if (game.lucky) toast('Vé đa sắc: lần đổi này không tốn vàng');
  sfx('put');
  commit();
}

function place(u, to) {
  const reason = game.move(u, to);
  if (reason) return refuse(reason);
  sfx('put');
  keep();
}

// Nút chính: chọn lõi, nhận tướng ở chợ, hoặc bắt đầu đánh
function go() {
  if (game.doors) {
    peek = false;
    return chooseDoor();
  }
  if (game.offer) {
    peek = false;
    return offer();
  }
  if (game.phase === 'market') return takeMarketPick();
  if (game.looting) return game.collectAll();
  if (game.phase !== 'prep') return;
  const n = game.field.length;
  if (!n) return refuse('Hãy đặt ít nhất một tướng lên bàn');
  if (n > game.cap) return refuse(`Trên bàn đang ${n} tướng, chỉ được ${game.cap}. Hãy rút bớt về hàng chờ`);
  keep();
  selected = null;
  paused = false;
  game.start();
  sfx('go');
  draw();
}

function takeMarketPick() {
  const pick = game.market[marketPick];
  if (!pick) return;
  if (!game.pick(marketPick)) return refuse('Hàng chờ đã đầy, hãy bán bớt một tướng');
  marketPick = -1;
  selected = null;
  sfx('star');
  const again = game.phase === 'market' && lastPhase === 'market' ? '. Chọn thêm một tướng nữa' : '';
  toast(`Nhận ${[HEROES[pick.k].name, ...pick.gift.map(giftText)].join(', ')}${again}`);
  lastPhase = game.phase;
  commit();
}

// ---- trang bị
function strip(u) {
  if (!u) return;
  if (!u.it.length) return refuse('Tướng này chưa có trang bị');
  if (!game.strip(u)) return refuse('Hết kìm tháo đồ. Vượt vòng thưởng để nhận thêm');
  toast('Đã tháo trang bị về túi');
  sfx('sell');
  keep();
}

// Dùng máy sao chép lên tướng u
function copyHero(u, size) {
  const reason = game.copyHero(u, size);
  if (reason) return refuse(reason);
  toast(`Đã chép thêm một bản ${HEROES[u.k].name}`);
  sfx('buy');
  if (selected && !game.units.includes(selected)) selected = null; // vừa ghép vào tướng khác
  keep();
}

// Đeo món thứ i trong túi cho tướng u
function wear(i, u) {
  const item = game.bag[i];
  const cap = game.cap;
  const before = [...u.it];
  if (SLOT.includes(item)) {
    toast('Vương miện nằm trong túi là đã có tác dụng, không cần đeo');
    return sfx('put');
  }
  if (!game.equip(i, u)) return refuse(whyNotWear(item, u));
  if (game.cap > cap) {
    toast(`Hai viên ngọc ghép thành vương miện trong túi: đặt được ${game.cap} tướng!`);
    sfx('star');
  } else if (u.it.length === before.length) {
    const made = u.it.find((x, j) => x !== before[j]) || item;
    toast(`Ghép thành ${ITEMS[made].name}!`);
    sfx('star');
  } else {
    toast(`${HEROES[u.k].name} mang ${ITEMS[item].name}`);
    sfx('put');
  }
  keep();
}

function whyNotWear(item, u) {
  const part = u.it.find(x => x.length === 1);
  const made = item.length === 1 && part ? mix(part, item) : item;
  const trait = EMB[made];
  if (trait && (HEROES[u.k].tr.includes(trait) || u.it.includes(made)))
    return `${HEROES[u.k].name} đã có hệ ${TRAITS[trait].name} rồi`;
  return 'Mỗi tướng chỉ mang tối đa 3 trang bị';
}

// Ghép hai mảnh i, j trong túi
function forge(i, j) {
  const made = mix(game.bag[i], game.bag[j]);
  if (!game.forge(i, j)) return;
  const { name } = ITEMS[made];
  sfx('star');
  toast(SLOT.includes(made) ? `${name}: giờ đặt được ${game.cap} tướng!` : `Ghép thành ${name}!`);
  selectedItem = game.bag.indexOf(made);
  keep();
}

// ---- cài đặt
function togglePause() {
  paused = !paused;
  drawPause();
  if (paused) toast('Đang tạm dừng');
}

function drawPause() {
  $('pause').innerHTML = img(PAUSE_ICON[+paused]);
}

function toggleSound() {
  muted = !muted;
  drawSound();
  memory.set('mute', muted ? '1' : '0');
}

function drawSound() {
  $('sound').innerHTML = img(SOUND_ICON[+muted], muted ? 'Đang tắt tiếng' : 'Đang bật tiếng');
}

function toggleStats() {
  statsOpen = !statsOpen;
  memory.set('stat', statsOpen ? '1' : '0');
  drawTraits(); // mở bảng thì hệ thu gọn lại nhường chỗ
  if (statsOpen) stats();
  slideStats();
  stats();
}

function nextSpeed() {
  speed = (speed % 3) + 1;
  $('speed').textContent = 'x' + speed;
}
