// Bàn cờ: kích thước, bối cảnh và các kiểu đường đi.

const COLS = 11;
const ROWS = 7;

// Màu của từng giới (dùng cho thẻ tướng và quái).
const WORLDS = {
  viet: { color: '#63c25c' },
  trung: { color: '#6f9cf0' },
  samac: { color: '#f5a93f' },
  tuonglai: { color: '#ee62ae' },
  thuy: { color: '#3fb8e0' },
  ulinh: { color: '#8f7fd0' },
};

// Bối cảnh: chỉ khác nhau về hình. Mỗi giai đoạn bốc ngẫu nhiên một bối cảnh và một đường đi.
const THEMES = {
  viet: { land: 'Đồng lúa Văn Lang', color: '#7fd06a' },
  trung: { land: 'Rừng vương quốc', color: '#7fa8f5' },
  samac: { land: 'Biển cát Pharaoh', color: '#f5b04f' },
  tuonglai: { land: 'Trạm không gian Omega', color: '#f06cb8' },
  halong: { land: 'Vịnh đảo đá', color: '#4fd0c0' },
  tuyet: { land: 'Đỉnh băng tuyết', color: '#a8dcff' },
  lua: { land: 'Miệng núi lửa', color: '#ff7a45' },
  nam: { land: 'Rừng nấm đêm', color: '#b48cff' },
  may: { land: 'Thiên đình trên mây', color: '#ffd678' },
};

// Đường đi: các điểm gấp khúc, castle là ô đặt thành (chiếm thêm ô phía trên).
const LAYOUTS = {
  ruong: {
    name: 'Khúc ruộng',
    castle: [10, 5],
    paths: [
      [
        [-1, 1],
        [8, 1],
        [8, 3],
        [2, 3],
        [2, 5],
        [10, 5],
      ],
    ],
  },
  thap: {
    name: 'Hai đỉnh',
    castle: [10, 2],
    paths: [
      [
        [-1, 5],
        [2, 5],
        [2, 1],
        [5, 1],
        [5, 5],
        [8, 5],
        [8, 2],
        [10, 2],
      ],
    ],
  },
  xoan: {
    name: 'Vòng xoáy',
    castle: [6, 3],
    paths: [
      [
        [-1, 3],
        [1, 3],
        [1, 1],
        [9, 1],
        [9, 5],
        [3, 5],
        [3, 3],
        [6, 3],
      ],
    ],
  },
  haicua: {
    name: 'Hai cửa',
    castle: [10, 3],
    paths: [
      [
        [-1, 1],
        [2, 1],
        [2, 3],
        [5, 3],
        [5, 1],
        [8, 1],
        [8, 3],
        [10, 3],
      ],
      [
        [-1, 5],
        [2, 5],
        [2, 3],
        [5, 3],
        [5, 5],
        [8, 5],
        [8, 3],
        [10, 3],
      ],
    ],
  },
  thac: {
    name: 'Thác đổ',
    castle: [10, 5],
    paths: [
      [
        [1, -1],
        [1, 5],
        [4, 5],
        [4, 1],
        [7, 1],
        [7, 5],
        [10, 5],
      ],
    ],
  },
  nguoc: {
    name: 'Đường ngược',
    castle: [1, 5],
    paths: [
      [
        [11, 1],
        [1, 1],
        [1, 3],
        [9, 3],
        [9, 5],
        [1, 5],
      ],
    ],
  },
  gongkim: {
    name: 'Gọng kìm',
    castle: [5, 5],
    paths: [
      [
        [-1, 1],
        [1, 1],
        [1, 5],
        [3, 5],
        [3, 1],
        [5, 1],
        [5, 5],
      ],
      [
        [11, 1],
        [9, 1],
        [9, 5],
        [7, 5],
        [7, 1],
        [5, 1],
        [5, 5],
      ],
    ],
  },
  bacthang: {
    name: 'Bậc thang',
    castle: [10, 6],
    paths: [
      [
        [-1, 0],
        [9, 0],
        [9, 3],
        [3, 3],
        [3, 6],
        [10, 6],
      ],
    ],
  },
  deo: {
    name: 'Qua đèo',
    castle: [8, 5],
    paths: [
      [
        [3, -1],
        [3, 1],
        [9, 1],
        [9, 3],
        [1, 3],
        [1, 5],
        [8, 5],
      ],
    ],
  },
};
