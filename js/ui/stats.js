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
  $('stats').hidden = !statsOpen;
  if (!statsOpen) return;
  const html = statsHtml();
  if (html === lastStats) return;
  lastStats = html;
  const scroll = $('srows')?.scrollTop || 0;
  $('stats').innerHTML = html;
  $('srows').scrollTop = scroll;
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
