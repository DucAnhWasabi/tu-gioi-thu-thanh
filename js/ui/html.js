// Các mẩu HTML và chữ dùng lại ở nhiều chỗ của giao diện.

const $ = id => document.getElementById(id);
const URLS = Object.fromEntries(SPRITE_IDS.map(k => [k, spritePath(k)])); // ảnh nhân vật trong HTML

const img = (src, alt = '') => `<img src="${src}" alt="${alt}">`;
const pic = src => `<img src="${src}" alt="" draggable="false">`; // ảnh trong nút kéo được
const bigIcon = src => `<img src="${src}" alt="" style="width:36px;height:36px">`;

const stars = n => '★'.repeat(n);
const capital = s => s[0].toUpperCase() + s.slice(1);
const comma = n => String(n).replace('.', ',');
const formatNumber = n => Math.round(n).toLocaleString('vi-VN');

const damageLabel = (type, n = '') =>
  `<span style="color:${DMG[type].color}">${n}${n && ' '}${DMG[type].name}</span>`;

const augIcon = aug => (aug.hero ? URLS[aug.hero] : ICOURL[aug.ic]);

const DUP_NAME = ['', 'Máy sao chép nhỏ', 'Máy sao chép lớn'];

const giftText = ([type, v]) => {
  if (type === 'item') return ITEMS[v].name;
  if (type === 'hero') return HEROES[v].name;
  if (type === 'dup') return DUP_NAME[v];
  return `${v} ${GIFT[type][0]}`;
};

const ROUND_NAME = {
  farm: 'Farm quái lấy tài nguyên',
  fight: 'Vòng đánh',
  market: 'Vòng đi chợ',
  boss: 'Vòng trùm',
};

// ---- thông báo ngắn trên bàn cờ
let toastTimer;
let bannerTimer;

function toast(text) {
  $('toast').innerHTML = `<span>${text}</span>`;
  $('toast').className = 'on';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('toast').className = ''), 2200);
}

function banner(title, text) {
  $('banner').innerHTML = `<b>${title}</b>${text}`;
  $('banner').className = 'on';
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => ($('banner').className = ''), 1700);
}

// Báo lỗi thao tác: hiện chữ kèm tiếng "không được"
function refuse(text) {
  toast(text);
  sfx('no');
}
