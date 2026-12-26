// Biểu tượng vẽ bằng mã của giao diện, và khung nút đổi màu theo bối cảnh.

const icon = (w, h, draw) => sprite(w, h, draw).toDataURL();

const COIN = icon(12, 12, t => {
  t.e(5.5, 5.5, 4, 4, '#f2c14e');
  t.r(5, 3, 2, 5, '#fff0a8');
});
const HEART = icon(13, 12, t => {
  t.e(3.5, 4, 2.5, 2.5, '#ff5a5f');
  t.e(8.5, 4, 2.5, 2.5, '#ff5a5f');
  for (let i = 0; i < 6; i++) t.r(1 + i, 5 + i, 11 - 2 * i, 1, '#ff5a5f');
});

// Ô 0: nút tạm dừng, ô 1: nút chơi tiếp
const PAUSE_ICON = [0, 1].map(p =>
  icon(14, 14, t => {
    if (p) for (let i = 0; i < 6; i++) t.r(4 + i, 1 + i, 1, 12 - 2 * i, '#ffcf5a');
    else {
      t.r(3, 2, 3, 10, '#fff6e2');
      t.r(8, 2, 3, 10, '#fff6e2');
    }
  }),
);

const BOOK_ICON = icon(14, 14, t => {
  t.r(1, 2, 12, 9, '#fff6e2');
  t.r(6, 2, 2, 10, '#c9a37a');
  t.r(1, 11, 12, 1, '#d8453f');
  for (const x of [3, 9]) {
    t.r(x, 4, 2, 1, '#8a6a5a');
    t.r(x, 6, 2, 1, '#8a6a5a');
    t.r(x, 8, 2, 1, '#8a6a5a');
  }
});
const CHART_ICON = icon(14, 14, t => {
  t.r(2, 3, 9, 2, '#ff9a3c');
  t.r(2, 6, 6, 2, '#a56bff');
  t.r(2, 9, 10, 2, '#ffffff');
});

// Ô 0: đang bật tiếng, ô 1: đang tắt
const SOUND_ICON = [0, 1].map(m =>
  icon(14, 14, t => {
    t.r(1, 5, 3, 4, '#fdeccb');
    t.r(4, 3, 2, 8, '#fdeccb');
    t.r(6, 1, 1, 12, '#fdeccb');
    if (m) {
      t.l(9, 5, 12, 8, '#ff7a6a');
      t.l(12, 5, 9, 8, '#ff7a6a');
    } else {
      t.r(9, 5, 1, 4, '#f2c14e');
      t.r(11, 3, 1, 8, '#f2c14e');
    }
  }),
);

// Loại vòng trên thanh tiến trình
const ROUND_ICON = {
  farm: icon(13, 13, t => {
    t.r(2, 3, 9, 3, '#d08a4a');
    t.r(2, 7, 9, 4, '#94502c');
    t.r(5, 5, 3, 3, '#f2c14e');
  }),
  fight: icon(13, 13, t => {
    t.l(3, 9, 9, 2, '#eef6ff', 2);
    t.l(3, 2, 9, 9, '#cfd8e6', 2);
    t.r(2, 9, 2, 2, '#f2c14e');
    t.r(9, 9, 2, 2, '#f2c14e');
  }),
  market: icon(13, 13, t => {
    t.r(2, 2, 9, 3, '#ee5a4e');
    t.r(4, 2, 2, 3, '#fff');
    t.r(8, 2, 2, 3, '#fff');
    t.r(3, 5, 1, 6, '#c98a4a');
    t.r(9, 5, 1, 6, '#c98a4a');
    t.r(3, 8, 7, 3, '#c98a4a');
  }),
  boss: icon(13, 13, t => {
    t.r(3, 2, 7, 6, '#ffd9d0');
    t.r(4, 8, 5, 3, '#ffd9d0');
    t.r(4, 4, 2, 2, '#c22030');
    t.r(7, 4, 2, 2, '#c22030');
    t.r(6, 9, 1, 2, '#c22030');
  }),
};

// Loại quà: [tên, hình]
const GIFT = {
  tool: ['kìm tháo đồ', ICOURL.tool],
  item: ['mảnh', ''],
  gold: ['vàng', COIN],
  xp: [
    'kinh nghiệm',
    icon(12, 12, t => {
      t.r(3, 5, 6, 2, '#7ff6ff');
      t.r(5, 2, 2, 8, '#7ff6ff');
      t.r(4, 3, 4, 6, '#48c8e8');
    }),
  ],
  free: [
    'lượt đổi miễn phí',
    icon(12, 12, t => {
      t.r(2, 2, 8, 2, '#8fe07a');
      t.r(8, 4, 2, 2, '#8fe07a');
      t.r(2, 6, 2, 2, '#8fe07a');
      t.r(2, 8, 8, 2, '#8fe07a');
    }),
  ],
};

const GIFT_IMG = {}; // cùng các hình trên, để vẽ lên canvas
for (const [type, [, src]] of Object.entries(GIFT)) {
  GIFT_IMG[type] = new Image();
  GIFT_IMG[type].src = src;
}

// Khung và nền đổi màu theo bối cảnh đang chơi: đặt các biến CSS --bg, --frame, --btn...
let skinColor = '';
function skin(color) {
  if (color === skinColor) return;
  skinColor = color;
  const dark = k => blend(color, '#10121e', k); // k càng lớn càng tối
  const bg = dark(0.8);
  const deep = dark(0.89);
  const line = dark(0.52);
  const colors = {
    bg,
    deep,
    mid: dark(0.73),
    panelc: dark(0.6),
    line,
    w: color,
    dim: blend(blend(color, '#ffffff', 0.72), '#e8dcc8', 0.35),
  };
  const images = {
    frame: frame(dark(0.85), color),
    panel: panel(dark(0.76), dark(0.5), dark(0.86)),
    slot: well(deep, line, dark(0.35)),
    pick: well(dark(0.6), '#ffcf5a', '#fff0a8'),
    rare: well(dark(0.68), '#e0a040', '#ffd97a'),
    btn: button(dark(0.2), dark(0.52), dark(0.74)),
    gold2: button('#fff6c4', '#ffcf5a', '#c07a28'),
    red: button('#ffa090', '#d8453f', '#84222e'),
    motif: motif(bg, dark(0.76), dark(0.72)),
    stand: icon(24, 8, t => t.e(11.5, 3.5, 10, 2, dark(0.55))),
  };
  const root = document.documentElement.style;
  for (const k in colors) root.setProperty('--' + k, colors[k]);
  for (const k in images) root.setProperty('--' + k, `url(${images[k]})`);
}
