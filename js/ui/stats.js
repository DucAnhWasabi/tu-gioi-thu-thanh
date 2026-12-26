// Bảng thống kê trận đánh, tắt mở lúc nào cũng được. Số liệu do Battle.note() ghi vào game.log.

let statTab = 'dmg';
let lastStats = '';

// parts: [khóa trong game.log, tên, màu]
const STAT_TABS = {
  dmg: {
    name: 'Sát thương',
    parts: [
      ['p', 'vật lý', '#ff9a3c'],
      ['m', 'phép', '#a56bff'],
      ['t', 'chuẩn', '#ffffff'],
    ],
  },
  tank: {
    name: 'Chống chịu',
    parts: [
      ['lp', 'mất vì vật lý', '#ff9a3c'],
      ['lm', 'mất vì phép', '#a56bff'],
      ['block', 'chặn được', '#8fa3c4'],
    ],
  },
  heal: {
    name: 'Hồi phục',
    parts: [
      ['heal', 'hồi máu', '#6fe06a'],
      ['shield', 'tạo khiên', '#7fdcff'],
    ],
  },
};

function stats() {
  $('statbtn').setAttribute('aria-pressed', statsOpen);
  if (!statsSlide) $('stats').hidden = !statsOpen;
  arrangeSide();
  if (!statsOpen) return;
  const html = statsHtml();
  if (html === lastStats) return;
  lastStats = html;
  const scroll = $('srows')?.scrollTop || 0;
  $('stats').innerHTML = html;
  $('srows').scrollTop = scroll;
}

// Màn rộng: cột phải cao có hạn. Khi hệ và túi đồ chiếm nhiều chỗ, bảng thống kê và khung thông tin
// không đứng chung được thì bảng thống kê được ưu tiên, còn khung thông tin chỉ hiện lúc đang xem một thứ cụ thể.
const SIDE_NEED = { viewing: 252, idle: 360 }; // còn ngần này chiều cao thì hiện cả hai

function arrangeSide() {
  const side = $('side');
  const room = side.clientHeight - $('mid').offsetHeight - $('bag').offsetHeight - 16;
  const viewing = hover?.k || hover?.t || hover?.p || selected || selectedItem !== -1 || marketPick >= 0;
  side.classList.toggle(
    'tight',
    innerWidth >= 1080 && !$('stats').hidden && room < SIDE_NEED[viewing ? 'viewing' : 'idle'],
  );
  side.classList.toggle('viewing', !!viewing);
}

// Trượt bảng vào từ mép phải màn hình, hoặc đi ra mép phải khi tắt. Bấm giữa chừng thì quay đầu.
let statsSlide = null;

function slideStats() {
  const el = $('stats');
  if (statsSlide) return statsSlide.reverse();
  if (calm.matches) return;
  el.hidden = false;
  const { left, height } = el.getBoundingClientRect();
  const away = {
    transform: `translateX(${Math.ceil(innerWidth - left)}px)`,
    marginBottom: `${-Math.round(height) - 8}px`, // nhường chỗ dần cho các khung bên dưới
  };
  statsSlide = el.animate([away, { transform: 'none', marginBottom: '0px' }], {
    duration: 650,
    easing: 'cubic-bezier(0.4, 0.1, 0.2, 1)',
    fill: 'both',
    direction: statsOpen ? 'normal' : 'reverse',
  });
  statsSlide.onfinish = () => {
    el.hidden = !statsOpen;
    statsSlide.cancel();
    statsSlide = null;
    arrangeSide();
  };
}

function statsHtml() {
  const { parts } = STAT_TABS[statTab];
  const rows = Object.values(game.log || {})
    .map(log => ({ log, sum: parts.reduce((a, [key]) => a + log[key], 0) }))
    .filter(row => row.sum >= 0.5)
    .sort((a, b) => b.sum - a.sum);
  const max = rows[0]?.sum || 1;

  const tabs = Object.entries(STAT_TABS)
    .map(([k, t]) => `<button class="tab" data-tab="${k}" aria-pressed="${k === statTab}">${t.name}</button>`)
    .join('');
  const legend = parts
    .map(([, name, color]) => `<span><i style="background:${color}"></i>${name}</span>`)
    .join('');
  const lines = rows.map(({ log, sum }) => {
    const name = log.k ? HEROES[log.k].name : 'Hiệu ứng hệ';
    const detail = parts.map(([key, label]) => `${label} ${formatNumber(log[key])}`).join(', ');
    const bar = parts
      .map(([key, , color]) => `<i style="width:${(log[key] / max) * 100}%;background:${color}"></i>`)
      .join('');
    return `<div class="sr" title="${name}: ${detail}">${img(log.k ? URLS[log.k] : ICOURL.ulinh, name)}<span class="sb">${bar}</span><b>${formatNumber(sum)}</b></div>`;
  });
  const body = lines.join('') || '<small>Chưa có số liệu. Bấm Đánh để bắt đầu.</small>';
  return `<div id="stabs">${tabs}<span>${game.logOf ? 'Vòng ' + game.logOf : ''}</span></div><p>${legend}</p><div id="srows">${body}</div>`;
}
