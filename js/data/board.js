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

// Đường đi: các điểm gấp khúc 'x,y' từ chỗ quái ra tới thành, điểm cuối là ô đặt thành (chiếm thêm ô phía trên).
// Nhiều đường thì quái chia đều; đường được phép cắt nhau. Lúc chơi mỗi đường còn được lật trái phải,
// trên dưới (World.flips), nên khi thêm mới chỉ cần vẽ một chiều. Xem thử: node test/maps.js
// hp: nhân máu quái, bù cho đường khó giữ (dưới 1) hoặc dễ giữ (trên 1), đo bằng test/bot.js.
// kind: hình dáng chung, trong một ván không gặp hai đường cùng kind liền nhau.
const LAYOUTS = {
  // ---- một đường
  ruong: { name: 'Khúc ruộng', kind: 'ngang', paths: ['-1,1 8,1 8,3 2,3 2,5 10,5'] },
  pheu: { name: 'Cái phễu', kind: 'ngang', paths: ['-1,0 9,0 9,2 2,2 2,4 7,4 7,6 4,6'] },
  bacthang: { name: 'Bậc thang', kind: 'cheo', paths: ['-1,0 2,0 2,1 4,1 4,2 6,2 6,3 9,3 9,5 2,5'] },
  thap: { name: 'Hai đỉnh', kind: 'song', paths: ['-1,5 2,5 2,1 5,1 5,5 8,5 8,2 10,2'] },
  rangcua: {
    name: 'Răng cưa',
    kind: 'song',
    hp: 1.04,
    paths: ['-1,2 1,2 1,5 3,5 3,2 5,2 5,5 7,5 7,2 9,2 9,5'],
  },
  xoan: { name: 'Vòng xoáy', kind: 'vong', paths: ['-1,3 1,3 1,1 9,1 9,5 3,5 3,3 6,3'] },
  vanhdai: { name: 'Vành đai', kind: 'vong', paths: ['5,-1 5,1 9,1 9,5 1,5 1,1 3,1'] },
  so8: { name: 'Số tám', kind: 'cat', paths: ['-1,3 8,3 8,1 4,1 4,5 10,5'] },
  thatnut: { name: 'Thắt nút', kind: 'cat', paths: ['2,-1 2,5 8,5 8,1 5,1 5,3 0,3'] },
  mongngua: { name: 'Móng ngựa', kind: 'dung', hp: 1.06, paths: ['1,-1 1,5 4,5 4,2 6,2 6,5 9,5 9,1'] },
  luoicau: { name: 'Lưỡi câu', kind: 'dung', paths: ['5,7 5,3 1,3 1,1 9,1 9,5'] },
  congxoay: { name: 'Cổng dịch chuyển', kind: 'cong', hp: 1.04, paths: ['5,3 7,3 7,5 2,5 2,1 10,1'] },
  // ---- hai đường
  haicua: {
    name: 'Hai cửa',
    kind: 'doi',
    paths: ['-1,1 2,1 2,3 5,3 5,1 8,1 8,3 10,3', '-1,5 2,5 2,3 5,3 5,5 8,5 8,3 10,3'],
  },
  gongkim: {
    name: 'Gọng kìm',
    kind: 'hop',
    hp: 1.05,
    paths: ['-1,1 1,1 1,5 3,5 3,1 5,1 5,5', '11,1 9,1 9,5 7,5 7,1 5,1 5,5'],
  },
  gongvuot: { name: 'Càng cua', kind: 'hop', paths: ['-1,1 9,1 9,3 3,3', '-1,5 9,5 9,3 3,3'] },
  daogiua: {
    name: 'Đảo giữa',
    kind: 'dao',
    hp: 0.9,
    paths: ['-1,3 1,3 1,1 8,1 8,3 10,3', '-1,3 1,3 1,5 8,5 8,3 10,3'],
  },
  batcheo: {
    name: 'Bắt chéo',
    kind: 'cat',
    hp: 0.88,
    paths: ['-1,1 6,1 6,5 8,5 8,3 10,3', '-1,3 1,3 1,5 4,5 4,3 10,3'],
  },
  amduong: { name: 'Âm dương', kind: 'hop', hp: 0.8, paths: ['-1,1 9,1 9,3 5,3', '11,5 1,5 1,3 5,3'] },
};
