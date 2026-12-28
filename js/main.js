// Khởi động, màn hình chính và vòng lặp game.

const STEP = 1 / 60; // luật chơi luôn chạy bước cố định, nên tốc độ máy không ảnh hưởng kết quả

let lastTime = 0;
let pending = 0; // thời gian trận đấu chưa chạy
let sinceInfo = 0;
let lastPhase = 'prep';

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  if (!playing) return animateTitle(now);

  const running = !paused && $('modal').hidden;
  const fighting = game.phase === 'fight';
  if (running && fighting) {
    pending += dt * (game.looting ? 1 : speed);
    for (; pending >= STEP; pending -= STEP) game.step(STEP);
  }
  collectOrbs();
  playEffects();
  const rate = game.phase === 'fight' ? speed : 1;
  render(running ? dt * rate : 0);
  hudNums();
  if (game.phase === 'fight' && (sinceInfo += dt) > 0.25) {
    sinceInfo = 0;
    info();
    stats();
  }
  if (game.phase !== lastPhase) {
    lastPhase = game.phase;
    onPhaseChange();
  }
}

function onPhaseChange() {
  peek = false;
  if (game.phase === 'won' || game.phase === 'lost') {
    const won = game.phase === 'won';
    store(won ? game.endlessSave() : null);
    $('banner').className = '';
    sfx(won ? 'win' : 'leak');
    endDialog(won);
  } else if (game.phase !== 'fight') {
    if (game.phase === 'market') {
      marketPick = -1;
      banner('Vòng đi chợ', 'Chọn một tướng miễn phí');
    }
    if (!$('banner').className) toast(incomeText());
    commit();
  }
}

function incomeText() {
  const { base, interest, streak } = game.income;
  const chain = streak ? `, chuỗi ${game.streak} vòng +${streak}` : '';
  const gifts = giftList();
  return `+${base} vàng, lợi tức +${interest}${chain}${gifts && '. Nhặt: ' + gifts}`;
}

// ---- màn hình chính
let paintTitle = null; // hàm vẽ tranh bìa
let paintedAt = 0;

function animateTitle(now) {
  if (!paintTitle || now - paintedAt <= 80 || !$('modal').hidden) return;
  paintedAt = now;
  paintTitle(now / 1000);
}

function home() {
  playing = false;
  skin('viet');
  showBest();
  $('title').hidden = false;
  showContinue();
  fit();
}

function showBest() {
  $('best').textContent = best[mode]
    ? `Kỷ lục vô tận mức ${MODES[mode].name}: vòng ${Game.label(best[mode])}`
    : 'Thắng 4-7 để mở chế độ vô tận';
}

function showContinue() {
  $('cont').hidden = !saved;
  $('new').classList.toggle('go', !saved);
  if (!saved) return;
  const { name } = MODES[saved.mode || 'thuong'];
  $('cont').innerHTML =
    `Chơi tiếp<small>Vòng ${Game.label(saved.wave)}, mức ${name}, ${saved.hp} máu</small>`;
}

function setMode(id) {
  mode = id;
  showBest();
  for (const b of $('modes').children) b.setAttribute('aria-pressed', b.dataset.m === id);
}

// Vào ván mới, hoặc chơi tiếp từ bản lưu
function begin(save) {
  game = new Game(save || undefined, mode);
  if (save) for (const u of game.units) game.fresh(u);
  lastPhase = game.phase;
  selectedItem = marketPick = -1;
  selected = drag = hover = null;
  particles = [];
  beams = [];
  paused = false;
  lastNums = '';
  pointer = refusedOrb = null;
  drawPause();
  playing = true;
  $('title').hidden = true;
  fit();
  peek = !save; // ván mới: kỳ ngộ hiện trước, bảng chọn lõi chờ sau
  commit();
  peek = false;
  if (!save) meet();
}

// ---- bố cục
// Phóng bàn cờ to hết mức mà cả trang vẫn vừa khung hình
function fit() {
  const wide = innerWidth >= 1080;
  if (wide !== ($('stats').parentNode === $('side')))
    wide ? $('side').append($('stats')) : $('mapbox').after($('stats'));
  const gear = innerWidth >= 680 ? 74 : 0; // cột trang bị bên trái bản đồ, màn hẹp thì nằm dưới bản đồ
  const sidePadding = innerWidth <= 480 ? 32 : 24;
  const maxW = wide
    ? Math.min(1600, innerWidth) - 414 - gear
    : Math.min(784, innerWidth) - sidePadding - 20 - gear;
  const maxH = wide ? Math.max(336, innerHeight - 293) : Infinity;
  // Canvas vẽ sẵn ở số lần phóng nguyên rồi trình duyệt thu lại cho vừa khung, nên phóng lẻ mà điểm ảnh vẫn đều.
  const density = devicePixelRatio || 1;
  const zoom = Math.max(1, Math.min(maxW / BOARD_W, maxH / BOARD_H) * density);
  const whole = Math.floor(zoom);
  const exact = zoom - whole < 0.1; // gần số nguyên thì lấy số nguyên cho nét
  sharpness = exact ? whole : whole + 1;
  if (board.width !== BOARD_W * sharpness) {
    board.width = BOARD_W * sharpness;
    board.height = BOARD_H * sharpness;
  }
  board.style.imageRendering = exact ? 'pixelated' : 'auto';
  const scale = (exact ? whole : zoom) / density;
  board.style.width = BOARD_W * scale + 'px';
  // cột phải rộng 404, bản đồ to thì cả khung nới theo, hết chỗ thì cột phải nhường bớt
  const app = Math.min(innerWidth, Math.max(1280, Math.ceil(BOARD_W * scale) + 464 + gear));
  document.documentElement.style.setProperty('--app', app + 'px');
  const room = app - 60 - gear - BOARD_W * scale;
  document.documentElement.style.setProperty('--side', Math.min(404, Math.floor(room)) + 'px');
  board.style.height = BOARD_H * scale + 'px';
  if (playing) return;
  const pixel = innerWidth < 600 ? 2 : Math.max(2, Math.round(innerWidth / 420));
  paintTitle = poster($('poster'), Math.ceil(innerWidth / pixel), Math.ceil(innerHeight / pixel));
  paintTitle(lastTime / 1000);
}

// ---- khởi động
// state: trạng thái giữ lại khi trang được tải nóng trong Claude, bình thường không có
function boot(state) {
  $('modes').innerHTML = Object.entries(MODES)
    .map(([id, m]) => `<button data-m="${id}">${m.name}</button>`)
    .join('');
  $('book').innerHTML = img(BOOK_ICON);
  $('statbtn').innerHTML = img(CHART_ICON);
  drawSound();
  skin('viet');
  for (const k in state?.best) best[k] = Math.max(best[k] || 0, state.best[k]);
  saved = Game.upgrade(state?.save) || saved;
  setMode(mode);
  showContinue();
  onClick('modes', '[data-m]', el => {
    setMode(el.dataset.m);
    sfx('put');
  });
  $('new').onclick = () => {
    sfx('go');
    begin();
  };
  $('cont').onclick = () => {
    sfx('go');
    begin(saved);
  };
  addEventListener('resize', fit);
  fit();
  if (state?.playing && saved) begin(saved);
  requestAnimationFrame(loop);
  window.__game = () => game; // để thử nghiệm trong console
}

loadSprites()
  .then(() => {
    const hot = window.claude?.hot;
    hot?.snapshot?.(() => ({ save: saved, playing, best }));
    if (hot?.ready) hot.ready(boot);
    else boot(hot?.data);
  })
  .catch(e => {
    console.error(e);
    document.body.textContent = e.message;
  });
